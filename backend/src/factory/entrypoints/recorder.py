"""One isolated Recorder process per enabled deployment."""
import asyncio
import os
import re
from contextlib import asynccontextmanager, suppress
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, Header, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from pydantic import Field

from factory.application import telemetry
from factory.application.services.privacy import Chats, scope as private_scope, semantic
from factory.application.services.privacy_intake import protected_chat
from factory.application.ports.documents import DocumentRequest, catalog as document_catalog
from factory.application.ports.recognition import NoText, RecognitionFailed
from factory.entrypoints.runtime import router as runtime_router
from factory.application.ports.live_voice import Hello, VoiceRequest
from factory.application.ports.recorder import Turn
from factory.application.ports.teaching import Audio, Demo, Revision as Expected, Speech
from factory.application.services.skill_analysis import AnalysisRequest
from factory.application.services.teaching import Busy, Unavailable
from factory.application.services.pip_projects import Brief, CanvasQuestion, PipChat, PreviewBrief, Recommendation
from factory.adapters.browser_package import PUBLIC_HOSTS, extension_archive
from factory.adapters.references import read_reference
from factory.application.services.teaching import training_message
from factory.bootstrap import (
    check_workflow_release, document_tools, install_privacy,
    recorder_tracing, skill_analysis,
    browser_agents, execution_extensions, interactive_workspace, pa_conversation, pip_projects, recorder_services, saved_agents,
    automation_factory, direct_browser, requirement_assessments, teaching_service, voice_sessions,
)
from factory.application.services.agents import Missing
from factory.application.services.execution import Executions
from factory.domain.automation import AgentRef, Begin, RunEvent
from factory.domain.saved_agents import Approval, Execution, Fingerprint, Identifier, Remove, Review as AgentReview
from factory.domain.workspace import Check, PlanInput
from factory.application.services.supplier_demo import DemoAction, Locale, SupplierDemo
from factory.application.services.skill_registry import registry
from factory.domain.projects import TableRun
from factory.domain.generated_skill import SkillDecision
from factory.domain.conversation import Adoption
from factory.domain.browser import Feed, Prepare
from factory.domain.direct_browser import BrowserTask
from factory.domain.invoices import Strict, Trace
from factory.domain.sheets import Edit, Program, execute
from factory.sovereign.model_config import MODEL
from factory.adapters.models.model_api import pip_model
from factory.sovereign.recorder import Conflict, ORDERS, RULE

PUBLIC = os.getenv("PA_PUBLIC") == "1"
# The SSH preview keeps the public API surface and catalog. Only its browser origin differs.
PREVIEW_HOSTS = ({"127.0.0.1:8104", "localhost:8104", "127.0.0.1:8080"}
                 if os.getenv("PA_LOOPBACK_PREVIEW") == "1" else set())


@asynccontextmanager
async def lifespan(app):
    check_workflow_release()
    app.state.tracing = recorder_tracing()
    executions.tracing = app.state.tracing
    try:
        yield
    finally:
        executions.tracing = None
        if app.state.tracing:
            app.state.tracing.shutdown()
            app.state.tracing = None


app = FastAPI(openapi_url=None, lifespan=lifespan)
app.include_router(runtime_router)
install_privacy(app)
privacy_chats = Chats()
workshops, assistant = recorder_services()
learning = teaching_service()
analysis = skill_analysis(learning)
documents = document_tools()
workspace = interactive_workspace(learning)
supplier_demo = SupplierDemo(learning)
live = voice_sessions(learning)
browser = browser_agents(learning)
direct = direct_browser(learning)
agents = None if PUBLIC else saved_agents(learning)
extensions = execution_extensions()
assessments = requirement_assessments(extensions)
conversation = pa_conversation(learning, assessments, agents)
automation = automation_factory(learning, browser, extensions)
executions = Executions(automation)
projects = pip_projects(learning, conversation, assessments, extensions, automation)
Session = Annotated[UUID, Header(alias="X-Recorder-Session")]


