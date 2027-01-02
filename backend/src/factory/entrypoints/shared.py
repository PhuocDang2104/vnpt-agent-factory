"""Only the synthetic demo write service. The console and its credentials are unrelated."""

from hashlib import sha256
from html import escape
import os
import secrets
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

from factory.application.ports.identity import IdentityUnavailable, SignInProvider
from factory.application.ports.studio import (
    PROCUREMENT, SESSION, SUPPLIER, Change, NoticeBoard, StudioStore, TrackerCommand, supplier_items,
)
from factory.application.services.workflow_assistant import Question, context
from factory.application import telemetry
from factory.application.ports.studio import Outcome
from factory.application.services.edit_batch import edit_receipt
from factory.application.services.edit_capabilities import EDIT_VERSION, outcome_payload
from factory.application.services.discovery import discovery_context
from factory.application.services.input_report import prepare_report
from factory.application.services.report_execution import ReportRun, current_rules
from factory.application.services.report_review import stage_report
from factory.application.ports.studio import Key, ReportTable, ReviewCells
from factory.application.services.mirror import MirrorRequest, Wording
from factory.domain.supplier import excerpt
from factory.domain.mortgage import DESK as MORTGAGE
from factory.application.services.mortgage import MortgageCommand

ACCOUNTS = {
    "an.tm@acb.example": "procurement",
    "linh.nn@acb.example": "atm",
    "vy.lt@acb.example": "compliance",
}


# New public aliases retain the original workspace, receipts and access boundaries.
ALIASES = {"evelyn.chan@spd.example": PROCUREMENT,
           "linh.nn@spd.example": "linh.nn@acb.example", "vy.lt@spd.example": "vy.lt@acb.example"}


def store(request: Request, response: Response) -> StudioStore:
    response.headers["Cache-Control"] = "no-store"
    if not hasattr(request.app.state, "studio"):
        raise HTTPException(404)
    if request.headers.get("x-atoms-client") != "studio" or request.headers.get(
        "sec-fetch-site", "same-origin"
    ) != "same-origin":
        raise HTTPException(403)
    return request.app.state.studio


router = APIRouter(prefix="/api/v1/studio")
wording = Wording()


class Login(BaseModel):
    username: str = Field(max_length=96)
    password: str = Field(max_length=96)


class Credential(BaseModel):
    credential: str = Field(min_length=1, max_length=8192)


# The nonce ties a Google token to the browser that asked for it.
CHALLENGE = "__Host-atoms-google"
COOKIE = {"secure": True, "httponly": True, "samesite": "strict"}


def cookie(username: str):
    if username not in ACCOUNTS:
        raise HTTPException(401)
    return "__Host-atoms-" + ACCOUNTS[username]


def identity(request: Request, x_atoms_account: str = Header("")):
    x_atoms_account = ALIASES.get(x_atoms_account, x_atoms_account)
    token = request.cookies.get(cookie(x_atoms_account))
    if not token:
        raise HTTPException(401)
    return x_atoms_account, token


@router.get("/models")
def model_profiles(db: StudioStore = Depends(store)):
    """Configuration summary for Studio. No secrets, hostnames or provider requests."""
    from factory.adapters.models.model_api import ASR, LIVE, TTS, REASONER, configured, pip_model
    from factory.sovereign.model_config import ROUTES

    flags = {"kimi": bool(configured("SCNETAI_API_KEY")), "qwen": bool(configured("OPENROUTER_API_KEY")),
             "deepseek": bool(configured("DEEPSEEK_API_KEY"))}
    return {
        **flags,
        # The Recorder alone owns the optional chat credential. This is its configured route.
        "assistant": pip_model() if pip_model() != REASONER or flags["kimi"] else None,
        "factory": ROUTES["architecture"] if flags["kimi"] else None,
        "live": LIVE if flags["qwen"] else None,
        "stt": ASR if flags["qwen"] else None,
        "tts": TTS if flags["qwen"] else None,
    }


