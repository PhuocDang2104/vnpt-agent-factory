import os
import re
from urllib.parse import urlsplit

from .settings import Settings, database_url, release_ocr_build, secret, verified_registers, workflow_release
from .adapters.clock.system import TestClock, SystemClock
from .adapters.sql.uow import SqlUnitOfWork
from .adapters.artifacts.postgres import PgArtifactStore
from .adapters.cases.postgres import PgCaseSource
from .adapters.identity.oidc import OidcIdentity
from .adapters.gateway.client import ModelClient
from .adapters.models.recognition import DocumentReader, SpeechRecognition
from .adapters.models.model_api import configured
from .adapters.models.intent_bridge import IntentBridge
from .application.ports.intent import IntentClassifier
from .adapters.tools.registry import LocalToolRegistry
from .application.ports.recognition import Recognizer
from .application.commands.start_run import StartRun
from .application.commands.decide_approval import DecideApproval
from .application.commands.add_document import AddDocument
from .application.commands.execute_step import ExecuteStep
from .application.commands.save_draft import WorkflowService
from .application.services.tool_gateway import ToolGateway


def install_privacy(app):
    from .adapters.local_ner import detect
    from .application.services.privacy import PrivacyMiddleware
    app.add_middleware(PrivacyMiddleware, detector=detect)


def check_workflow_release():
    """Fail before accepting public traffic if a deployment lost a workflow setting or proof."""
    if not os.getenv("ATOMS_WORKFLOW_RELEASE") and (
            os.getenv("PA_PUBLIC") != "1" or os.getenv("PA_LOOPBACK_PREVIEW") == "1"):
        return
    from .adapters.ocr_probe import load_ocr_probe
    from .adapters.models.model_api import KIMI_FLASH, pip_model

    build = release_ocr_build()
    if (not build or not verified_registers() or os.getenv("ATOMS_DECISION_CHECKS_V2") != "1"
            or pip_model() != KIMI_FLASH or not configured("OPENROUTER_API_KEY")):
        raise RuntimeError("Public workflow configuration is incomplete")
    if os.getenv("ATOMS_OCR_BUILD") != build or not load_ocr_probe(build):
        raise RuntimeError("Missing or stale browser OCR proof for this release")


def recorder_tracing():
    if not os.getenv("ATOMS_LANGFUSE_CONFIG_FILE"):
        return None
    preview = os.getenv("PA_LOOPBACK_PREVIEW") == "1"
    environment = os.getenv("ATOMS_LANGFUSE_ENVIRONMENT", "test-8104" if preview else "")
    if preview:
        if environment != "test-8104":
            return None
    elif environment != "production" or os.getenv("PA_PUBLIC") != "1":
        return None
    import json
    from .adapters.langfuse_tracing import connect

    try:
        config = json.loads(secret("ATOMS_LANGFUSE_CONFIG"))
        if not preview:
            # Use the tree pinned by this release, including on rollback.
            release = os.environ["ATOMS_LANGFUSE_RELEASE"]
            if not re.fullmatch(r"[0-9a-f]{40}", release):
                raise ValueError("Invalid production release")
            config["release"] = release
        if preview and os.getenv("ATOMS_QA_RELEASE"):
            release = os.environ["ATOMS_QA_RELEASE"]
            if not re.fullmatch(r"[0-9a-f]{40,64}", release):
                raise ValueError("Invalid QA release")
            config["release"] = release
        sink = connect(config, environment=environment)
        if preview and os.getenv("ATOMS_STUDIO_TELEMETRY") == "1":
            from .adapters.studio_telemetry import StudioTelemetry
            sink.metrics = StudioTelemetry(None)
        return sink
    except Exception as exc:
        # Misconfiguration must not prevent Studio from serving requests or print credentials.
        print("Recorder trace export disabled", type(exc).__name__, flush=True)
        return None


class Factory:
    def __init__(self):
        self.config = cfg = Settings()
        self.clock = TestClock() if cfg.qa else SystemClock()
        self.uow = SqlUnitOfWork(database_url(), cfg, self.clock)
        self.identity = OidcIdentity(cfg)
        self.model = ModelClient(cfg.model)
        self.store = PgArtifactStore()
        self.source = PgCaseSource()
        self.tools = ToolGateway(LocalToolRegistry(), self.clock)
        self.start = StartRun(self.source, self.clock, cfg.model)
        self.step = ExecuteStep(self.source, self.store, self.clock, cfg.model)
        self.decide = DecideApproval(self.source, self.clock, cfg.model)
        self.add_document = AddDocument(self.clock)
        self.flows = WorkflowService(cfg.model)


