from datetime import UTC, datetime, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient
from pydantic import ValidationError
import pytest

from factory.adapters.models.supplier import SupplierModel
from factory.application.ports.studio import (
    PROCUREMENT, SUPPLIER, Change, Conflict, SupplierConfig, TrackerCommand,
)
from factory.application.services.supplier import advance, due, idle, protect_saved_drafts
from factory.domain.privacy import mask_identity
from factory.domain.supplier import documents
from factory.entrypoints.atomix import app


NOW = datetime(2026, 12, 22, 0, tzinfo=UTC)  # 08:00 HKT


def command(state, action, **kwargs):
    return TrackerCommand(mutation=uuid4(), revision=state["revision"], action=action, **kwargs)


def step(state, action, **kwargs):
    return advance(state, command(state, action, **kwargs), NOW)[0]


def preview(**kwargs):
    return step(idle(), "preview", config=SupplierConfig(**kwargs))


def test_join_uses_latest_review_and_keeps_source_links():
    state = preview()
    rows = state["rows"]
    assert len(rows) == 10
    assert [r["id"] for r in rows if r["ready"]] == ["AR-26002", "AR-26009", "AR-26010"]
    assert rows[0]["risk"] == "In review"
    assert rows[2]["status"] == "On hold" and not rows[2]["active"]
    assert rows[3]["status"] == "Awaiting terms"
    assert rows[4]["risk"] == "Expired"
    assert rows[5]["status"] == "Missing data"
    assert rows[6]["risk"] == "Blocked"
    for row in rows:
        assert len(row["sources"]) == 4
        assert all(s["url"].endswith("/" + s["id"]) for s in row["sources"])


def test_unattached_gates_never_deliver_or_approve_by_themselves():
    state = preview(reviewSheet=False, reviewDraft=False, verifySend=False)
    assert state["phase"] == "preview" and state["drafts"] == []
    run = step(state, "run")
    draft = run["drafts"][0]
    assert run["phase"] == "drafts" and draft["status"] == "pending"
    for action in ("release", "send"):
        with pytest.raises(Conflict):
            step(run, action, id=draft["id"])
    approved = step(run, "approve", id=draft["id"])
    assert approved["drafts"][0]["status"] == "approved"
    assert not approved["drafts"][0].get("released")
    assert step(approved, "send", id=draft["id"])["drafts"][0]["status"] == "sent"


def test_optional_sheet_review_respects_checkpoints_and_daily_renewal():
    state = step(preview(reviewSheet=False, checks=["join"], gmail=False), "run")
    assert state["phase"] == "checkpoint"
    done = step(state, "accept_step", step="join")
    assert done["phase"] == "complete"
    scheduled = step(done, "schedule")
    new = advance(scheduled, command(scheduled, "run"), NOW + timedelta(days=1), automatic=True)[0]
    assert new["phase"] == "checkpoint" and not new.get("sheetConfirmed")
    assert step(new, "accept_step", step="join")["phase"] == "review"


def test_send_only_review_locks_content_and_still_needs_manual_delivery():
    state = step(step(preview(reviewDraft=False, verifySend=True), "run"), "review")
    draft = state["drafts"][0]
    for action in ("send", "release"):
        with pytest.raises(Conflict):
            step(state, action, id=draft["id"])
    locked = step(state, "approve", id=draft["id"], body="Please check the current terms")
    assert locked["drafts"][0]["status"] == "approved" and locked["drafts"][0]["released"]
    assert locked["drafts"][0]["body"] == "Please check the current terms"
    with pytest.raises(Conflict):
        step(locked, "approve", id=draft["id"], body="Changed content")
    sent = step(locked, "send", id=draft["id"])
    assert sent["drafts"][0]["status"] == "sent" and sent["drafts"][1]["status"] == "pending"