@router.post("/login")
def login(body: Login, response: Response, db: StudioStore = Depends(store),
          x_atoms_sandbox: UUID | None = Header(None)):
    name = body.username.lower().strip()
    name = ALIASES.get(name, name)
    if name not in ACCOUNTS or body.password != "atoms-demo":
        raise HTTPException(401)
    token = db.issue(name, x_atoms_sandbox)
    response.set_cookie(cookie(name), token, max_age=int(SESSION.total_seconds()), **COOKIE)
    return {"username": body.username.lower().strip()}


def google(request: Request) -> SignInProvider:
    provider = getattr(request.app.state, "google", None)
    if provider is None:
        raise HTTPException(404)
    return provider


@router.get("/google", dependencies=[Depends(store)])
def google_challenge(response: Response, provider: SignInProvider = Depends(google)):
    nonce = secrets.token_urlsafe(32)
    response.set_cookie(CHALLENGE, nonce, max_age=3600, **COOKIE)
    return {"clientId": provider.client_id, "nonce": nonce}


@router.post("/google")
async def google_login(body: Credential, request: Request, response: Response, db: StudioStore = Depends(store),
                       provider: SignInProvider = Depends(google), x_atoms_sandbox: UUID | None = Header(None)):
    """Google confirms who is signing in. The workspace is still the shared demo account."""
    nonce = request.cookies.get(CHALLENGE)
    try:
        person = await provider.verify(body.credential, nonce) if nonce else None
    except IdentityUnavailable:
        raise HTTPException(503) from None
    if not person:
        raise HTTPException(401)
    # The Google ID and name are never stored. The name goes back to this browser only.
    token = await run_in_threadpool(db.issue, PROCUREMENT, x_atoms_sandbox)
    response.set_cookie(cookie(PROCUREMENT), token, max_age=int(SESSION.total_seconds()), **COOKIE)
    response.delete_cookie(CHALLENGE, **COOKIE)
    return {"username": PROCUREMENT, "name": person[1]}


@router.post("/logout")
def logout(response: Response, db: StudioStore = Depends(store), auth=Depends(identity)):
    name, token = auth
    db.revoke(token)
    response.delete_cookie(cookie(name), **COOKIE)
    return {"signedOut": True}


@router.post("/mirror")
def mirror(body: MirrorRequest, request: Request, db: StudioStore = Depends(store), auth=Depends(identity)):
    db.authenticate(*auth)
    # Two people on one demo account never see each other's wording. Only a digest of the sign-in is kept.
    key = sha256("\n".join(auth).encode()).hexdigest()
    return wording.analyze(key, body, getattr(request.app.state, "advisor", None))


@router.post("/report")
def report(body: ReportRun, request: Request, db: StudioStore = Depends(store), auth=Depends(identity)):
    snapshot = db.read(*auth, -1)
    if not snapshot:
        raise HTTPException(403)
    view = prepare_report(snapshot["items"], body)
    if (not view or not current_rules(snapshot["items"], body)
            or (snapshot["items"].get("desk:" + body.desk) or {}).get("pendingReview")):
        raise HTTPException(409)
    advisor = getattr(request.app.state, "advisor", None)
    try:
        result = advisor.report(view) if advisor else None
        if not result:
            raise HTTPException(503)
        enabled = os.environ.get("ATOMS_FIELD_REVIEW_V2", "1") == "1"
        draft = stage_report(snapshot["items"], body, view, ReportTable.model_validate(result), enabled=enabled)
        checked = draft.result()
        db.stage_report(*auth, draft.model_dump())
    except ValueError:
        raise HTTPException(422, detail="Check the source text and fields.") from None
    return checked


@router.get("/report/{desk}")
def pending_report(desk: Key, db: StudioStore = Depends(store), auth=Depends(identity)):
    return db.pending_report(*auth, desk)


