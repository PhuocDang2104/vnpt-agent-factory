"""Build a read-only view for Workflow Assistant. Never include execution rows or mail bodies."""
import re
from typing import Annotated, Literal

from factory.domain.links import hide, swap, tidy
from factory.domain.intent import (
    Intent, TRACKER_TRANSFORMS, TRANSFORMS, available_edits, manifests, review_boundaries, summarize,
)
from factory.domain.privacy import protect_text
from .privacy import semantic
from factory.domain.projects import BRIEF_LIMIT, PIP_EXCHANGES, PIP_REPLY_CHARS
from factory.domain.report_rules import ReportRules
from pydantic import Field, model_validator

from factory.application.ports.studio import SUPPLIER, Key, Model, NodeData, NodeSkill, ParameterEdit, SupplierConfig
from factory.bfsi import LIBRARIES
from .edit_capabilities import EditDevice, edit_catalog
from .skill_registry import SKILLS


StepIndex = Annotated[int, Field(ge=1, le=40)]
Caption = Annotated[str, Field(max_length=240)]


class CanvasOutline(Model):
    reportRules: ReportRules = Field(default_factory=list)
    purpose: Caption
    source: Caption
    output: Caption
    steps: list[Annotated[str, Field(max_length=80)]] = Field(max_length=40)
    links: list[Annotated[list[StepIndex], Field(min_length=2, max_length=2)]] = Field(max_length=64)
    ids: list[Key] | None = Field(default=None, max_length=40)
    skills: list[NodeSkill] | None = Field(default=None, max_length=40)
    operators: dict[Key, list[Literal["clean", "upper", "lower", "unique", "sort",
                                      "keep", "exclude", "limit", "email"]]] = Field(default_factory=dict, max_length=40)
    typed: list[Key] = Field(default_factory=list, max_length=40)

    @model_validator(mode="after")
    def stable_ids(self):
        if self.ids is not None and (len(self.ids) != len(self.steps) or len(set(self.ids)) != len(self.ids)):
            raise ValueError("Provide one distinct ID per visible step")
        if self.skills is not None and (not self.ids or len(self.skills) != len(self.steps)):
            raise ValueError("Provide one skill per visible ID")
        if (set(self.operators) | set(self.typed)).difference(self.ids or []):
            raise ValueError("Operator metadata must belong to a visible step")
        if any(len(ops) > 8 for ops in self.operators.values()):
            raise ValueError("Too many recipe rules")
        return self


# A Mirror request lists every step, so the design conversation accepts more than a typed message.
BRIEF = BRIEF_LIMIT


class Question(Model):
    desk: Key
    prompt: str = Field(min_length=1, max_length=BRIEF)
    lang: Literal["en", "vi"]
    mode: Literal["ask", "scope", "suggest", "discover"] = "ask"
    canvas: CanvasOutline | None = None
    proactive: bool = False
    focus: str = Field(default="", max_length=80)
    editVersion: int | None = Field(default=None, ge=1)
    baseRevision: int | None = Field(default=None, ge=0)
    formEdits: list[ParameterEdit] | None = Field(default=None, min_length=1, max_length=6)

    @model_validator(mode="after")
    def suggestion_scope(self):
        if self.formEdits and (self.mode != "ask" or self.desk != SUPPLIER or self.canvas
                               or self.editVersion != 2 or self.baseRevision is None):
            raise ValueError("A settings form needs the current Tracker revision")
        # Keep legacy clients compatible. An open agent always gets the same canvas context.
        explicit_off = (self.desk == SUPPLIER and self.editVersion == 2 and
                        "proactive" in self.model_fields_set and not self.proactive)
        if self.mode == "ask" and not explicit_off and (self.desk == SUPPLIER or self.canvas is not None):
            self.proactive = True
        if self.mode == "discover" and (self.proactive or self.canvas or self.focus):
            raise ValueError("Discovery has no canvas")
        if self.mode == "suggest" and not (self.proactive and (self.desk == SUPPLIER or self.canvas)):
            raise ValueError("Suggestions require an open Proactive canvas")
        return self


