"""Read-only analysis. The caller owns joins, scores and human review."""
from typing import Annotated, Literal, Protocol

from pydantic import Field, model_validator

from factory.application.ports.studio import DECISION_MODELS, REASONING_MODELS, Model, SkillProfile
from factory.application.services.teaching import Unavailable


class AnalysisRequest(Model):
    task: Literal["summary", "sentiment", "supplier", "coaching"]
    profile: SkillProfile
    rows: list[Annotated[str, Field(min_length=1, max_length=1600)]] = Field(min_length=1, max_length=24)

    @property
    def route(self):
        return REASONING_MODELS if self.task == "summary" else DECISION_MODELS

    @model_validator(mode="after")
    def bounded(self):
        if self.profile.model not in ("auto", *self.route) or not self.profile.prompt.strip():
            raise ValueError("Invalid skill settings")
        if sum(map(len, self.rows)) > 10500 or any(not row.strip() for row in self.rows):
            raise ValueError("Invalid sample rows")
        return self


class Analyzer(Protocol):
    def analyze(self, task: str, model: str, prompt: str, rows: list[str]) -> dict[str, str]: ...


class SkillAnalysis:
    def __init__(self, learning, analyzer: Analyzer):
        self.learning = learning
        self.analyzer = analyzer

    def run(self, session, request: AnalysisRequest):
        model = request.route[0] if request.profile.model == "auto" else request.profile.model
        with self.learning.budget(session):
            results = self.learning.provider(self.analyzer.analyze, request.task, model,
                                             request.profile.prompt, request.rows)
        keys = [f"r{i}" for i in range(len(request.rows))]
        if not isinstance(results, dict) or results.keys() != set(keys):
            raise Unavailable("INVALID_MODEL_OUTPUT")
        for text in results.values():
            if (not isinstance(text, str) or not text.strip() or len(text) > 360 or not text.isprintable()
                    or any(x in text for x in ("|", "://", "<", ">"))
                    or request.task == "sentiment" and text not in ("Positive", "Neutral", "Negative")):
                raise Unavailable("INVALID_MODEL_OUTPUT")
        return {"model": model, "values": [results[k].strip() for k in keys]}