class Revision(Strict):
    job_id: str | None = Field(default=None, max_length=40)
    version: int = Field(ge=0, le=10000)


class Proposal(Revision):
    trace: Trace


class Decide(Revision):
    action: Literal["CONFIRM", "PROPOSE", "TEST", "APPROVE", "APPLY"]


class Run(Revision):
    code: str = Field(max_length=12)
    billed: int | None = Field(default=None, ge=0, le=999999999999)


@app.middleware("http")
async def protect(request: Request, call_next):
    if request.method == "POST" and request.headers.get("content-type", "").split(";")[0] != "application/json":
        return JSONResponse({"detail": "JSON_REQUIRED"}, status_code=415)
    if request.method == "POST":
        limit = {"/api/pa/learn/attachment": 4_300_000, "/api/pa/learn/document": 4_300_000,
                 "/api/pa/learn/browser/plan": 48000,
                 "/api/pa/learn/chat": 2_000_000, "/api/pa/learn/project/chat": 2_000_000,
                 "/api/pa/learn/project/preview": 500_000, "/api/pa/learn/recommendation": 500_000,
                 "/api/pa/learn/execution/begin": 100_000, "/api/pa/learn/execution/step": 56_000,
                 "/api/pa/learn/project": 120_000, "/api/pa/learn/project/run": 120_000,
                 "/api/pa/learn/runtime/report": 300_000,
                 "/api/pa/learn/interpret": 5_200_000, "/api/pa/learn/listen": 2_450_000}
        if int(request.headers.get("content-length", "0")) > limit.get(request.url.path, 16384):
            return JSONResponse({"detail": "INPUT_TOO_LARGE"}, status_code=413)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
@app.exception_handler(ValueError)
async def invalid(request, exc):
    return JSONResponse({"detail": "INVALID_INPUT"}, status_code=422)


@app.exception_handler(Conflict)
async def stale(request, exc):
    return JSONResponse({"detail": "REFRESH_REQUIRED"}, status_code=409)


@app.get("/healthy")
def health():
    return {"ok": True}


@app.get("/api/pa/context")
def context(session: Session):
    return {"orders": ORDERS, "policy": {"vi": RULE[5], "en": RULE[6]},
            "job": workshops.read(session), "model": MODEL}


@app.post("/api/pa/turn")
def turn(session: Session, body: Turn):
    try:
        response = assistant.reply(session, body, workshops.read(session))
    except Exception as exc:
        print("Advisor unavailable", type(exc).__name__)
        raise HTTPException(503, "ADVISOR_UNAVAILABLE") from None
    if response is None:
        raise HTTPException(429, "BUDGET_LIMIT")
    return response


@app.post("/api/pa/propose")
def propose(session: Session, body: Proposal):
    return workshops.change(session, body.job_id, body.version, trace=body.trace)


@app.post("/api/pa/advance")
def advance(session: Session, body: Decide):
    return workshops.change(session, **body.model_dump())


def recorded_run(session, key, version, data, call, *, saved=False):
    sink = getattr(app.state, "tracing", None)
    if not sink:
        return call(None)
    run = uuid4()
    meta = {"run_id": run.hex, "agent_id": str(key), "agent_version": version, "trigger": "Manual",
            "engine": "factory.saved" if saved else "factory.recorder"}
    with telemetry.root(sink, "recorder.run", str(session), runtime=meta, payload=data) as log:
        view = call(str(run))
        result = view if saved else view["result"]
        log.update(output_count=len(result["rows"]), payload={"rows": result["rows"]})
        if not saved and telemetry.trace_id() and getattr(sink, "links", None):
            return {**view, "result": {**result, "traceRun": run.hex}}
        return view


@app.post("/api/pa/run")
def run(session: Session, body: Run):
    return recorded_run(session, body.job_id, body.version, {"code": body.code, "billed": body.billed},
                        lambda _: workshops.change(session, **body.model_dump()))


