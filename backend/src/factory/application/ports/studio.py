"""Bounded data-only payloads for the shared, synthetic Studio. No executable artifacts."""

from datetime import timedelta
import json
import re
from typing import TYPE_CHECKING, Annotated, Literal, Protocol
from uuid import UUID

from factory.domain.intent import Intent
from factory.domain.mortgage import DESK as MORTGAGE
from factory.domain.manual_register import Register
from factory.domain.report_rules import ReportRules
from factory.domain.projects import BRIEF_LIMIT, TableApproval
from pydantic import AfterValidator, BaseModel, ConfigDict, Field, TypeAdapter, model_validator

if TYPE_CHECKING:
    from factory.application.services.mortgage import MortgageCommand
    from factory.application.services.edit_batch import VerifiedEdits


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)


Key = Annotated[str, Field(pattern=r"^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$")]


class Outcome(Model):
    kind: Literal["proposed", "intent_only", "unsupported", "policy_denied", "needs_input",
                  "conflict", "skipped", "transient_error", "no_change", "stale"]
    reasonCode: Key
    nextAction: Key
    retryable: bool = False
    field: Key | None = None
    anchor: Key | None = None
    traceId: Key | None = None


class ParameterEdit(Model):
    """A normalized Tracker value. The server resolves the target in the current catalog."""
    target: Literal["minDays", "limit", "activeOnly", "readyOnly", "sort", "reminderDays", "language"]
    value: int | bool | Annotated[str, Field(max_length=80)]


Name = Annotated[str, Field(min_length=1, max_length=80)]
Content = Annotated[str, Field(max_length=65536)]
Action = Literal["sourcing", "banking", "signals", "digest", "summary", "report", "package"]
Native = Literal[
    "imageInput", "textInput", "documentInput", "tableReport",
    "x", "facebook", "linkedin", "rss", "apify", "input", "extract", "parse", "merge", "filter", "unique",
    "limit", "vision", "analyze", "model", "stt", "tts", "conversationSummary", "ocr",
    "informationExtraction", "documentSummary", "vnSocial", "sentiment", "smartbotIn",
    "smartbotRag", "smartbotReply", "smartbotNotify", "hitl",
]


class Rule(Model):
    op: Literal["unique", "upper", "lower", "sort", "clean", "email", "keep", "exclude", "limit"]
    value: str | None = None


class Recipe(Model):
    name: Name
    base: Native | None = None
    steps: list[Rule] = Field(max_length=8)


class Bundle(Model):
    name: Name
    skills: list[Native | Recipe] = Field(min_length=1, max_length=16)


NodeSkill = Native | Literal["operation", "output", "recipe", "context", "tableStep"]


REASONING_MODELS = ("qwen-plus", "kimi-pro")
DECISION_MODELS = ("qwen-flash", "nemotron-super")


class SkillProfile(Model):
    """No endpoint, credentials or authority to change a formula or approve a task."""
    prompt: str = Field(max_length=2000)
    model: Literal["auto", "qwen-plus", "qwen-flash", "qwen-asr", "qwen-tts", "kimi-pro", "nemotron-super"]

    def check_skill(self, skill: str | None, mode: str | None = None):
        models = {
            "stt": {"qwen-asr"},
            "tts": {"qwen-tts"},
            "vision": {"qwen-flash", "qwen-plus"},
            "ocr": {"qwen-flash", "qwen-plus"},
            "imageInput": {"qwen-flash", "qwen-plus"},
            "documentInput": {"qwen-flash", "qwen-plus"},
        }
        text = {"analyze", "model", "tableReport", "conversationSummary", "informationExtraction",
                "documentSummary", "smartbotRag", "smartbotReply", "smartbotNotify"}
        decision = skill == "sentiment" or skill == "merge" and mode in {"@pulse", "@call-rank"}
        valid = DECISION_MODELS if decision else REASONING_MODELS if skill in text else models.get(skill)
        if not valid or self.model != "auto" and self.model not in valid:
            raise ValueError("Incompatible model for skill")