def mask(text: str) -> str:
    return _mask_words(text)


def _mask_words(text: str) -> str:
    text = re.sub(r"(?i)\b(password|token|secret|api[_ -]?key|mật khẩu)\s*[:=]\s*\S+", "[secret]", text)
    return protect_text(text, replace=lambda kind, _: {
        "PHONE": "[number]", "UNKNOWN": "[number]", "EMAIL": "[email]",
    }.get(kind, "[masked]"))


def mask_brief(text: str) -> str:
    """mask() for the brief a person reviews and Factory stores. A link stays whole, including the digits
    that pick its sheet, but loses any login or access key. Pass it through hide() before a model reads it."""
    links = []

    def keep(link):
        links.append(tidy(link))
        return f"\0{len(links)}\0"

    safe = _mask_words(swap(text.replace("\0", ""), keep))
    return re.sub("\0([0-9]+)\0", lambda m: links[int(m[1]) - 1], safe)


def supplier_view(config: SupplierConfig):
    sources = {
        "Ariba contracts": "SAP Ariba contract ID, revision, supplier ID, subject, stage and owner.",
        "Risk platform": "Risk assessment, review status and revision. Use the latest assessment.",
        "Supplier list": "Supplier ID and active status looked up directly in a sheet (RAG).",
    }
    absent = set(config.removed)
    for node, source in (("ariba", "Ariba contracts"), ("risk", "Risk platform"), ("suppliers", "Supplier list")):
        if node in absent:
            del sources[source]
    if config.mail and "mail" not in absent:
        sources["Mail inbox"] = "Incoming email threads about the contract, pending step and next owner."
    gates = (["sheet"] if config.reviewSheet else [])
    if config.gmail and config.reviewDraft:
        gates.append("gmail")
    if config.gmail and config.verifySend:
        gates.append("send")
    return {
        "agent": "Supplier Status Tracker",
        "edit_targets": {
            "ariba": "SAP contracts", "risk": "Risk platform", "suppliers": "Supplier list",
            "mail": "Mail inbox", "extract": "AI Extract", "summary": "AI Summary",
            "join": "Match records", "filter": "Filter", "sheet": "Status sheet",
            "gmail": "Gmail drafts", "send": "Send", "active": "Active only", "waiting": "Follow up",
            "oldest": "Oldest first", "byName": "Sort A-Z", "dedupe": "Deduplicate", "top3": "Top 3",
        },
        "required_reviews": [k for k in gates + config.checks if k not in absent],
        "missing_steps": config.removed,
        "inputs": sources,
        "provenance": "Read-only synthetic SPD Bank workspace snapshots. No live SAP, risk or mail connection.",
        "tools": {
            "AI Extract after SAP": config.extract,
            "AI Summary after inbox": config.mail and config.mailSummary,
            "implementation": "Use the configured model for notes, otherwise local rules. Never infer a live source.",
        },
        "workflow": "Incomplete draft. Restore missing steps before preview." if absent else "Match records by contract and supplier ID, filter, then produce a Status sheet "
                    "with links back to each source record. Ready to sign requires a final contract, "
                    "active supplier and latest risk cleared. A person signs outside ATOMS.",
        "reminders": "Gmail drafts for eligible follow-ups. Review each draft and separately click Send "
                     "to record delivery in the internal outbox only." if config.gmail and not absent.intersection({"gmail", "send"}) else "Disabled",
        "config": config.model_dump(exclude={"owner"}),
        "owner_filter_active": bool(config.owner),
        "controls": "Approve the preview. Optional reviewSheet pauses again at Status sheet. Scheduled runs require sheet review. "
                    "Add skill lets a user drop Human-in-the-loop on a task. reviewDraft gates Gmail drafts. verifySend gates Send. All three are independent. Without a sheet gate, review at preview. "
                    "Click the schedule on the agent card or Canvas to choose days and time in Hong Kong "
                    "(HKT, UTC+8). Saving a preset before approval leaves the schedule off.",
    }