class QueryProject(Strict):
    id: Identifier
    digest: Fingerprint


class Submit(Strict):
    draft: Expected
    job: Expected
    project: QueryProject | None = None


class Review(Strict):
    job: Expected
    action: Literal["CONFIRM", "PROPOSE", "TEST", "APPROVE", "APPLY"]


class Batch(Strict):
    job: Expected
    batch: Literal["sample", "changed"]
    edit: Edit | None = None


@app.exception_handler(Busy)
async def busy(request, exc):
    return JSONResponse({"detail": "BUDGET_LIMIT"}, status_code=429,
                        headers={"Retry-After": str(exc.retry_after)})


@app.exception_handler(Unavailable)
async def unavailable(request, exc):
    return JSONResponse({"detail": str(exc)}, status_code=503)


@app.head("/extension.zip")
@app.get("/extension.zip")
def extension(request: Request):
    host = request.headers.get("host", "")
    if PUBLIC and host not in PUBLIC_HOSTS and host not in PREVIEW_HOSTS:
        raise HTTPException(403, "UNKNOWN_STUDIO")
    target = host if PUBLIC and host not in PREVIEW_HOSTS else None
    return Response(extension_archive(target), media_type="application/zip", headers={
        "Content-Disposition": 'attachment; filename="atoms-recorder.zip"',
        "X-Content-Type-Options": "nosniff",
    })


@app.get("/api/pa/learn/browser/sources/{kind}")
def browser_source(kind: Feed, session: Session):
    return browser.source(session, kind)


@app.post("/api/pa/learn/browser/plan")
def plan_browser(session: Session, body: BrowserTask):
    return direct.plan(session, body)


@app.post("/api/pa/learn/browser/prepare")
def prepare_browser(session: Session, body: Prepare):
    return browser.prepare(session, body)


@app.get("/api/pa/learn/context")
def catalog(session: Session):
    return {**learning.context(session), "model": pip_model()}


@app.get("/api/pa/learn/supplier/sources")
def supplier_sources(session: Session, language: Locale = "vi"):
    return supplier_demo.sources(language)


@app.post("/api/pa/learn/supplier/command")
def supplier_command(session: Session, body: DemoAction):
    return supplier_demo.apply(session, body)


@app.get("/api/pa/learn/workspace/orders")
def workspace_orders(session: Session):
    return workspace.sources()


@app.post("/api/pa/learn/workspace/plan")
def workspace_plan(session: Session, body: PlanInput):
    return workspace.plan(session, body)


@app.get("/api/pa/learn/workspace/canvas/{run}")
def workspace_canvas(session: Session, run: str):
    return workspace.canvas(session, run)


@app.post("/api/pa/learn/workspace/check")
def workspace_check(session: Session, body: Check):
    return workspace.check(session, body, retain=not PUBLIC)


if not PUBLIC:
    @app.exception_handler(Missing)
    async def agent_missing(request, exc):
        return JSONResponse({"detail": "AGENT_NOT_FOUND"}, status_code=404)

    @app.get("/api/pa/learn/agents")
    def agent_library(session: Session):
        return agents.index(session)

    @app.post("/api/pa/learn/agents/review")
    def review_agent(session: Session, body: AgentReview):
        return agents.review(session, body)

    @app.post("/api/pa/learn/agents/save")
    def save_agent(session: Session, body: Approval):
        return agents.save(session, body)

    @app.get("/api/pa/learn/agents/{key}")
    def agent(session: Session, key: UUID, receipt: UUID | None = None):
        return agents.get(session, str(key), str(receipt) if receipt else None)

    @app.post("/api/pa/learn/agents/{key}/run")
    def run_agent(session: Session, key: UUID, body: Execution):
        return recorded_run(session, key, body.digest, {"batch": body.batch},
                            lambda receipt: agents.run(session, str(key), body, receipt=receipt), saved=True)

    @app.post("/api/pa/learn/agents/{key}/remove")
    def remove_agent(session: Session, key: UUID, body: Remove):
        return agents.remove(session, str(key), body.digest)


