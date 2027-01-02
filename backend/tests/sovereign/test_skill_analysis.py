from uuid import uuid4

import pytest
from pydantic import ValidationError


def test_skill_analysis_guards_scoring_and_index_order(monkeypatch):
    from contextlib import nullcontext
    from types import SimpleNamespace

    from factory.adapters.models import model_api
    from factory.application.services.skill_analysis import AnalysisRequest
    from factory.application.services.teaching import Unavailable
    from factory.bootstrap import skill_analysis

    learning = SimpleNamespace(budget=lambda _: nullcontext(), provider=lambda fn, *args: fn(*args))
    service = skill_analysis(learning)
    sent = []

    def post(url, *, json, **kwargs):
        sent.append(json)
        data = {"choices": [{"finish_reason": "stop", "message": {"content": '{"r1":"Neutral","r0":"Negative"}'}}]}
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None, json=lambda: data, headers={})

    monkeypatch.setattr(model_api.httpx, "post", post)
    monkeypatch.setattr(model_api, "configured", lambda _: "test")
    profile = {"model": "nemotron-super", "prompt": "Check mixed feedback."}
    req = AnalysisRequest(task="sentiment", rows=["Late delivery", "Generic update"], profile=profile)
    assert service.run(uuid4(), req)["values"] == ["Negative", "Neutral"]
    assert sent[0]["model"] == model_api.NEMOTRON and profile["prompt"] in sent[0]["messages"][1]["content"]
    assert "tools" not in sent[0]
    for invalid in ({"r0": "Negative"}, {"r0": "95", "r1": "Negative"}, {"r0": "Neutral", "r1": "Positive", "r2": "x"}):
        monkeypatch.setattr(service.analyzer, "analyze", lambda *args: invalid)
        with pytest.raises(Unavailable):
            service.run(uuid4(), req)
    with pytest.raises(ValidationError):
        AnalysisRequest(task="summary", profile=profile, rows=["sample"])
