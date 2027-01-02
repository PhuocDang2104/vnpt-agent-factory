from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest
from pydantic import ValidationError

from factory.application.ports.studio import Change, Conflict
from factory.application.services.mortgage import MortgageCommand, advance, due, initial

NOW = datetime(2027, 1, 1, 1, tzinfo=timezone.utc)


def step(state, action, **args):
    command = MortgageCommand(revision=state["revision"], mutation=uuid4(), action=action, **args)
    return advance(state, command, NOW)[0]


def test_checklist_and_approval_boundaries():
    s = step(initial(NOW), "run")
    rows = {r["id"]: r for r in s["rows"]}
    assert len(rows) == 12 and not s["drafts"]
    assert rows["MH-4821"]["missing"] == ["Bank statements (Sep 2026)"]
    assert rows["MH-4835"]["pending"] == ["Tax notice"]
    assert rows["MH-4852"]["status"] == rows["MH-4893"]["status"] == "Ready for assessment"
    assert len(rows["MH-4859"]["missing"]) == 2
    assert rows["MH-4946"]["hold"]
    assert rows["MH-4874"]["days"] == 7
    with pytest.raises(Conflict):
        step(s, "approveDraft", applicationId="MH-4821", body="Premature")
    result = step(s, "approveSheet")
    assert result["sheet"] == s["rows"]
    assert [d["id"] for d in result["drafts"] if d["channel"] == "Gmail"] == ["MH-4821", "MH-4859", "MH-4928"]
    assert [d["id"] for d in result["drafts"] if d["channel"] == "Teams"] == ["MH-4835", "MH-4886", "MH-4906"]
    assert "Sep 2026" in result["drafts"][0]["body"]
    assert "Adrian" not in result["drafts"][1]["body"]
    assert not result["receipts"]


def test_recheck_dedupe_and_status_refresh():
    s = step(step(initial(NOW), "run"), "approveSheet")
    s = step(s, "approveDraft", applicationId="MH-4821", body="Edited message")
    assert len(s["receipts"]) == 1 and s["receipts"][0]["body"] == "Edited message"
    with pytest.raises(Conflict):
        step(s, "approveDraft", applicationId="MH-4821", body="Duplicate")
    s = step(step(step(s, "stop"), "run"), "approveSheet")
    assert len(s["drafts"]) == 5
    s = step(s, "verify", applicationId="MH-4835")
    with pytest.raises(Conflict):
        step(s, "approveDraft", applicationId="MH-4835", body="Stale")
    s = step(step(s, "receive", applicationId="MH-4821"), "run")
    assert s["rows"][0]["status"] == "Awaiting review" and s["rows"][0]["days"] == 0
    assert s["rows"][1]["status"] == "Ready for assessment"
    s = step(step(s, "verify", applicationId="MH-4821"), "run")
    assert s["rows"][0]["status"] == "Ready for assessment"
    with pytest.raises(Conflict):
        advance(s, MortgageCommand(revision=0, mutation=uuid4(), action="approveSheet"), NOW)


def test_schedule_and_config():
    s = initial(NOW)
    with pytest.raises(Conflict):
        step(s, "schedule")
    s = step(s, "configure", days=10, followUp=False)
    s = step(step(s, "run"), "approveSheet")
    assert not s["drafts"] and s["phase"] == "complete"
    s = step(s, "schedule")
    assert not due(s, NOW + timedelta(hours=22, minutes=59))
    assert due(s, NOW + timedelta(hours=23))
    assert not due(step(s, "pause"), NOW + timedelta(days=2))
    s = step(s, "configure", days=6, followUp=True)
    assert not s["scheduled"] and not s["approved"]
    s = step(step(s, "run"), "approveSheet")
    assert any(d["id"] == "MH-4874" for d in s["drafts"])
    for d in s["drafts"]:
        s = step(s, "skipDraft", applicationId=d["id"])
    assert s["phase"] == "complete" and not s["receipts"]
    with pytest.raises(ValidationError):
        MortgageCommand(revision=0, mutation=uuid4(), action="approveDraft",
                        applicationId="MH-4821", body="test", to="another@example.test")


@pytest.mark.parametrize("item", ["mortgage", "desk:spd-mortgage", "flow:spd-mortgage", "rows:spd-mortgage:1"])
def test_cannot_replace_mortgage_state_with_shared_edits(item):
    with pytest.raises(ValidationError):
        Change(id=uuid4(), base=0, items={item: {}})


def test_variable_income_checks_alternatives_and_hold():
    s = step(initial(NOW), "run")
    with pytest.raises(Conflict):
        step(s, "verify", applicationId="MH-4946")
    with pytest.raises(Conflict):
        step(s, "verify", applicationId="MH-4859")
    s = step(step(s, "receive", applicationId="MH-4859"), "run")
    updated = next(row for row in s["rows"] if row["id"] == "MH-4859")
    assert updated["tax"] and len(updated["statements"]) == 6
    assert updated["status"] == "Awaiting review" and not updated["missing"]
    assert "Tax notice" in updated["pending"]
    s = step(step(s, "verify", applicationId="MH-4859"), "run")
    assert next(row for row in s["rows"] if row["id"] == "MH-4859")["status"] == "Ready for assessment"
