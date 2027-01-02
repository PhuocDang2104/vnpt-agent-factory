from uuid import uuid4

import pytest
from pydantic import ValidationError

from factory.application.ports.studio import Change, SupplierConfig


def item(**kwargs):
    return {"id": str(uuid4()), "name": "Order summary", **kwargs}


def change(**items):
    return Change.model_validate({"id": uuid4(), "base": 0, "items": items})


def test_preset_and_draft_reuse_the_same_bounded_profile():
    profile = {"model": "qwen-plus", "prompt": "Keep order IDs."}
    data = {"skill": "conversationSummary", "profile": profile}
    node = {"id": "summary", "position": {"x": 0, "y": 0}, "data": data, "type": "skill"}
    graph = {"nodes": [node], "edges": []}
    supplier = SupplierConfig(profiles={"summary": profile}).model_dump()
    payload = change(presets=[item(**data)], supplierConfig=supplier, **{"flow:sample": graph})
    assert payload.items["presets"][0]["profile"] == profile
    assert payload.items["supplierConfig"]["profiles"]["summary"] == profile
    assert "profiles" not in SupplierConfig().model_dump()


@pytest.mark.parametrize("bad", [
    {"skill": "input", "value": "capture from another workflow"},
    {"skill": "model", "profile": {"model": "unknown", "prompt": "test"}},
    {"skill": "stt", "profile": {"model": "qwen-tts", "prompt": "test"}},
    {"skill": "hitl", "profile": {"model": "auto", "prompt": "approve"}},
    {"skill": "model", "profile": {"model": "auto", "prompt": "x" * 2001}},
    {"skill": "stt", "profile": {"model": "qwen-asr", "prompt": "", "url": "example.test"}},
    {"skill": "hitl", "approved": True},
    {"skill": "model", "edges": []},
    {"tracker": "send", "skill": "output"},
    {"tracker": "gmail", "reminder": {"reminderDays": -1, "language": "en"}},
    {"skill": "filter", "recipe": {"base": "ocr", "name": "Wrong", "steps": []}},
])
def test_workspace_rejects_non_portable_settings(bad):
    with pytest.raises(ValidationError):
        change(presets=[item(**bad)])