class Attachment(Strict):
    thread: str | None = Field(default=None, pattern=r"^[a-f0-9-]{36}$")
    name: str = Field(min_length=1, max_length=180, pattern=r"^[^/\\\x00-\x1f]+$")
    data: str = Field(min_length=1, max_length=4_194_304)


@app.post("/api/pa/learn/attachment")
def inspect_attachment(session: Session, body: Attachment):
    with learning.budget(session), private_scope(privacy_chats.get(session, body.thread)):
        result = read_reference(body.name, body.data)
        text = training_message(semantic(result["text"]), learning.catalog())
        if not result["clipped"] and len(text) <= 60_000:
            conversation.columns.statistics.inspect(session, body.thread, result["text"], text)
        return {"text": text[:60_000], "clipped": result["clipped"] or len(text) > 60_000}


@app.get("/api/pa/learn/document-tools")
def available_readers(session: Session):
    return document_catalog(documents.enabled)


@app.post("/api/pa/learn/document")
async def read_document(session: Session, body: DocumentRequest):
    # Media and signed assets do not enter chat, workspace state or run telemetry.
    with learning.budget(session):
        try:
            result = await documents.read(body)
        except PermissionError:
            raise HTTPException(403, "DOCUMENT_TOOL_DISABLED") from None
        except TimeoutError:
            raise HTTPException(504, "DOCUMENT_TIMEOUT") from None
        except NoText:
            raise HTTPException(422, "DOCUMENT_NO_TEXT") from None
        except RecognitionFailed:
            raise HTTPException(502, "DOCUMENT_PROVIDER_ERROR") from None
        text = training_message(await asyncio.to_thread(semantic, result["text"]), await asyncio.to_thread(learning.catalog))
        return {**result, "text": text[:60_000], "clipped": result["clipped"] or len(text) > 60_000}


def trace_summary(body, result):
    """Only counts and decision statuses, never a brief, table, ticket, or graph."""
    if isinstance(body, PipChat):
        assessment = result.get("assessment") or {}
        return dict(outcome=(result.get("discovery") or {}).get("stage", "answer"),
                    ready=bool(assessment.get("id")), blocker_count=len(assessment.get("blockers") or []))
    if isinstance(body, Recommendation):
        return dict(supported=result.get("supported"), outcome="ok" if result.get("supported") else "blocked")
    if isinstance(body, PreviewBrief):
        review = result.get("review") or {}
        return dict(phase=result.get("trace", {}).get("phase"), has_ticket=bool(result.get("ticket")),
                    has_review=bool(review), generated_skill=bool(review.get("generated")),
                    input_count=review.get("total"), output_count=review.get("count"),
                    exception_count=review.get("exceptions"), has_clarification=bool(result.get("clarify")),
                    outcome="clarify" if result.get("clarify") else "preview")
    if isinstance(body, Brief):
        factory = result.get("factory") or {}
        return dict(phase=result.get("trace", {}).get("phase"), has_table=bool(factory.get("table")),
                    has_execution=bool(result.get("execution")),
                    step_count=len(factory.get("graph", {}).get("nodes", [])))
    if isinstance(body, TableRun):
        return dict(output_count=len(result["rows"]), exception_count=len(result["exceptions"]))
    return {}