@router.post("/report/review")
def review_report(body: ReviewCells, request: Request, db: StudioStore = Depends(store), auth=Depends(identity)):
    suggestion = ""
    try:
        if body.decisions and body.decisions[0].action == "recheck":
            # Read-only enrichment. The transaction below rechecks access and the
            # revision after the model call, even when this tab was offline.
            table = db.pending_report(*auth, body.desk)
            meta = table.review if table else None
            if not meta or (meta.reportRef, meta.revision) != (body.reportRef, body.baseRevision):
                raise HTTPException(409)
            cell = body.decisions[0]
            finding = next((x for x in meta.findings if x.status == "uncertain"
                            and (x.recordId, x.column) == (cell.recordId, cell.column)), None)
            if not finding:
                raise HTTPException(409)
            advisor = getattr(request.app.state, "advisor", None)
            answer = advisor.report({"source": finding.excerpt, "columns": [table.columns[cell.column]],
                                     "purpose": "Check this one field against the excerpt."}) if advisor else None
            if not answer:
                raise HTTPException(503)
            if len(answer.rows) == 1:
                suggestion = answer.rows[0].cells[0]
        return db.review_report(*auth, body, suggestion)
    except ValueError:
        raise HTTPException(422, detail="Check this value against its source.") from None


def _decision(answer):
    outcome = answer.get("outcome")
    if outcome:
        with telemetry.observe("studio.decision", reason_code=outcome["reasonCode"]) as record:
            record["outcome"] = outcome["kind"]
    return answer


@router.post("/assist")
def assist(body: Question, request: Request, db: StudioStore = Depends(store), auth=Depends(identity)):
    snapshot = db.read(*auth, -1)
    if not snapshot or (body.desk in (SUPPLIER, MORTGAGE) and auth[0] != PROCUREMENT):
        raise HTTPException(403)
    items = snapshot["items"]
    advisor = getattr(request.app.state, "advisor", None)
    if body.mode == "discover":
        if (body.desk == SUPPLIER or items.get("deleted:" + body.desk)
                or items.get("session:" + body.desk, {}).get("versions")):
            raise HTTPException(409)
        if advisor:
            result = advisor.discover(discovery_context(body, ACCOUNTS[auth[0]], items))
            if result:
                return result
        return {"reply": None}
    if body.mode != "scope" and not items.get("session:" + body.desk, {}).get("versions"):
        raise HTTPException(404)
    edits = getattr(db, "edits", None)
    if (body.mode == "suggest" and body.desk == SUPPLIER and not edits
            and items.get("tracker", {}).get("phase") in {"checkpoint", "review", "drafts"}):
        return {"reply": None}
    view = context(body, ACCOUNTS[auth[0]], items, revision=snapshot.get("version"),
                   verified_edits_v2=edits is not None)
    catalog = view["workflow"].get("editCapabilities", {})
    if "blocked" in catalog:
        return _decision(outcome_payload(Outcome.model_validate(catalog["blocked"]), reply=None))
    if body.formEdits:
        if not edits:
            raise HTTPException(409)
        return _decision(edits.propose(*auth, snapshot, body, [e.model_dump() for e in body.formEdits]))
    if advisor:
        answer = advisor.answer(view, body.mode == "scope")
        if answer:
            if "parameterEdits" in answer:
                if not edits or body.desk != SUPPLIER or body.mode != "ask" or body.editVersion != EDIT_VERSION:
                    raise HTTPException(409)
                return _decision(edits.propose(*auth, snapshot, body, answer["parameterEdits"],
                                               operations=answer.get("parameterOperations")))
            return _decision(answer)
    if catalog:
        if body.mode == "suggest":
            return _decision(outcome_payload(Outcome(kind="skipped", reasonCode="no_suggestion", nextAction="view")))
        return _decision(outcome_payload(Outcome(kind="transient_error", reasonCode="advisor_unavailable",
                                                nextAction="retry", retryable=True)))
    return {"reply": None}


@router.get("/workspace")
def read(since: int = -1, db: StudioStore = Depends(store), auth=Depends(identity)):
    result = db.read(*auth, since)
    if result is None:
        return Response(status_code=204, headers={"Cache-Control": "no-store"})
    if getattr(db, "edits", None):
        return {**result, "editVersion": EDIT_VERSION}
    return result