def test_preview_filters_and_optional_nodes():
    rows = preview(mail=False, minDays=7, limit=2, owner="rISK")["rows"]
    assert [r["id"] for r in rows] == ["AR-26001", "AR-26005"]
    assert all(len(r["sources"]) == 3 for r in rows)
    rows = preview(activeOnly=True, sort="supplier")["rows"]
    assert len(rows) == 9 and all(r["active"] for r in rows)
    assert rows == sorted(rows, key=lambda r: r["supplier"])
    for cfg in ({"gmail": False}, {"readyOnly": True}, {"minDays": 100}, {"reminderDays": 365}):
        end = step(step(preview(**cfg), "run"), "review")
        assert end["phase"] == "complete" and end["drafts"] == []


def test_catalog_compiles_independent_filter_and_draft_thresholds():
    from factory.application.services.edit_capabilities import EditDevice, editable_parameters

    cfg = SupplierConfig()
    device = EditDevice(version=2, verified_edits_v2=True, revision=2, baseRevision=2)
    specs = {p.id: p for p in editable_parameters(cfg, "procurement", device)}
    rows = preview()["rows"]
    waits = sorted({row["days"] for row in rows if not row["ready"]})
    cfg = specs["minDays"].compile(cfg, waits[0], op="gt")
    cfg = specs["reminderDays"].compile(cfg, waits[-2], op="ge")
    draft = step(idle(), "preview", config=cfg)
    assert draft["rows"] == [row for row in rows if row["days"] > waits[0]]
    review = step(draft, "run")
    assert not review["drafts"] and review["phase"] == "review"
    pending = step(review, "review")["drafts"]
    assert [d["id"] for d in pending] == [
        row["id"] for row in draft["rows"] if not row["ready"] and row["days"] >= waits[-2]]
    assert pending and all(d["status"] == "pending" for d in pending)


def test_step_approval_holds_release_and_never_skips_sheet_review():
    frozen = preview(checks=["filter", "summary", "suppliers"])
    first = step(frozen, "run")
    assert first["phase"] == "checkpoint" and first["holding"] == "suppliers"
    for action, args in [("review", {}), ("accept_step", {"step": "summary"}), ("send", {"id": "AR-26001"})]:
        with pytest.raises(Conflict):
            step(first, action, **args)
    second = step(first, "accept_step", step="suppliers")
    assert second["holding"] == "summary" and second["accepted"] == ["suppliers"]
    denied = step(second, "decline_step", step="summary")
    assert denied["phase"] == "stopped" and not denied["drafts"]
    with pytest.raises(Conflict):
        step(denied, "review")
    third = step(second, "accept_step", step="summary")
    done = step(third, "accept_step", step="filter")
    assert done["phase"] == "review" and not done["drafts"] and done["rows"] == frozen["rows"]
    assert step(done, "review")["phase"] == "drafts"
    assert step(preview(mail=False, checks=["summary", "mail"]), "run")["phase"] == "review"


def test_schedule_time_does_not_replace_an_approved_workflow():
    reviewing = step(preview(checks=["filter"], gmail=False), "run")
    clock, receipt = advance(reviewing, command(reviewing, "schedule", time="09:15"), NOW)
    assert receipt["trigger"] == "Schedule enabled · 09:15 HKT"
    assert clock["holding"] == "filter" and clock["config"] == reviewing["config"]
    assert not due(clock, NOW + timedelta(days=1, hours=4))
    complete = step(step(clock, "accept_step", step="filter"), "review")
    tomorrow = NOW + timedelta(days=1, hours=1, minutes=15)
    assert not due(complete, tomorrow - timedelta(seconds=1))
    assert due(complete, tomorrow)
    scheduled, _ = advance(complete, command(complete, "run"), tomorrow, automatic=True)
    assert scheduled["phase"] == "checkpoint" and scheduled["holding"] == "filter"
    assert not scheduled["accepted"]
    assert step(complete, "schedule", time="08:10")["scheduleTime"] == "08:10"
    with pytest.raises(ValidationError):
        command(complete, "schedule", time="24:05")


def test_supplier_register_is_a_direct_lookup():
    assert set(documents(True, False)) and all(key.startswith("EM-") for key in documents(True, False))
    assert all(key.startswith("AR-") for key in documents(False))
    assert documents(False, False) == {}