def traced(operation, handler, session, body, response):
    sink = getattr(app.state, "tracing", None)
    if sink is None:
        return handler(session, body)
    inputs = {"language": getattr(body, "language", getattr(body, "locale", getattr(body, "lang", None)))}
    if isinstance(body, PipChat):
        inputs.update(discovery=body.view.discovery, history_count=len(body.history),
                      reference_count=len(body.references))
    if isinstance(body, TableRun):
        inputs.update(changed=body.batch == "changed")
        if body.runtime:
            inputs["runtime"] = {**body.runtime.model_dump(), "engine": "factory.table"}
    # Workspace demos are ephemeral and uploaded documents must stay off the tracing path.
    allow_io = not isinstance(body, PipChat) or not (body.references or body.view.workspaceDemo)
    if isinstance(body, PipChat):
        inputs["payload"] = {"message": body.message}
    elif isinstance(body, (Recommendation, PreviewBrief, Brief, TableRun)):
        inputs["payload"] = {"brief": body.brief}
    elif isinstance(body, CanvasQuestion):
        inputs["payload"] = {"prompt": body.prompt}
    with telemetry.root(sink, operation, str(session), allow_io=allow_io, **inputs) as record:
        with suppress(Exception):
            record.update(limit=learning.hourly_limit, used=len(learning.spent))
            if response is not None and (trace_id := telemetry.trace_id()):
                response.headers["X-ATOMS-Trace-Id"] = trace_id
        result = handler(session, body)
        with suppress(Exception):
            record.update(trace_summary(body, result))
            if result.get("reasonCode"):
                record["reason_code"] = result["reasonCode"]
            if isinstance(result.get("outcome"), dict):
                record["reason_code"] = result["outcome"].get("kind")
            if isinstance(body, PipChat):
                record["payload"] = {k: result[k] for k in ("reply", "discovery", "tools") if k in result}
            elif isinstance(body, Brief):
                factory = result.get("factory") or {}
                record["payload"] = {"graph": factory.get("graph"), "reply": result.get("reply")}
            elif isinstance(body, PreviewBrief):
                record["payload"] = {"design": (result.get("review") or {}).get("approval", {}).get("design")}
            elif isinstance(body, TableRun):
                record["payload"] = {k: result[k] for k in ("columns", "rows", "exceptions")}
            elif isinstance(body, CanvasQuestion):
                record["payload"] = {"reply": result.get("reply"), "edits": result.get("edits")}
        return result


@app.post("/api/pa/learn/chat")
def chat(session: Session, body: PipChat, response: Response = None):
    with private_scope(privacy_chats.get(session, body.thread)):
        safe = protected_chat(body)
        result = traced("pip.chat", projects.discuss, session, safe, response)
        if safe.message != body.message:
            result = {**result, "protected_message": safe.message}
        return result


@app.get("/api/pa/learn/execution")
def execution_library(session: Session):
    return {"agents": automation.library(session)}


@app.post("/api/pa/learn/execution/remove")
def remove_execution(session: Session, body: AgentRef):
    automation.remove(session, body)
    return {"removed": body.id}


@app.post("/api/pa/learn/execution/begin")
def begin_execution(session: Session, body: Begin):
    return executions.begin(session, body)


@app.post("/api/pa/learn/execution/step")
def execution_step(session: Session, body: RunEvent):
    return executions.step(session, body)


@app.post("/api/pa/learn/skill-analysis")
def analyze_skill(session: Session, body: AnalysisRequest):
    with telemetry.root(getattr(app.state, "tracing", None), "skill." + body.task, str(session), allow_io=False):
        return analysis.run(session, body)


@app.post("/api/pa/learn/recommendation")
def check_suggestion(session: Session, body: Recommendation, response: Response = None):
    return traced("pip.recommendation", projects.recommend, session, body, response)


@app.post("/api/pa/learn/project/preview")
def preview_project(session: Session, body: PreviewBrief, response: Response = None):
    return traced("factory.preview", projects.preview, session, body, response)


@app.post("/api/pa/learn/project")
def build_project(session: Session, body: Brief, response: Response = None):
    return traced("factory.build", projects.build, session, body, response)


