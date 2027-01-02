"""Review gates for the SPD mortgage simulation. No transport or external actions."""
from datetime import datetime, timedelta, timezone
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from factory.application.ports.studio import Conflict
from factory.domain.mortgage import NAME, casebook, check, draft, update_source

HKT = timezone(timedelta(hours=8))
REVIEW = {"review", "drafts"}


class MortgageCommand(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: Literal["configure", "run", "approveSheet", "approveDraft", "skipDraft",
                    "stop", "schedule", "pause", "receive", "verify"]
    mutation: UUID
    revision: int = Field(strict=True, ge=0)
    applicationId: str | None = Field(default=None, pattern=r"^MH-[0-9]{4}$")
    days: int | None = Field(default=None, strict=True, ge=1, le=90)
    followUp: bool | None = Field(default=None, strict=True)
    body: str | None = Field(default=None, max_length=1600, pattern=r"^[^\x00]*$")

    @model_validator(mode="after")
    def shape(self):
        keys = {"action", "mutation", "revision"}
        if self.action in ("receive", "verify", "approveDraft", "skipDraft"):
            keys.add("applicationId")
        if self.action == "approveDraft":
            keys.add("body")
            if not self.body or not self.body.strip():
                raise ValueError("Empty message")
        if self.action == "configure":
            keys.update(("days", "followUp"))
        if self.model_fields_set != keys or any(getattr(self, k) is None for k in keys):
            raise ValueError("Invalid mortgage command")
        return self


def initial(now: datetime) -> dict:
    return dict(revision=0, phase="idle", cases=casebook(now.astimezone(HKT).date()),
                rows=[], sheet=[], drafts=[], receipts=[], runId="", at=0, scheduled=False,
                followUp=True, days=7, approved=False, lastRun="", trigger="Canvas")


def due(state: dict, now: datetime) -> bool:
    local = now.astimezone(HKT)
    return (state["scheduled"] and state["approved"] and state["phase"] not in REVIEW
            and local.hour >= 8 and state["lastRun"] < local.date().isoformat())


def advance(old: dict, command: MortgageCommand, now: datetime, *, automatic=False) -> tuple[dict, dict | None]:
    if command.revision != old["revision"]:
        raise Conflict()
    action = command.action
    day = now.astimezone(HKT).date()
    state = {**old, "revision": old["revision"] + 1}
    pending = old["phase"] in REVIEW
    if action in ("pause", "schedule"):
        if action == "schedule" and not old["approved"]:
            raise Conflict()
        state["scheduled"] = action == "schedule"
        return state, None
    if action == "configure" and not pending:
        state.update(followUp=command.followUp, days=command.days, scheduled=False, approved=False,
                     phase="idle", rows=[], drafts=[], runId="")
        return state, None
    if action in ("receive", "verify"):
        case = next((c for c in old["cases"] if c["id"] == command.applicationId), None)
        updated = case and update_source(case, action, day)
        if not updated:
            raise Conflict()
        state.update(cases=[updated if c == case else c for c in old["cases"]], phase="changed",
                     rows=[], drafts=[], runId="")
        if pending:
            return state, receipt({**old, "phase": "changed"})
        return state, None
    if action == "run" and not pending:
        state.update(runId=str(command.mutation), phase="review", trigger="Scheduled" if automatic else "Canvas",
                     rows=[check(c, day) for c in old["cases"]], at=int(now.timestamp() * 1000),
                     drafts=[], lastRun=day.isoformat())
    elif action == "stop" and pending:
        state.update(phase="stopped", drafts=[{**d, "status": "skipped"} if d["status"] == "pending"
                                              else d for d in old["drafts"]])
    elif action == "approveSheet" and old["phase"] == "review":
        versions = {row["id"]: row["sourceVersion"] for row in old["cases"]}
        if any(versions.get(row["id"]) != row["sourceVersion"] for row in old["rows"]):
            raise Conflict()
        sent = {(r["id"], r["sourceVersion"]) for r in old["receipts"]}
        messages = [d for row in old["rows"] if old["followUp"] and (d := draft(row, old["days"]))
                    and (d["id"], d["sourceVersion"]) not in sent]
        state.update(approved=True, sheet=old["rows"], drafts=messages, phase="drafts" if messages else "complete")
    elif action in ("approveDraft", "skipDraft") and old["phase"] == "drafts":
        item = next((d for d in old["drafts"] if d["id"] == command.applicationId and d["status"] == "pending"), None)
        current = next((c for c in old["cases"] if c["id"] == command.applicationId), None)
        if not item or not current or current["sourceVersion"] != item["sourceVersion"]:
            raise Conflict()
        resolved = {**item, "status": "skipped"}
        if action == "approveDraft":
            if any(r["id"] == item["id"] and r["sourceVersion"] == item["sourceVersion"]
                   for r in old["receipts"]):
                raise Conflict()
            resolved.update(status="recorded", body=command.body.strip(), at=int(now.timestamp() * 1000),
                            receipt=str(command.mutation))
            state["receipts"] = [*old["receipts"], resolved]
        state["drafts"] = [resolved if d == item else d for d in old["drafts"]]
        if not any(d["status"] == "pending" for d in state["drafts"]):
            state["phase"] = "complete"
    else:
        raise Conflict()
    return state, receipt(state)


def receipt(state: dict) -> dict:
    rows = state["rows"]
    phase = state["phase"]
    status = "REVIEW" if phase in REVIEW else "COMPLETED" if phase == "complete" else "REJECTED"
    label = {"review": "Review sheet", "drafts": "Review messages", "complete": "Complete",
             "changed": "Evidence changed", "stopped": "Stopped"}[phase]
    lines = [f"{row['id']} · {row['status']} · {row['days']} d · {row['owner']}" for row in rows]
    lines.extend(f"{d['channel']} · {d['id']} · {d['status']}" for d in state["drafts"] if d["status"] != "pending")
    return dict(at=state["at"], version=1, trigger=state["trigger"], status=status, action="report",
                summary=f"{NAME} · {len(rows)} applications · {label}", lines=lines, next="")