@router.put("/workspace")
def modify(change: Change, db: StudioStore = Depends(store), auth=Depends(identity)):
    if auth[0] != PROCUREMENT and (change.proposalRef or change.deleteDesk in (SUPPLIER, MORTGAGE)
                                  or "session:" + MORTGAGE in change.items or supplier_items.keys() & change.items.keys()
                                  or "session:" + SUPPLIER in change.items):
        raise HTTPException(403)
    if change.proposalRef and not getattr(db, "edits", None):
        raise HTTPException(409)
    version = db.commit(*auth, change)
    if change.proposalRef:
        with telemetry.observe("studio.decision", reason_code="edit_verified") as record:
            record["outcome"] = "verified"
        return {"version": version, "effectProof": edit_receipt(change, version)}
    return {"version": version}


def procurement(auth=Depends(identity)):
    if auth[0] != PROCUREMENT:
        raise HTTPException(403)
    return auth


@router.get("/calls")
def list_calls(db: StudioStore = Depends(store), auth=Depends(identity)):
    return db.calls(*auth)


@router.get("/calls/{reference}")
def get_call(reference: str, db: StudioStore = Depends(store), auth=Depends(identity)):
    audio = db.audio(*auth, reference)
    if not audio:
        raise HTTPException(404)
    return Response(bytes(audio), media_type="audio/wav", headers={"Cache-Control": "private, no-store"})


@router.post("/apify")
def read_tenders(request: Request, db: StudioStore = Depends(store), auth=Depends(identity)):
    # Validate the account before a metered read. No client-supplied Actor input.
    db.authenticate(*auth)
    board: NoticeBoard | None = getattr(request.app.state, "notice_board", None)
    result = board.read() if board else None
    return result or {"provider": "sample", "cached": False, "rows": []}


@router.get("/mortgage")
def mortgage(db: StudioStore = Depends(store), auth=Depends(procurement)):
    return db.mortgage(*auth)


@router.post("/mortgage")
def mortgage_action(command: MortgageCommand, db: StudioStore = Depends(store), auth=Depends(procurement)):
    return db.mortgage(*auth, command)


@router.get("/tracker")
def tracker(db: StudioStore = Depends(store), auth=Depends(procurement)):
    return db.tracker(*auth)


@router.post("/tracker")
def transition(command: TrackerCommand, db: StudioStore = Depends(store), auth=Depends(procurement)):
    return db.tracker(*auth, command)


@router.get("/tracker/source/{reference}", response_class=HTMLResponse)
def source(reference: str, request: Request):
    # New-tab browser navigation cannot include the custom Studio headers. Check the HttpOnly
    # procurement cookie and limit reads to references in this exact account's current snapshot.
    token = request.cookies.get(cookie(PROCUREMENT))
    if not token:
        raise HTTPException(401)
    if not hasattr(request.app.state, "studio"):
        raise HTTPException(404)
    state = request.app.state.studio.tracker(PROCUREMENT, token)
    item = next((s for row in state["rows"] for s in row["sources"] if s["id"] == reference), None)
    if not item:
        raise HTTPException(404)
    title, summary = escape(item["system"]), escape(item["summary"])
    original = escape(excerpt(reference))
    details = f"<p>{original}</p><hr>" if original and original != summary else ""
    return HTMLResponse(f"""<!doctype html><html lang="en"><meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>{title} · {escape(reference)}</title>
        <body style="background:#f4f7fd;color:#142745;font:17px/1.6 system-ui;margin:8vh auto;max-width:640px">
        <main style="background:white;border:1px solid #d8e1f1;border-radius:20px;padding:2rem">
        <strong style="color:#2354df">ATOMS · Supplier Status Tracker</strong>
        <h1>{title}</h1><code>{escape(reference)}</code>{details}<p>{summary}</p>
        <small>Procurement · Read only</small></main></body></html>""",
        headers={"Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer"})