@app.get("/api/pa/learn/skills")
def skill_registry(session: Session, input_reports: bool = False):
    catalog = learning.catalog()
    result = registry(catalog, input_reports)
    if extensions:
        result["generated"] = extensions.available(session, catalog)
    return result


@app.post("/api/pa/learn/skills/decision")
def decide_skill(session: Session, body: SkillDecision):
    if not extensions:
        raise HTTPException(404, "SKILL_GENERATION_DISABLED")
    extensions.decide(session, body)
    return {"id": body.id, "decision": body.decision}


@app.post("/api/pa/learn/project/run")
def run_project(session: Session, body: TableRun, response: Response = None):
    return traced("factory.run", projects.run_table, session, body, response)


@app.post("/api/pa/learn/project/chat")
def chat_with_project(session: Session, body: CanvasQuestion, response: Response = None):
    return traced("query.chat", projects.answer, session, body, response)


@app.post("/api/pa/learn/adopt")
def adopt(session: Session, body: Adoption):
    return conversation.adopt(session, body.ticket)


@app.post("/api/pa/learn/preview")
def preview(session: Session, body: Program):
    return execute(learning.catalog(), body).view()


@app.post("/api/pa/learn/interpret")
def teach(session: Session, body: Demo):
    return learning.interpret(session, body)


@app.post("/api/pa/learn/forget")
def forget(session: Session, body: Expected):
    return learning.forget(session, body)


@app.post("/api/pa/learn/submit")
def submit(session: Session, body: Submit):
    return learning.submit(session, body.draft, body.job, body.project.model_dump() if body.project else None)


@app.post("/api/pa/learn/advance")
def review(session: Session, body: Review):
    return learning.change(session, body.job, action=body.action)


@app.post("/api/pa/learn/run")
def execute_batch(session: Session, body: Batch):
    return recorded_run(session, body.job.id, body.job.version, {"batch": body.batch},
                        lambda _: learning.change(session, body.job, batch=body.batch, edit=body.edit))


@app.post("/api/pa/learn/listen")
def listen(session: Session, body: Audio):
    return learning.audio(session, body)


@app.post("/api/pa/learn/speak")
def speak(session: Session, body: Speech):
    return learning.audio(session, body)


@app.post("/api/pa/learn/voice-ticket")
async def voice_ticket(session: Session, body: VoiceRequest):
    return {"ticket": live.issue(session, body)}


class BrowserAudio:
    def __init__(self, socket: WebSocket):
        self.socket = socket

    async def read(self):
        frame = await self.socket.receive()
        return frame.get("bytes", frame.get("text"))

    async def send(self, data):
        if isinstance(data, bytes):
            await self.socket.send_bytes(data)
        else:
            await self.socket.send_json(data)


@app.websocket("/api/pa/learn/realtime")
async def realtime(socket: WebSocket):
    host = socket.headers.get("host", "")
    allowed = host in PUBLIC_HOSTS or host in PREVIEW_HOSTS if PUBLIC else re.fullmatch(
        r"(localhost|127\.0\.0\.1)(:\d{1,5})?", host)
    origin = ("https://" if PUBLIC and host not in PREVIEW_HOSTS else "http://") + host
    if not allowed or socket.headers.get("origin") != origin or socket.url.query:
        await socket.close(code=1008)
        return
    await socket.accept()
    code = 1000
    try:
        client = BrowserAudio(socket)
        first = await asyncio.wait_for(client.read(), timeout=5)
        if not isinstance(first, str) or len(first) > 128:
            raise ValueError("INVALID_HELLO")
        await live.start(Hello.model_validate_json(first).ticket, client)
    except WebSocketDisconnect:
        return
    except Busy:
        code = 4429
    except ValueError:
        code = 1008
    except TimeoutError:
        code = 4408
    except Exception as exc:
        print("Live conversation unavailable", type(exc).__name__, flush=True)
        code = 1011
    finally:
        with suppress(WebSocketDisconnect, RuntimeError):
            await socket.close(code=code)