@pytest.mark.parametrize(("value", "expected"), [
    ("Contact HKID A123456(7)", "Contact HKID [masked]"),
    ("(xy 001234 ( a ))", "([masked])"),
    ("身分證號碼：QZ-654321（0）收件", "身分證號碼：[masked]收件"),
    ("HKID No. ab123456a", "HKID No. [masked]"),
    ("HKID (no parentheses): D0011223", "HKID (no parentheses): [masked]"),
    ("HK ID as printed on card: QZ 654321 A", "HK ID as printed on card: [masked]"),
    ("香港身份證（不含括號）：T6543210", "香港身份證（不含括號）：[masked]"),
    ("HKID without brackets: B601234A\nID ref: AR-26001", "HKID without brackets: [masked]\nID ref: AR-26001"),
    ("  d 432198 7  \nZC698754A", "  [masked]  \n[masked]"),
    ("HKID: D0011223, contract AB123456A", "HKID: [masked], contract AB123456A"),
    ("Invoice INV-26001 / AR-26001 / ref AB123456A", "Invoice INV-26001 / AR-26001 / ref AB123456A"),
    ("HKID unavailable\nInvoice: AC1234567", "HKID unavailable\nInvoice: AC1234567"),
    ("香港身份證號：T6543210", "香港身份證號：[masked]"),
    ("AB123456A / INV123456(5) / AX-123456", "AB123456A / INV123456(5) / AX-123456"),
])
def test_identity_redaction_is_idempotent_and_preserves_unrelated_references(value, expected):
    assert mask_identity(value) == mask_identity(expected) == expected


def test_supplier_masks_identity_before_approval_and_on_old_draft_reads():
    state = step(step(preview(), "run"), "review")
    first, second = state["drafts"][:2]
    approved = step(state, "approve", id=first["id"],
                    body="Contact test@example.com, +852 5123 4567, HKID R901234(6), password: abc123")
    body = approved["drafts"][0]["body"]
    assert body == "Contact [email] [masked], HKID [masked], password: [masked]"
    # Omitting the command body must still protect an existing draft.
    second["body"] = "ID XY901234(A)"
    assert step(state, "approve", id=second["id"])["drafts"][1]["body"] == "ID [masked]"
    first["status"], first["body"] = "approved", "ID P043219(1)"
    assert protect_saved_drafts(state)["drafts"][0]["body"] == "ID [masked]"


def test_compact_identity_is_protected_on_approval_and_reopening_legacy_mail():
    state = step(step(preview(), "run"), "review")
    first = state["drafts"][0]
    body = "HKID (copied from card): CD1234556, ref AR-26001"
    safe = "HKID (copied from card): [masked], ref AR-26001"
    assert step(state, "approve", id=first["id"], body=body)["drafts"][0]["body"] == safe
    first.update(status="approved", body=body)
    assert protect_saved_drafts(state)["drafts"][0]["body"] == safe


def test_only_separate_per_draft_actions_can_deliver():
    start = preview(language="vi")
    with pytest.raises(Conflict):
        step(start, "run", config=SupplierConfig(limit=5))
    review = step(start, "run")
    assert review["rows"] == start["rows"] and not review["drafts"]
    state = step(review, "review")
    assert len(state["drafts"]) == 6
    first = state["drafts"][0]
    assert first["to"].endswith("@spd.example") and "Chào" in first["body"]
    key = first["id"]
    with pytest.raises(Conflict):
        step(state, "send", id=key)
    approved = step(state, "approve", id=key, body="Please review 01234567890 test@test.example")
    assert approved["drafts"][0]["body"] == "Please review [masked] [email]"
    assert first["status"] == "pending"
    with pytest.raises(Conflict):
        step(approved, "send", id=state["drafts"][1]["id"])
    sent = step(approved, "send", id=key)
    assert sent["drafts"][0]["status"] == "sent"
    with pytest.raises(Conflict):
        step(sent, "send", id=key)
    for draft in sent["drafts"][1:]:
        sent = step(sent, "reject", id=draft["id"])
    assert sent["phase"] == "complete"