class NodeData(Model):
    profile: SkillProfile | None = Field(None, exclude_if=lambda value: value is None)
    model_config = ConfigDict(serialize_by_alias=True)
    skill: NodeSkill
    register_spec: Register | None = Field(None, alias="register")
    reportRules: ReportRules = Field(default_factory=list)
    recipe: Recipe | None = None
    label: str | None = None
    text: Content | None = None
    channel: Literal["Zalo", "Facebook", "Viber", "Telegram"] | None = None

    @model_validator(mode="after")
    def compatible(self):
        if self.profile:
            self.profile.check_skill(self.skill, self.text)
        return self


class Position(Model):
    x: float
    y: float


SUPPLIER = "acb-supplier"
PROCUREMENT = "an.tm@acb.example"
SupplierNode = Literal[
    "ariba", "risk", "suppliers", "mail", "extract", "summary", "join", "filter", "sheet", "ready",
    "gmail", "approve", "send", "active", "waiting", "oldest", "byName", "dedupe", "top3",
]


Processor = Literal["active", "waiting", "oldest", "byName", "dedupe", "top3"]
ReviewStep = Literal[Processor, "ariba", "risk", "suppliers", "mail", "extract", "summary", "join", "filter"]


def every_day() -> list[int]:
    return list(range(1, 8))


def _ordered_days(days: list[int]) -> list[int]:
    # Workspace writes persist the original JSON. Require a canonical order so
    # the same selection always compares equal to its approved configuration.
    if days != sorted(set(days)):
        raise ValueError("Use distinct ISO weekdays in ascending order")
    return days


ScheduleDays = Annotated[
    list[Annotated[int, Field(strict=True, ge=1, le=7)]],
    Field(strict=True, min_length=1, max_length=7), AfterValidator(_ordered_days),
]


class TrackerFilter(Model):
    minDays: int = Field(ge=0, le=365)
    limit: int = Field(ge=1, le=100)
    activeOnly: bool
    readyOnly: bool
    sort: Literal["age", "supplier"]


class TrackerReminder(Model):
    reminderDays: int = Field(ge=0, le=365)
    language: Literal["en", "vi"]


class SavedSkill(Model):
    id: Annotated[str, Field(pattern=r"^[a-f0-9-]{36}$")]
    name: Annotated[str, Field(min_length=1, max_length=48)]
    skill: NodeSkill | None = None
    tracker: SupplierNode | None = None
    profile: SkillProfile | None = None
    value: Annotated[str, Field(max_length=6000)] | None = None
    channel: Literal["Zalo", "Facebook", "Viber", "Telegram"] | None = None
    recipe: Recipe | None = None
    reportRules: ReportRules | None = None
    filters: TrackerFilter | None = None
    reminder: TrackerReminder | None = None

    @model_validator(mode="after")
    def portable(self):
        if (self.skill is None) == (self.tracker is None) or not self.name.strip():
            raise ValueError("Choose one named skill")
        if self.profile:
            self.profile.check_skill(self.skill, self.value)
        if self.filters and self.tracker != "filter" or self.reminder and self.tracker != "gmail":
            raise ValueError("Tracker settings must match the step")
        if self.recipe and (self.recipe.base or "recipe") != self.skill or self.skill == "recipe" and not self.recipe:
            raise ValueError("Recipe does not match the skill")
        if self.reportRules and self.skill != "tableReport":
            raise ValueError("Report rules require a table report")
        if self.channel and self.skill not in {"smartbotIn", "smartbotNotify", "smartbotReply"}:
            raise ValueError("Channel requires a messaging skill")
        modes = {"@posts", "@calls", "@recordings", "@library", "@rubric", "@verify-posts",
                 "@verify-calls", "@pulse", "@call-rank"}
        if self.value is not None and self.skill not in {
            "limit", "filter", "model", "apify", "hitl", "smartbotReply", "smartbotNotify"
        } and self.value not in modes:
            raise ValueError("Sample inputs cannot be stored in presets")
        return self


