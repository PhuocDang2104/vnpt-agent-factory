"""An ephemeral, read-only design conversation. The execution graph owns all writes."""
from functools import partial
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from factory.application.ports.studio import SUPPLIER
from factory.bfsi import LIBRARIES
from factory.sovereign.departments import DEPARTMENTS
from factory.sovereign.design import CONTRACTS, STRATEGY, acceptance, contract
from .skill_registry import SKILL_GUIDE, SKILLS as SKILLS
from .workflow_assistant import BRIEF, Question, mask

# Only describe templates that are still visible in this workspace. Avoid reading
# prompts, arguments, mail or run receipts from their individual conversations.
TEMPLATES = {
    "spd-mortgage": "Mortgage Application Follow-up: SPD Bank Hong Kong document checklist, status sheet, "
                    "Gmail drafts for missing items and Teams for pending checks. Human review and test receipts only.",
    SUPPLIER: "Supplier Status Tracker: contract, risk, supplier and mail snapshots, manual review and drafts",
    "acb-tenders": "Supplier Pulse: rank synthetic supplier posts from X, Facebook and LinkedIn with Apify, AI summaries and sentiment",
    "acb-calls": "Call Review: rank my sample calls by four communication checks, review recordings and coaching tips",
    "acb-banking": "Banking and procurement headlines from approved RSS sources with provenance",
    "acb-signals": "AI technology watch from sample social posts and feeds, with verification flags",
    "acb-cash": "ATM cash reconciliation", "acb-journal": "ATM journal, switch and ledger reconciliation",
    "acb-disputes": "Withdrawal disputes and available evidence",
    "acb-deadlines": "Remediation deadlines and overdue actions", "acb-evidence": "Closure evidence checks",
    "acb-access": "Access grant reviews",
}

# A field named "code" is local to each register. Expose only verified foreign keys.
RELATIONS = {
    "requests.vendor": "vendors.code", "quotes.request": "requests.code", "orders.request": "requests.code",
    "quotes.vendor": "vendors.code", "orders.vendor": "vendors.code", "incidents.service": "services.code",
    "balances.terminal": "terminals.code", "journals.terminal": "terminals.code",
    "disputes.transaction": "journals.code", "actions.finding": "findings.code", "proofs.action": "actions.code",
}


def discovery_context(question: Question, role: str, items: dict) -> dict:
    session = items.get("session:" + question.desk, {})
    bank = LIBRARIES[role]()
    # Schema and counts are sufficient for discovery. Never transmit a register row or another thread.
    registers = {key: {"count": len(rows), "fields": list(rows[0]) if rows else []}
                 for key, rows in bank.items() if key not in {"profile", "policies"} and isinstance(rows, list)}
    policies = [{k: row[k] for k in ("code", "en", "title", "owner", "rule")} for row in bank["policies"]]
    agents = []
    for key, session_data in items.items():
        prefix, _, desk = key.partition(":")
        if prefix != "session" or not session_data.get("versions") or items.get("deleted:" + desk):
            continue
        entry = {"title": mask(session_data["versions"][-1]["spec"]["title"])}
        if desk in TEMPLATES:
            entry["original_template"] = TEMPLATES[desk]
        agents.append(entry)
    prior = session.get("intake") or {}
    draft = {k: prior[k] for k in ("kind", "codes", "depth", "skills") if prior.get(k)}
    if prior.get("request"):
        draft["goal"] = mask(prior["request"])
    if spec := prior.get("spec"):
        draft.update(title=mask(spec["title"]), layout=spec["layout"],
                     fields=[{"name": mask(f["name"]), "type": f["type"],
                              **({"required": True} if f.get("required") is True else {})}
                             for f in spec["fields"]])
    # The opening request stays whole. Later answers often refer back to one of its steps.
    messages = [(row, BRIEF if i == 0 and row["role"] == "You" else 1200)
                for i, row in enumerate(session.get("messages", []))]
    selected = [s if isinstance(s, str) else mask(s["name"]) for s in session.get("skills") or []]
    return {
        "workspace": {"role": role, "registers": registers, "policies": policies,
                      "agents": agents[:32], "skills": SKILL_GUIDE,
                      "custom_skills": [mask(s["name"]) for s in items.get("recipes", [])[:24]],
                      "sets": [mask(s["name"]) for s in items.get("sets", [])[:24]]},
        "selected_skills": selected, "pending": draft,
        "recent_conversation": [{"speaker": row["role"], "message": mask(row["text"][:limit])}
                                for row, limit in messages[-60:]],
        "memory_summary": [mask(row["text"][:160]) for row, _ in messages[:-60] if row["role"] == "You"][-12:],
        "ui_language": question.lang, "latest_question": mask(question.prompt),
    }


class Consultation(TypedDict):
    context: dict
    request: dict
    findings: dict


def _department(state: Consultation, key: str) -> dict:
    context, request = state["context"], state["request"]
    workspace = context["workspace"]
    kind = request["pattern"]
    known = kind in CONTRACTS
    available = workspace["registers"]
    sources = {k: available[k] for k in request["registers"] if k in available}
    missing = sorted(set(request["registers"]) - sources.keys())
    skills = list(dict.fromkeys(context["selected_skills"] + request["skills"]))
    if key == "product_business":
        result = {"goal": request["goal"], "pending": context["pending"],
                  "acceptance": acceptance(kind) if known else
                  {"cases": ["complete", "missing input", "duplicate", "exception"], "check": "traceable output"}}
    elif key == "architecture":
        # A reference pattern is not proof of a published release or a live connector.
        strategy = STRATEGY.evaluate(
            {"unknown": bool(missing), "available": bool(skills)}, list(sources) + skills + missing)
        result = {"schema": sources, "unavailable": missing, "suggested_strategy": strategy,
                  "reference_only": contract(kind) if known else None,
                  "joins": {a: b for a, b in RELATIONS.items()
                            if a.split(".")[0] in sources and b.split(".")[0] in sources}}
    elif key == "engineering":
        result = {"selected_and_suggested": skills, "reference_sources": list(sources),
                  "candidate_steps": {s: SKILL_GUIDE.get(s, "user-defined recipe") for s in skills},
                  "draft_layouts": ["Table", "Board"],
                  "policy_brief": "HTML with source links for confirmed policy IDs"}
    elif key == "quality_risk":
        result = {"unavailable": missing, "human_review": "hitl" in skills,
                  "controls": [p for p in workspace["policies"] if p["code"] in request["policies"]],
                  "cases": acceptance(kind)["cases"] if known else "empty, duplicate, stale, unauthorized",
                  "required": ["confirm before build", "review outputs", "no external delivery or signing"]}
    else:
        result = {"stage": "awaiting confirmation" if context["pending"] else "discussion",
                  "sequence": ["confirm scope", "build", "preview", "review", "run manually"],
                  "inspect": "Activity and output nodes", "schedule": "agent settings, explicit opt-in"}
    return {"findings": {**state["findings"], key: result}}


def _next(state: Consultation) -> str:
    requested = state["request"]["departments"]
    return next((k for k in DEPARTMENTS if k in requested and k not in state["findings"]), END)


def _graph():
    graph = StateGraph(Consultation)
    for key in DEPARTMENTS:
        graph.add_node(key, partial(_department, key=key))
        graph.add_conditional_edges(key, _next)
    graph.add_conditional_edges(START, _next)
    return graph.compile()


consultation = _graph()