def intent_classifier() -> IntentClassifier | None:
    if (
        os.getenv("APP_MODE") != "test"
        or os.getenv("AI_REGION") not in {"hk", "gcp", "on-prem"}
        or os.getenv("AI_APPROVED") != "true"
    ):
        return None
    try:
        url = os.environ["ATOMS_INTENT_BRIDGE"]
        target = urlsplit(url)
        token = secret("ATOMS_INTENT_TOKEN")
        if (
            target.scheme == "https"
            and target.hostname
            and target.hostname.endswith(".internal")
            and target.netloc == target.hostname
            and not target.query
            and not target.fragment
            and token.isascii()
            and token.isprintable()
            and len(token) >= 32
        ):
            return IntentBridge(url, token)
    except (KeyError, OSError, ValueError):
        pass
    return None


def ai_recognizers() -> dict[str, Recognizer]:
    """Independent of the public office, database and trade model gateway."""
    if (
        os.getenv("APP_MODE") != "test"
        or os.getenv("AI_REGION") not in {"hk", "gcp"}
        or os.getenv("AI_APPROVED") != "true"
    ):
        return {}
    services: dict[str, Recognizer] = {}
    if configured("OPENROUTER_API_KEY"):
        services.update(stt=SpeechRecognition(), ocr=DocumentReader())
    return services


def document_tools():
    from .adapters.models.scnet_documents import SCNetDocuments, provider_enabled
    from .application.services.document_tools import DocumentTools

    return DocumentTools(SCNetDocuments(), DocumentReader(), provider_enabled)


def workflow_advisor():
    from .adapters.models.workflow_assistant import WorkflowAdvisor
    return WorkflowAdvisor()


def notice_board():
    from pathlib import Path
    from .adapters.apify import TenderBoard
    return TenderBoard(Path("/run/apify/token"))


def shared_studio(engine):
    from .application.services.edit_batch import VerifiedEdits
    from .adapters.models.supplier import SupplierModel
    from .adapters.sql.studio import PgStudio
    edits = VerifiedEdits() if os.getenv("ATOMS_VERIFIED_EDITS_V2") == "1" else None
    return PgStudio(engine, SupplierModel(), edits=edits)


def google_sign_in():
    """Only the public site sets a client ID. Other installations keep Google off."""
    client_id = os.environ.get("ATOMS_GOOGLE_CLIENT_ID", "").strip()
    if not client_id:
        return None
    if not re.fullmatch(r"[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com", client_id):
        raise ValueError("Invalid ATOMS_GOOGLE_CLIENT_ID")
    from .adapters.identity.google import GoogleIdentity
    return GoogleIdentity(client_id)


def studio_generation():
    """Opt-in staging only. Production console has no dependency on the Graph extra."""
    from .sovereign.model import Generation
    return Generation()


def recorder_services():
    from .adapters.models.recorder import StudioAdvisor
    from .application.services.recorder import Assistant
    from .sovereign.recorder import Workshops
    return Workshops(), Assistant(StudioAdvisor())


def skill_analysis(learning):
    from .adapters.models.skill_analysis import StudioAnalyzer
    from .application.services.skill_analysis import SkillAnalysis
    return SkillAnalysis(learning, StudioAnalyzer())


def teaching_service():
    from .adapters.models.speech import VoiceAdapter
    from .adapters.models.teaching import StudioTeacher
    from .adapters.training_graph import GraphCatalog
    from .application.services.teaching import Learning
    from .sovereign.teaching import SheetWorkshop
    return Learning(
        GraphCatalog(), StudioTeacher(), VoiceAdapter(), SheetWorkshop(),
        hourly_limit=int(os.getenv("ATOMS_PA_HOURLY_LIMIT", "120")),
    )


def saved_agents(learning):
    from .adapters.agent_store import AgentStore
    from .application.services.agents import SavedAgents
    from .sovereign.teaching import SheetWorkshop

    store = AgentStore(os.environ.get("ATOMS_AGENT_DB", ":memory:"))
    return SavedAgents(learning, store, SheetWorkshop())