class SupplierConfig(Model):
    profiles: dict[Literal["summary", "extract"], SkillProfile] = Field(
        default_factory=dict, exclude_if=lambda value: not value)
    minDays: int = Field(default=0, ge=0, le=365)
    limit: int = Field(default=50, ge=1, le=100)
    activeOnly: bool = False
    owner: str = Field(default="", max_length=80, pattern=r"^[^\x00-\x1F]*$")
    readyOnly: bool = False
    reminderDays: int = Field(default=7, ge=0, le=365)
    language: Literal["en", "vi"] = "en"
    hour: int = Field(default=8, ge=0, le=23)
    sort: Literal["age", "supplier"] = "age"
    mail: bool = True
    extract: bool = True
    gmail: bool = True
    minute: int = Field(default=0, ge=0, le=59)
    scheduleDays: ScheduleDays = Field(default_factory=every_day)
    mailSummary: bool = True
    checks: list[ReviewStep] = Field(default_factory=list, max_length=14)
    tools: list[Processor] = Field(default_factory=list, max_length=6)
    wires: list[list[SupplierNode]] | None = Field(default=None, max_length=40)
    verifySend: bool = False
    reviewDraft: bool = True
    reviewSheet: bool = True
    removed: list[Literal["ariba", "risk", "suppliers", "mail", "join", "filter", "sheet", "gmail", "send"]] = Field(
        default_factory=list, max_length=9)

    @model_validator(mode="after")
    def wiring(self):
        for step, profile in self.profiles.items():
            profile.check_skill("conversationSummary" if step == "summary" else "informationExtraction")
        if len(set(self.removed)) != len(self.removed):
            raise ValueError("Repeated deleted step")
        if len(set(self.tools)) != len(self.tools) or len(set(self.checks)) != len(self.checks):
            raise ValueError("Repeated skill")
        if self.wires and any(len(edge) != 2 or edge[0] == edge[1] for edge in self.wires):
            raise ValueError("Invalid wire")
        return self