def tracker_outline(config: SupplierConfig, labels: dict[str, str]):
    """Show the current draft, including a deliberately disconnected or empty canvas."""
    inputs = [["ariba"], ["risk"], ["suppliers"]]
    if config.extract:
        inputs[0].append("extract")
    if config.mail:
        inputs.append(["mail", "summary"] if config.mailSummary else ["mail"])
    path = ["join", "filter", *config.tools, "sheet"]
    if config.gmail:
        path.extend(["gmail", "send"])
    nodes = [step for branch in [*inputs, path] for step in branch if step not in config.removed]
    links = config.wires
    if links is None:
        paths = [branch + ["join"] for branch in inputs] + [path]
        links = [[a, b] for branch in paths for a, b in zip(branch, branch[1:])]
    return {"steps": [{"id": step, "label": labels[step]} for step in nodes],
            "links": [[a, b] for a, b in links if a in nodes and b in nodes]}


def project_contract(workflow, revision):
    """Compute capabilities from the visible draft. Never trust stored coverage or a model's plan."""
    state = Intent.model_validate(revision.get("intent") or {})
    intent = state.model_dump(exclude={"observed", "parameterFacts"})
    for fact in intent["decisions"].values():
        fact["detail"] = hide(mask(fact["detail"]))
    canvas = workflow["visible_canvas"]
    tracker = "edit_targets" in workflow
    reviews = workflow.get("required_reviews", []) if tracker else None
    workflow["intent"] = intent
    vocabulary = TRACKER_TRANSFORMS if tracker else TRANSFORMS
    choices = [{"op": edit["op"], "target": edit["target"], "decision": decision}
               for edit, decision in available_edits(workflow)]
    realized = summarize(canvas)
    if reviews is not None:
        realized["covered"] = reviews
    workflow.update(realized=realized, opportunities=choices,
                    effects=manifests({s.get("skill", s["id"]) for s in canvas["steps"]}),
                    transforms={item["target"]: vocabulary[item["target"]] for item in choices
                                if item["op"] == "add_step"})