def interactive_workspace(learning):
    from .application.services.workspace import Workspace
    from .sovereign.workspace import FactoryReplay
    return Workspace(learning, FactoryReplay())


def execution_extensions():
    import os
    path = os.getenv("ATOMS_SKILL_SOCKET")
    if not path:
        return None
    from .adapters.models.skill_writer import StudioSkillWriter
    from .adapters.skill_sandbox import UnixSandbox
    from .adapters.skill_store import SQLiteSkillStore
    from .application.services.extensions import Extensions
    return Extensions(StudioSkillWriter(), UnixSandbox(path),
                      SQLiteSkillStore("/var/lib/pa-agents/skills.sqlite3"))


def requirement_assessments(extensions):
    from .adapters.models.requirements import StudioAssessor
    from .application.services.requirements import Assessments
    return Assessments(StudioAssessor(), extensions, decision_checks_v2=os.getenv("ATOMS_DECISION_CHECKS_V2", "1"),
                       public=os.getenv("PA_PUBLIC") == "1")


def pa_conversation(learning, assessments, agents=None):
    from .adapters.browser_sources import HttpSources
    from .adapters.models.conversation import StudioConversation
    from .application.services.conversation import Conversation
    return Conversation(learning, StudioConversation(), HttpSources(), assessments, agents)


def automation_factory(learning, browser, extensions):
    import os
    from .adapters.automation_store import SQLiteAutomationStore
    from .adapters.models.automation import StudioAutomationAdvisor
    from .application.services.automation import AutomationFactory
    path = "/var/lib/pa-agents/assisted.sqlite3" if os.getenv("ATOMS_SKILL_SOCKET") else ":memory:"
    return AutomationFactory(learning, browser, extensions, StudioAutomationAdvisor(), SQLiteAutomationStore(path))


def pip_projects(learning, conversation, assessments, extensions=None, automation=None):
    from .application.services.pip_projects import PipProjects
    from .sovereign.pip_factory import make_pip
    from .sovereign.factory_intake import FactoryIntake
    from .sovereign.table_projects import TableProject
    advisor = workflow_advisor()
    from .application.services.business_checks import BusinessChecks
    from .adapters.models.examples import ExampleAuthor
    from .adapters.models.model_api import planning_model, verification_model
    from .sovereign.model_config import ROUTES
    from .adapters.ocr_probe import load_ocr_probe
    from .adapters.studio_evaluator import evaluate_studio

    def report_profile():
        release = workflow_release()
        if not release:
            release = os.getenv("ATOMS_QA_RELEASE", "")
            if os.getenv("ATOMS_LANGFUSE_ENVIRONMENT") != "test-8104" or not re.fullmatch("[a-f0-9]{64}", release):
                return None
        return [release, os.getenv("ATOMS_OCR_BUILD", ""), ROUTES["document"], ROUTES["architecture"],
                planning_model(), verification_model()]

    checks = BusinessChecks(ExampleAuthor(), evaluate_studio,
                            mode=os.getenv("ATOMS_FACTORY_CONTRACT_V2", "0"), report=advisor.report,
                            report_profile=report_profile,
                            ocr_probe=lambda: load_ocr_probe(os.getenv("ATOMS_OCR_BUILD", "")))
    pip = make_pip(advisor, FactoryIntake, conversation, automation, checks=checks)
    return PipProjects(learning, pip, FactoryIntake, TableProject, assessments, extensions, automation)


def direct_browser(learning):
    from .adapters.models.direct_browser import StudioBrowserPlanner
    from .application.services.direct_browser import DirectBrowser
    return DirectBrowser(StudioBrowserPlanner(), learning)


def browser_agents(learning):
    from .adapters.browser_sources import HttpSources
    from .application.services.browser import BrowserAgents
    from .sovereign.browser import BrowserWorkshop
    return BrowserAgents(HttpSources(), BrowserWorkshop(), learning)


def voice_sessions(learning):
    from .adapters.models.screen_reader import StudioScreenReader
    from .adapters.models.qwen_live import OmniLive
    from .application.services.live_voice import VoiceSessions

    omni = OmniLive(StudioScreenReader())
    return VoiceSessions(learning, omni, omni, hybrid=omni)