class TrackerCommand(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mutation: UUID
    revision: int = Field(ge=0, strict=True)
    action: Literal["preview", "run", "review", "approve", "release", "reject", "send", "schedule", "pause", "accept_step", "decline_step"]
    config: SupplierConfig | None = None
    step: ReviewStep | None = None
    time: str | None = Field(default=None, pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")
    scheduleDays: ScheduleDays | None = Field(default=None, exclude_if=lambda days: days is None)
    id: str | None = Field(default=None, pattern=r"^AR-[0-9]{5}$")
    body: str | None = Field(default=None, max_length=4000, pattern=r"^[^\x00]*$")

    @model_validator(mode="after")
    def payload(self):
        if (self.action in {"accept_step", "decline_step"}) != (self.step is not None):
            raise ValueError("Select exactly the current task")
        if self.time is not None and self.action != "schedule":
            raise ValueError("Only scheduling can set the time")
        if "scheduleDays" in self.model_fields_set and (self.action != "schedule" or self.scheduleDays is None):
            raise ValueError("Only scheduling can set weekdays, using a nonempty list")
        if self.action == "preview" and self.config is None:
            raise ValueError("Preview requires a configuration")
        if self.config:
            from factory.domain.supplier import execution_order
            execution_order(self.config)
        if self.config and self.action not in {"preview", "run"}:
            raise ValueError("Cannot change an approved run")
        if (self.action in {"approve", "release", "reject", "send"}) != bool(self.id):
            raise ValueError("Select exactly one draft")
        if self.body is not None and (self.action != "approve" or not self.body.strip()):
            raise ValueError("Only a nonempty draft can be approved")
        return self


class SupplierInsights(Protocol):
    def summarize(self, include_mail: bool, include_contracts: bool = True) -> dict[str, str]: ...


class Node(Model):
    id: Key
    position: Position
    data: NodeData
    type: Literal["skill"]


class Edge(Model):
    id: str
    source: Key
    target: Key


class Graph(Model):
    nodes: list[Node] = Field(max_length=128)
    edges: list[Edge] = Field(max_length=512)

    @model_validator(mode="after")
    def connected_ids(self):
        if any(n.data.reportRules and n.data.skill != "tableReport" for n in self.nodes):
            raise ValueError("Report rules require a table")
        ids = {n.id for n in self.nodes}
        if len(ids) != len(self.nodes) or any(e.source not in ids or e.target not in ids for e in self.edges):
            raise ValueError("Unknown node")
        if any(n.data.skill == "recipe" and not n.data.recipe for n in self.nodes):
            raise ValueError("Missing recipe")
        for n in self.nodes:
            if n.data.register_spec and (n.data.skill != "operation" or n.data.text or len(self.nodes) != 2
                                    or len(self.edges) != 1 or self.edges[0].source != n.id
                                    or not any(m.data.skill == "output" and self.edges[0].target == m.id
                                               for m in self.nodes)):
                raise ValueError("Invalid register operation")
        return self


class Column(Model):
    name: Name
    type: Literal["text", "number", "date", "status", "email", "note", "priority"]
    required: bool = Field(default=False, exclude_if=lambda value: not value)


class Definition(Model):
    title: Name
    fields: list[Column] = Field(min_length=1, max_length=64)
    layout: Literal["Table", "Board", "Calculator"]
    formula: Literal["Sum", "Product", "Difference", "Average", "Percentage"]
    accent: Literal["blue", "teal", "green", "orange", "purple", "red"]
    search: bool
    csv: bool
    summary: bool


PolicyCodes = Annotated[list[Annotated[str, Field(pattern=r"^[A-Z]{2,8}-[0-9]{2,4}$")]],
                        Field(min_length=1, max_length=128)]
Depth = Literal["brief", "detail", "checklist"]


class PolicyPlan(Model):
    codes: PolicyCodes
    depth: Depth
    lang: Literal["vi", "en"]


class Intake(Model):
    kind: Literal["policy", "fields", "proposal"]
    spec: Definition | None = None
    skills: list[Native] | None = Field(None, max_length=16)
    request: str = Field(min_length=1, max_length=BRIEF_LIMIT)
    lang: Literal["vi", "en"]
    codes: PolicyCodes | None = None
    depth: Depth | None = None


class FactoryDraft(Model):
    table: TableApproval | None = None
    language: Literal["vi", "en"] | None = None
    id: Key
    digest: str = Field(pattern=r"^[0-9a-f]{64}$")
    phase: Literal["TESTED"]
    graph: Graph


class Revision(Model):
    intent: Intent | None = None
    factory: FactoryDraft | None = None
    policy: PolicyPlan | None = None
    spec: Definition
    request: Content
    started: float
    checkpoints: list[float] = Field(max_length=10)
    error: str | None = None


class Message(Model):
    role: Literal["You", "Query"]
    text: Content
    version: int = Field(ge=0)
    time: float


class Session(Model):
    id: Key
    intake: Intake | None = None
    messages: list[Message]
    versions: list[Revision]
    importedChat: bool | None = None
    kind: Literal["agent", "worker"] | None = None
    automatic: bool | None = None
    skills: list[Native | Recipe] | None = Field(None, max_length=16)
    deskSince: float | None = None


class Settings(Model):
    action: Action
    keywords: str = Field(max_length=160)
    source: Content
    next: Key | Literal[""]
    frequency: Literal["off", "daily", "hourly", "five"]
    clock: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    scheduleDays: ScheduleDays = Field(default_factory=every_day)


class ReportRow(Model):
    cells: list[Annotated[str, Field(max_length=180)]] = Field(min_length=1, max_length=14)
    evidence: str = Field(min_length=1, max_length=180)


RecordId = Annotated[str, Field(pattern=r"^r(?:[1-9]|1\d|20)$")]


class CellFinding(Model):
    recordId: RecordId
    column: int = Field(ge=0, lt=14)
    status: Literal["observed", "missing", "uncertain", "corrected"]
    reason: Key
    start: int = Field(ge=0, le=6000)
    end: int = Field(ge=0, le=6000)
    excerpt: str = Field(default="", max_length=180)
    suggestion: str = Field(default="", max_length=180)
    canBlank: bool = False
    impact: Literal["display", "filter", "sort", "flag"] = "display"
    decidedAt: int | None = Field(default=None, gt=1)


class CellDecision(Model):
    recordId: RecordId
    column: int = Field(ge=0, lt=14)
    action: Literal["replace", "blank", "recheck"]
    value: str = Field(default="", max_length=180, pattern=r"^[^\x00]*$")


class ReviewCells(Model):
    desk: Key
    reportRef: Key
    baseRevision: int = Field(ge=1)
    decisions: list[CellDecision] = Field(max_length=280)
    decline: bool = False

    @model_validator(mode="after")
    def distinct(self):
        cells = {(d.recordId, d.column) for d in self.decisions}
        if (bool(cells) == self.decline or len(cells) != len(self.decisions)
                or len(cells) > 1 and any(d.action == "recheck" for d in self.decisions)
                or any((d.action == "replace") != bool(d.value.strip()) for d in self.decisions)):
            raise ValueError("Expected one decision per cell or a decline")
        return self


class ReportReview(Model):
    field_review_v2: bool
    reportRef: Key
    revision: int = Field(ge=1)
    canApprove: bool
    requiresReview: bool
    sourceKind: Literal["text", "ocr"]
    recordIds: list[RecordId] = Field(max_length=20)
    findings: list[CellFinding] = Field(max_length=280)
    outcome: Outcome | None = None


class ReportTable(Model):
    columns: list[Name] = Field(min_length=1, max_length=14)
    rows: list[ReportRow] = Field(max_length=20)
    summary: str = Field(min_length=1, max_length=600)
    model: Name
    review: ReportReview | None = None

    @model_validator(mode="after")
    def check_width(self):
        if any(len(row.cells) != len(self.columns) for row in self.rows):
            raise ValueError("Column count mismatch")
        return self


class AnalysisBatch(Model):
    model: Literal["qwen-plus", "qwen-flash", "kimi-pro", "nemotron-super", "sample"]
    values: list[Annotated[str, Field(max_length=360)]] = Field(max_length=24)


class PendingReview(Model):
    analysis: dict[Key, AnalysisBatch] | None = Field(default=None, max_length=12, exclude_if=lambda v: v is None)
    traceRun: str | None = Field(default=None, pattern=r"^[0-9a-f]{32}$")
    recordings: list[Content] | None = Field(default=None, max_length=30)
    apify: list[Content] | None = Field(default=None, max_length=50)
    table: ReportTable | None = None
    id: Key
    graph: Graph
    node: Key
    version: int = Field(gt=0)
    approved: list[Key] = Field(max_length=31)
    context: list[Content] = Field(max_length=500)
    rows: list[Content] = Field(max_length=500)
    trigger: Name
    seen: list[str] = Field(max_length=300)

    @model_validator(mode="after")
    def check_gate(self):
        gates = {n.id for n in self.graph.nodes if n.data.skill == "hitl"}
        if self.node not in gates or set(self.approved) - (gates - {self.node}):
            raise ValueError("Unknown approval step")
        return self


class Desk(Model):
    pendingReview: PendingReview | None = None
    edit: int = Field(ge=0)
    workflow: Graph | None = None
    settings: Settings
    due: int = Field(ge=0, le=8640000000000000)
    seen: list[str] = Field(max_length=300)


class IncompleteRow(Model):
    row: dict[Name, str | int | float | None]
    missing: list[Name] = Field(max_length=18)


class SheetOutput(Model):
    columns: list[Name] = Field(max_length=14)
    rows: list[dict[Name, str | int | float | None]] = Field(max_length=1000)
    exceptions: list[IncompleteRow] = Field(max_length=1000)


class Receipt(Model):
    traceRun: str | None = Field(default=None, pattern=r"^[0-9a-f]{32}$")
    sheet: SheetOutput | None = None
    table: ReportTable | None = None
    at: int = Field(gt=0, le=8640000000000000)
    version: int = Field(gt=0)
    trigger: Name
    action: Action
    summary: Content
    lines: list[Content] = Field(max_length=1000)
    next: Key | Literal[""]
    status: Literal["COMPLETED", "FAILED", "REVIEW", "REJECTED"] = "COMPLETED"


class Run(Model):
    desk: Key
    receipt: Receipt


Row = Annotated[list[Annotated[str, Field(max_length=512)]], Field(min_length=1, max_length=65)]
Rows = TypeAdapter(Annotated[list[Row], Field(max_length=5000)])
kinds = {key: TypeAdapter(schema) for key, schema in {
    "session": Session, "flow": Graph, "desk": Desk, "layout": dict[Key, int],
    "recipes": list[Recipe], "sets": list[Bundle],
    "presets": Annotated[list[SavedSkill], Field(max_length=100)],
}.items()}
# Approval tiles have independent positions, including while disconnected.
# Their layout keys are never executable SupplierNodes or allowed wire endpoints.
ReviewPosition = Annotated[str, Field(pattern=(
    r"^hitl-(ariba|risk|suppliers|mail|extract|summary|join|filter|sheet|gmail|send|"
    r"active|waiting|oldest|byName|dedupe|top3|free-([0-9]|1[0-6]))$"
))]
supplier_items = {"supplierConfig": TypeAdapter(SupplierConfig),
                  "supplierPositions": TypeAdapter(dict[SupplierNode | ReviewPosition, Position])}


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: UUID
    base: int = Field(ge=0, strict=True)
    deleteDesk: Key | None = None
    items: dict[str, dict | list] = Field(max_length=256)
    runs: list[Run] = Field(default_factory=list, max_length=128)
    editVersion: Literal[2] | None = Field(default=None, exclude_if=lambda value: value is None)
    proposalRef: str | None = Field(default=None, min_length=1, max_length=16384,
                                    pattern=r"^[A-Za-z0-9._-]+$", exclude_if=lambda value: value is None)

    @model_validator(mode="after")
    def validate_items(self):
        if self.proposalRef:
            if self.editVersion != 2 or self.items or self.runs or self.deleteDesk:
                raise ValueError("Confirm one proposal without other changes")
            return self
        if self.deleteDesk:
            if self.items or self.runs or self.deleteDesk == "industry-radar":
                raise ValueError("Delete one agent in a separate mutation")
            return self
        if not self.items and not self.runs:
            raise ValueError("Empty write")
        if any(r.desk in (SUPPLIER, MORTGAGE) or r.receipt.next in (SUPPLIER, MORTGAGE) for r in self.runs):
            raise ValueError("Use the tracker endpoint")
        for key, body in self.items.items():
            if key in supplier_items:
                value = supplier_items[key].validate_python(body, strict=True)
                if key == "supplierConfig" and SupplierConfig.model_fields.keys() - value.model_fields_set - {
                        "profiles", "checks", "mailSummary", "minute", "scheduleDays", "verifySend", "reviewDraft",
                        "reviewSheet", "removed", "tools", "wires"}:
                    raise ValueError("Incomplete supplier configuration")
                continue
            if any(key in {"flow:" + d, "desk:" + d} or key.startswith("rows:" + d + ":")
                   for d in (SUPPLIER, MORTGAGE)):
                raise ValueError("Protected workflow")
            if re.fullmatch(r"rows:[a-z0-9][a-z0-9_-]{0,99}:[1-9][0-9]{0,5}", key):
                Rows.validate_python(body, strict=True)
                continue
            kind, _, desk = key.partition(":")
            if kind not in kinds or (kind in {"session", "desk", "flow"}) != bool(desk):
                raise ValueError("Invalid item")
            if not re.fullmatch(r"[a-z]+(:[a-z0-9][a-z0-9_-]{0,99})?", key):
                raise ValueError("Bad key")
            obj = kinds[kind].validate_python(body, strict=True)
            if kind == "desk" and obj.settings.next in (SUPPLIER, MORTGAGE):
                raise ValueError("Cannot bypass supplier review")
            if kind == "session" and (desk != obj.id or desk == "industry-radar"):
                raise ValueError("Mismatched agent")
        if len(json.dumps(self.model_dump(mode="json"), ensure_ascii=False).encode()) > 1_900_000:
            raise ValueError("Too large")
        return self


# How long a browser stays signed in to the shared demo. The cookie and its database row end together.
SESSION = timedelta(days=30)


class Expired(Exception):
    pass


class Conflict(Exception):
    pass


class Capacity(Exception):
    pass


class MirrorAdvisor(Protocol):
    def mirror(self, view: dict) -> tuple[str, list] | None: ...


class NoticeBoard(Protocol):
    def read(self) -> dict | None: ...


class StudioStore(Protocol):
    edits: "VerifiedEdits | None"

    def stage_report(self, username: str, token: str, draft: dict) -> None: ...
    def pending_report(self, username: str, token: str, desk: str) -> ReportTable | None: ...
    def review_report(self, username: str, token: str, change: ReviewCells,
                      suggestion: str = "") -> ReportTable | None: ...
    def calls(self, username: str, token: str) -> list[dict]: ...
    def audio(self, username: str, token: str, reference: str) -> bytes | None: ...
    def issue(self, username: str, sandbox: UUID | None) -> str: ...
    def revoke(self, token: str) -> None: ...
    def authenticate(self, username: str, token: str) -> None: ...
    def read(self, username: str, token: str, since: int) -> dict | None: ...
    def commit(self, username: str, token: str, change: Change) -> int: ...
    def mortgage(self, username: str, token: str, command: "MortgageCommand | None" = None) -> dict: ...
    def tracker(self, username: str, token: str, command: TrackerCommand | None = None) -> dict: ...
    def tick(self) -> None: ...