def context(question: Question, role: str, items: dict, *,
            revision: int | None = None, verified_edits_v2: bool = False):
    negotiate = verified_edits_v2 or question.editVersion is not None
    session = items.get("session:" + question.desk, {})
    observing = question.mode == "suggest"
    messages = [] if observing else session.get("messages", [])
    count = PIP_EXCHANGES * 2
    history = [{"speaker": row["role"], "message": hide(mask(row["text"][:PIP_REPLY_CHARS]))} for row in messages[-count:]]
    earlier = messages[:-count]
    memory = [hide(mask(row["text"][:160])) for row in earlier if row["role"] == "You"]
    if question.mode == "scope":
        workflow = {"policy_library": [{k: p[k] for k in ("code", "title", "en", "owner", "terms")}
                                       for p in LIBRARIES[role]()["policies"]],
                    "selection": {k: v for k, v in (session.get("intake") or {}).items() if k != "request"}}
    elif question.desk == SUPPLIER:
        config = SupplierConfig.model_validate(items.get("supplierConfig", {}))
        workflow = supplier_view(config)
        if negotiate:
            device = EditDevice(version=question.editVersion, verified_edits_v2=verified_edits_v2,
                                revision=revision, baseRevision=question.baseRevision,
                                phase=items.get("tracker", {}).get("phase", "idle"))
            workflow["editCapabilities"] = edit_catalog(config, role, device)
        if question.proactive:
            workflow["visible_canvas"] = tracker_outline(config, workflow["edit_targets"])
            workflow["phase"] = items.get("tracker", {}).get("phase", "idle")
        if observing:
            revisions = session.get("versions") or [{}]
            workflow["goal"] = hide(mask(revisions[-1].get("request", "")))
    else:
        draft = session["versions"][-1]
        record = items.get("desk:" + question.desk, {})
        graph = (items.get("flow:" + question.desk) or record.get("workflow")
                 or (draft.get("factory") or {}).get("graph") or {})
        workflow = {
            "agent": mask(draft["spec"]["title"]), "goal": hide(mask(draft["request"])),
            "policy": draft.get("policy"),
            "fields": [mask(f["name"]) for f in draft["spec"]["fields"]],
            "nodes": [{"id": n["id"], "skill": n["data"]["skill"], "label": mask(n["data"].get("label") or "")}
                      for n in graph.get("nodes", [])[:40]],
            "connections": [(e["source"], e["target"]) for e in graph.get("edges", [])[:64]],
            "operation": record.get("settings", {}).get("action"),
        }
        if canvas := question.canvas:
            workflow["catalog"] = [k for k in SKILLS if k not in {
                "textInput", "imageInput", "documentInput", "tableReport", "hitl"}]
            indices = list(range(1, len(canvas.steps) + 1))
            ids = (canvas.ids or [str(i) for i in indices]) if question.proactive else indices
            workflow["visible_canvas"] = {
                "purpose": hide(mask(canvas.purpose)), "source": hide(mask(canvas.source)),
                "output": hide(mask(canvas.output)),
                "steps": [{"id": i, "label": hide(mask(label))} for i, label in zip(ids, canvas.steps)],
                "links": [[ids[a - 1], ids[b - 1]] for a, b in canvas.links if max(a, b) <= len(ids)],
            }
            visible = workflow["visible_canvas"]
            if canvas.skills:
                if "tableReport" in canvas.skills:
                    workflow["report_rules"] = [
                        {k: hide(mask(v)) if isinstance(v, str) and not (k == "value" and rule.kind == "date") else v
                         for k, v in rule.model_dump().items()}
                        for rule in canvas.reportRules
                    ]
                    if negotiate:
                        device = EditDevice(version=question.editVersion, verified_edits_v2=verified_edits_v2,
                                            revision=revision, baseRevision=question.baseRevision,
                                            columns=tuple(workflow["fields"]),
                                            phase="review" if record.get("pendingReview") else "idle")
                        report = NodeData(skill="tableReport", reportRules=canvas.reportRules)
                        workflow["editCapabilities"] = edit_catalog(report, role, device)
                for node, skill in zip(visible["steps"], canvas.skills, strict=True):
                    node["skill"] = skill
                    if node["id"] in canvas.operators:
                        node["operators"] = canvas.operators[node["id"]]
                    if node["id"] in canvas.typed:
                        node["typed"] = True
                workflow["required_reviews"] = review_boundaries(visible)
            if observing:
                # Only the currently visible graph matters, even if a published version differs.
                workflow = {k: workflow[k] for k in ("agent", "goal", "fields", "visible_canvas",
                                                      "required_reviews", "editCapabilities")
                            if k in workflow}
        if draft.get("policy"):
            workflow["source"] = "Read-only SPD Bank policy register, filtered to the confirmed IDs. HTML with PDF/DOCX links."
    view = {"workflow": workflow, "recent_conversation": history, "ui_language": question.lang}
    if memory:
        view["memory_summary"] = memory[:1] + memory[max(1, len(memory) - 9):]
    if question.proactive and "visible_canvas" in workflow:
        project_contract(workflow, (session.get("versions") or [{}])[-1])
        # A pointer is a hint for resolving pronouns, never a lookup key or grant of authority.
        visible = {n["id"] for n in workflow["visible_canvas"]["steps"]}
        view["proactive"] = {"focus": question.focus if question.focus in visible else None}
    key = "observed_edit" if question.mode == "suggest" else "latest_question"
    value = semantic(mask(question.prompt))
    view[key] = hide(value) if observing else value
    return view