def test_stale_or_out_of_order_actions():
    state = preview()
    with pytest.raises(Conflict):
        advance(state, command(idle(), "run"), NOW)
    for action in ["run", "review", "schedule", "pause"]:
        with pytest.raises(Conflict):
            step(idle(), action)
    with pytest.raises(Conflict):
        step(state, "review")
    with pytest.raises(Conflict):
        step(step(state, "run"), "approve", id="AR-26001")


def test_hkt_schedule_guard_and_receipts():
    tomorrow = NOW + timedelta(days=1)
    reviewing = step(step(preview(), "run"), "schedule")
    assert not due(reviewing, tomorrow)
    assert not due(step(reviewing, "review"), tomorrow)
    done = step(step(step(preview(gmail=False), "run"), "review"), "schedule")
    assert not due(done, NOW)
    assert not due(done, tomorrow - timedelta(seconds=1))
    assert due(done, tomorrow)
    assert not due(step(done, "pause"), tomorrow)
    next_run, receipt = advance(done, command(done, "run"), tomorrow, automatic=True)
    assert next_run["runId"] != done["runId"]
    assert next_run["phase"] == "review" and not due(next_run, tomorrow)
    assert receipt["status"] == "REVIEW" and receipt["trigger"] == "Daily run"
    assert all(r["supplier"] not in str(receipt) for r in done["rows"])


@pytest.mark.parametrize("payload", [
    {"action": "preview"}, {"action": "approve"}, {"action": "approve", "id": "AR-26001", "body": " "},
    {"action": "send", "id": "AR-26001", "body": "changed"}, {"action": "sign"},
    {"action": "run", "rows": []}, {"action": "review", "config": {}},
    {"action": "preview", "config": {"limit": 0}}, {"action": "preview", "config": {"hour": 24}},
    {"action": "preview", "config": {"reminderDays": -1}}, {"action": "preview", "config": {"minDays": 366}},
])
def test_invalid_command(payload):
    with pytest.raises(ValidationError):
        command(idle(), **payload)


def test_generic_workspace_protection():
    Change(id=uuid4(), base=1, items={"supplierConfig": SupplierConfig().model_dump(),
                                     "supplierPositions": {"sheet": {"x": 15, "y": 30},
                                                           "hitl-sheet": {"x": 212, "y": 30},
                                                           "hitl-free-0": {"x": 95, "y": 250}},
                                     "session:" + SUPPLIER: {"id": SUPPLIER, "messages": [], "versions": []}})
    for key, body in [("tracker", idle()), ("supplierConfig", {"readyOnly": "false"}), ("supplierConfig", {}),
                      ("supplierPositions", {"bogus": {"x": 0, "y": 0}}),
                      ("supplierPositions", {"hitl-free-17": {"x": 0, "y": 0}}),
                      ("supplierPositions", {"hitl-unknown": {"x": 0, "y": 0}}),
                      ("supplierConfig", SupplierConfig().model_dump() | {"wires": [["sheet", "hitl-sheet"]]}),
                      ("flow:" + SUPPLIER, {"nodes": [], "edges": []}), ("rows:" + SUPPLIER + ":1", [])]:
        with pytest.raises(ValidationError):
            Change(id=uuid4(), base=1, items={key: body})
    with pytest.raises(ValidationError):
        Change(id=uuid4(), base=1, items={}, runs=[{"desk": SUPPLIER, "receipt": {
            "at": 1, "version": 1, "trigger": "Run", "action": "sourcing", "summary": "ok",
            "lines": [], "next": "", "status": "COMPLETED"}}])


def test_contract_and_mail_tools_receive_separate_inputs():
    cfg = SupplierConfig()
    assert cfg.mail and cfg.mailSummary and cfg.extract
    assert not documents(False, False)
    assert all(key.startswith("EM-") for key in documents(True, False))
    assert all(key.startswith("AR-") for key in documents(False, True))


@pytest.mark.parametrize("node", ["ariba", "risk", "suppliers", "mail", "join", "filter", "sheet", "gmail", "send"])
def test_missing_step_persists_in_draft_only(node):
    cfg = SupplierConfig(removed=[node])
    Change(id=uuid4(), base=1, items={"supplierConfig": cfg.model_dump()})
    for action in ("preview", "run"):
        with pytest.raises(ValidationError, match="Restore missing"):
            TrackerCommand(mutation=uuid4(), revision=1, action=action, config=cfg)
    with pytest.raises(ValidationError):
        SupplierConfig(removed=[node, node])


def test_tracker_wires_execute_saved_order_and_review_exact_step():
    fixed = [["ariba", "extract"], ["extract", "join"], ["risk", "join"], ["suppliers", "join"],
             ["mail", "summary"], ["summary", "join"], ["sheet", "gmail"], ["gmail", "send"]]
    steps = ["join", "filter", "byName", "top3", "sheet"]
    wires = fixed + [[a, b] for a, b in zip(steps, steps[1:])]
    state = preview(tools=["top3", "byName"], wires=wires, checks=["top3", "byName"])
    assert [r["supplier"] for r in state["rows"]] == sorted(r["supplier"] for r in state["evidence"]["byName"])[:3]
    assert len(state["evidence"]["byName"]) == 10 and len(state["evidence"]["top3"]) == 3
    assert step(state, "run")["holding"] == "byName"
    for invalid in [wires[:-1], wires + [["join", "sheet"]], wires + [["sheet", "send"]],
                    wires + [["filter", "join"]], wires[1:], []]:
        with pytest.raises(ValidationError):
            preview(tools=["top3", "byName"], wires=invalid)


def test_send_wrapper_is_bound_to_each_approved_draft():
    state = step(step(preview(verifySend=True), "run"), "review")
    key, other = [d["id"] for d in state["drafts"][:2]]
    state = step(state, "approve", id=key)
    with pytest.raises(Conflict):
        step(state, "send", id=key)
    with pytest.raises(Conflict):
        step(state, "release", id=other)
    state = step(state, "release", id=key)
    assert step(state, "send", id=key)["drafts"][0]["status"] == "sent"


def test_provider_has_only_fixed_inputs_and_fails_closed(monkeypatch):
    model = SupplierModel()
    calls = []

    def request(docs):
        calls.append(docs)
        if len(calls) == 1:
            raise ValueError("unavailable")
        return docs

    monkeypatch.setattr(model, "request", request)
    assert model.summarize(False) == model.summarize(False) == {}
    assert len(calls) == 1 and not any(k.startswith("EM-") for k in calls[0])
    assert model.summarize(True) == documents(True)
    assert "Lotus Storage" not in str(calls) and "Mai Linh" not in str(calls)


def test_authorized_source_and_tracker_api(monkeypatch):
    class Store:
        def tracker(self, user, token, cmd=None):
            assert user == PROCUREMENT and token == "ok"
            return preview()

    monkeypatch.setattr(app.state, "studio", Store(), raising=False)
    c = TestClient(app, base_url="https://testserver")
    path = "/api/v1/studio/tracker"
    link = path + "/source/AR-26001"
    assert c.get(link).status_code == 401
    c.cookies.set("__Host-atoms-procurement", "ok")
    c.cookies.set("__Host-atoms-atm", "other")
    assert c.get(link).status_code == 200
    assert c.get(path + "/source/AR-00000").status_code == 404
    assert c.get(path).status_code == 403
    c.headers.update({"X-Atoms-Client": "studio", "X-Atoms-Account": "linh.nn@acb.example"})
    assert c.get(path).status_code == 403
    c.headers.update({"X-Atoms-Account": PROCUREMENT})
    assert c.get(path).status_code == 200
    assert c.post(path, json=command(idle(), "preview", config={}).model_dump(mode="json")).status_code == 200
