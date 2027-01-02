"""Server-side provider selection. Never retry a request with a different provider."""
import json
import os
import re
from base64 import b64encode

import httpx

from .model_retry import current_attempt, generate, is_fallback
from .verification_sol import SOL, verify_once
from .pip_transport import pip_once

from factory.application.telemetry import observe
from factory.application.services.privacy import semantic
from factory.settings import secret, workflow_release
from .output_schema import InvalidModelOutput, check_visible_reply
from .privacy import protected_json, protected_request

KIMI = "https://api.scnet.ai/api/llm/v1/chat/completions"
REASONER = "Kimi-K3.1-Pro"
ROUTER = "https://openrouter.ai/api/v1"
PLANNER = "google/gemini-helium"
VERTEX = "google-vertex/global"
DEEPSEEK_FLASH = "deepseek/deepseek-v4.1-flash-1214"
KIMI_FLASH = "moonshotai/kimi-k3.2-flash"
_QA_ROUTES = {"fast": KIMI_FLASH, "economy": DEEPSEEK_FLASH}
LIVE = "qwen/qwen3.8-omni-flash-realtime"
REALTIME_URL = "wss://openrouter.ai/api/alpha/realtime?model=" + LIVE
ASR = "qwen/qwen-audio-3.1-asr-flash"
TTS = "qwen/qwen-audio-3.1-tts-flash"
EMBEDDING = "qwen/qwen3-embedding-8b"
VISION = OCR = "qwen/qwen3.7-plus"
FAST_OCR = "qwen/qwen3.8-flash"
NEMOTRON = "nvidia/nemotron-3-super-120b-a12b"
DEEPSEEK = "https://api.deepseek.com/chat/completions"
QWEN = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"


class ModelConfigurationError(ValueError):
    """A local configuration failure, independent of the provider's response."""


def configured(name: str) -> str:
    if not os.getenv(name + "_FILE"):
        return ""
    value = secret(name)
    if value and (not value.isascii() or not value.isprintable() or " " in value):
        raise ModelConfigurationError("Invalid model configuration")
    return value


def qwen_base():
    # A workspace identifier can select an approved regional endpoint, never an arbitrary host.
    scope = configured("QWEN_WORKSPACE")
    if not scope:
        return QWEN
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.(ap-southeast-1|cn-hongkong)", scope):
        raise ValueError("Invalid model workspace")
    return f"https://{scope}.maas.aliyuncs.com/compatible-mode/v1"


def profiles():
    # The endpoints are pinned. Missing credentials never reroute an employee's brief.
    return REASONER, VISION, VISION


def planning_model():
    """Only the marked QA stack can opt into a measured planning route."""
    profile = os.getenv("ATOMS_QA_MODEL_PROFILE", "")
    if not profile or not re.fullmatch("[0-9a-f]{64}", os.getenv("ATOMS_QA_RELEASE", "")):
        return PLANNER
    if profile not in _QA_ROUTES:
        raise ModelConfigurationError("Unknown QA model profile")
    return _QA_ROUTES[profile]


def test_workspace():
    return (os.getenv("ATOMS_LANGFUSE_ENVIRONMENT") == "test-8104"
            and bool(re.fullmatch("[0-9a-f]{64}", os.getenv("ATOMS_QA_RELEASE", ""))))


def pip_model():
    route = os.getenv("ATOMS_PIP_ROUTE", "")
    if route == "sol-low" and test_workspace():
        return SOL
    if route == "kimi-flash-low" and (test_workspace() or os.getenv("ATOMS_LANGFUSE_ENVIRONMENT") == "production"):
        return KIMI_FLASH
    return REASONER


def ocr_model():
    if workflow_release() or (test_workspace() and os.getenv("ATOMS_QA_OCR") == "flash"):
        return FAST_OCR
    return OCR


def verification_model():
    """The independent verifier has its own opt-in on the isolated Recorder."""
    name = os.getenv("ATOMS_QA_VERIFIER", "")
    if not name or not test_workspace():
        return PLANNER
    if name != "sol":
        raise ModelConfigurationError("Unknown QA verifier")
    return SOL


def planning_options(model):
    if model == PLANNER:
        return dict(provider=dict(only=[VERTEX], order=[VERTEX], allow_fallbacks=False, require_parameters=True),
                    reasoning=dict(effort="minimal"))
    if model != planning_model():
        raise ModelConfigurationError("Inactive planning model")
    if model == DEEPSEEK_FLASH:
        # Allow OpenRouter to route around an overloaded endpoint for the
        # same model. Price ceilings are USD per million tokens, not per call.
        return dict(provider=dict(require_parameters=True, allow_fallbacks=True, sort="price",
                                  max_price=dict(prompt=0.15, completion=0.60)),
                    reasoning=dict(effort="high"))
    return dict(provider=dict(require_parameters=True, allow_fallbacks=False), reasoning=dict(effort="low"))


def key_for(model, *, analysis=False):
    if model == SOL and (verification_model() == SOL or pip_model() == SOL):
        name = "OPENAI_API_KEY"
    elif model == REASONER:
        name = "SCNETAI_API_KEY"
    elif analysis and model in (FAST_OCR, NEMOTRON):
        name = "OPENROUTER_API_KEY"
    elif model in {ASR, LIVE, TTS, VISION, EMBEDDING, PLANNER, planning_model(), ocr_model(), pip_model()}:
        name = "OPENROUTER_API_KEY"
    else:
        raise ValueError("Unsupported model")
    key = configured(name)
    if not key:
        raise ModelConfigurationError("Missing model credential")
    return {"Authorization": "Bearer " + key}


def audio_request(mime, data):
    fmt = mime.split(";")[0].split("/")[-1]
    return {"model": ASR, "input_audio": {"format": fmt, "data": b64encode(data).decode("ascii")}}


def _response_format(payload):
    fmt = payload.get("text", {}).get("format", {})
    if fmt.get("type") not in ("json_object", "json_schema"):
        return None
    if (fmt["type"] == "json_schema" and fmt.get("name") and fmt.get("schema") is not None
            and not payload.get("_json_mode_only")):
        # Only pass wire properties. A local semantic validator may be a Python class.
        contract = {k: fmt[k] for k in ("name", "description", "schema", "strict") if k in fmt}
        return {"type": "json_schema", "json_schema": contract}
    return {"type": "json_object"}


def _messages(payload):
    instructions = payload.get("instructions", "")
    fmt = payload.get("text", {}).get("format", {})
    if fmt.get("schema") and (_response_format(payload) or {}).get("type") != "json_schema":
        instructions += "\nReply with only JSON matching this schema:\n" + json.dumps(fmt["schema"])
    messages = [{"role": "system", "content": instructions}] if instructions else []
    items = payload["input"]
    if isinstance(items, str):
        items = [{"role": "user", "content": items}]
    for item in items:
        kind = item.get("type")
        if kind == "function_call_output":
            messages.append({"role": "tool", "tool_call_id": item["call_id"], "content": item["output"]})
        elif kind == "function_call":
            if "provider_message" in item and payload["model"] in (REASONER, KIMI_FLASH):
                # Kimi requires the original assistant message (including opaque reasoning).
                # It owns the whole batch and must appear once, followed by one result per ID.
                original = item["provider_message"]
                if item["call_id"] == original["tool_calls"][0]["id"]:
                    messages.append(original)
                continue
            call = {"id": item["call_id"], "type": "function",
                    "function": {"name": item["name"], "arguments": item["arguments"]}}
            messages.append({"role": "assistant", "content": None, "tool_calls": [call]})
        elif kind != "reasoning":
            content = item["content"]
            if isinstance(content, list):
                parts = []
                for part in content:
                    if part["type"] in ("input_text", "output_text"):
                        parts.append({"type": "text", "text": part["text"]})
                    elif part["type"] == "input_image" and part["image_url"].startswith("data:image/"):
                        parts.append({"type": "image_url", "image_url": {"url": part["image_url"]}})
                    elif part["type"] == "input_file" and part["file_data"].startswith("data:application/pdf;base64,"):
                        parts.append({"type": "file", "file": {"filename": "sample.pdf", "file_data": part["file_data"]}})
                    else:
                        raise ValueError("Unsupported multimodal input")
                content = parts
            messages.append({"role": item["role"], "content": content})
    return messages


def _vertex_parameters(schema):
    """Vertex rejects some numeric and array bounds in nested tool declarations.
    Only slim the wire copy. normalize() still owns the complete, typed local contract.
    """
    bounds = {"title", "minimum", "maximum", "pattern", "minLength", "maxLength", "minItems", "maxItems"}
    if isinstance(schema, dict):
        return {k: _vertex_parameters(v) for k, v in schema.items() if k not in bounds}
    if isinstance(schema, list):
        return [_vertex_parameters(v) for v in schema]
    return schema


def chat_request(payload):
    model = payload["model"]
    messages = _messages(payload)
    body = {"model": model, "messages": messages, "stream": False,
            "max_tokens": payload.get("max_output_tokens", 4096)}
    if model == REASONER:
        # Thinking is mandatory for K3.1. The completion budget includes reasoning tokens.
        effort = payload.get("reasoning", {}).get("effort", "high")
        body["reasoning_effort"] = {"minimal": "low", "low": "low", "max": "max"}.get(effort, "high")
        body["max_completion_tokens"] = body.pop("max_tokens") + (2048 if effort == "low" else 8192)
    elif model in (PLANNER, planning_model()):
        body.update(planning_options(model))
        if payload.get("_example_author"):
            if model != PLANNER:
                raise ModelConfigurationError("Wrong model for independent verification")
            body["reasoning"] = {"effort": "low"}
    elif model == VISION or (payload.get("_analysis") and model in (FAST_OCR, NEMOTRON)):
        body["reasoning"] = {"enabled": False}
        if any(p.get("type") == "file" for m in messages if isinstance(m["content"], list) for p in m["content"]):
            body["plugins"] = [{"id": "file-parser", "pdf": {"engine": "pdf-text"}}]
    else:
        raise ValueError("Unsupported chat model")
    choice = payload.get("tool_choice", "auto")
    if payload.get("tools") and choice != "none":
        # The current endpoints support tool parameters, not strict tool enforcement.
        # Keep the full contract server-side and validate before dispatch.
        body["tools"] = [{"type": "function", "function": {
            k: fn[k] for k in ("name", "description", "parameters") if k in fn
        }} for fn in payload["tools"]]
        if model == PLANNER and payload.get("_example_author"):
            fn = body["tools"][0]["function"]
            fn["parameters"] = _vertex_parameters(fn["parameters"])
        if model != REASONER and choice == "required" and len(body["tools"]) == 1:
            name = body["tools"][0]["function"]["name"]
            body["tool_choice"] = {"type": "function", "function": {"name": name}}
        else:
            body["tool_choice"] = choice
        if model == VISION or (model == REASONER and payload.get("parallel_tool_calls") is False):
            body["parallel_tool_calls"] = False
    if response_format := _response_format(payload):
        body["response_format"] = response_format
    return protected_request(body)


def normalize(data, payload):
    # Preserve the Factory envelope so its typed parsers and policy checks still run.
    choices = data.get("choices") if isinstance(data, dict) else None
    if not isinstance(choices, list) or len(choices) != 1 or not isinstance(choices[0], dict):
        raise InvalidModelOutput("expected_one_choice")
    choice = choices[0]
    message = choice.get("message")
    if choice.get("finish_reason") == "content_filter" or (isinstance(message, dict) and message.get("refusal")):
        raise ValueError("Model declined the request")
    if choice.get("finish_reason") not in ("stop", "tool_calls"):
        raise InvalidModelOutput("incomplete_generation")
    if not isinstance(message, dict) or message.get("role", "assistant") != "assistant":
        raise InvalidModelOutput("expected_assistant_message")
    calls = message.get("tool_calls")
    if calls is None:
        calls = []
    required = payload.get("tool_choice") == "required" or choice["finish_reason"] == "tool_calls"
    # Only an explicitly opted-in read loop may receive a batch. All other endpoints
    # retain their single-action contracts, even if the provider ignores the wire flag.
    batchable = payload.get("_batchable_reads", ()) if payload["model"] == REASONER else ()
    limit = payload.get("_remaining_calls", 1) if batchable else 1
    if not isinstance(calls, list) or len(calls) > limit or (required and not calls):
        raise InvalidModelOutput("invalid_tool_count")
    allowed = {t["name"]: t for t in payload.get("tools", [])}
    output = []
    call_ids = set()
    for item in calls:
        if (not isinstance(item, dict) or item.get("type", "function") != "function"
                or not isinstance(item.get("id"), str) or not item["id"].strip()):
            raise InvalidModelOutput("invalid_tool_call")
        if item["id"] in call_ids:
            raise InvalidModelOutput("duplicate_tool_id")
        call_ids.add(item["id"])
        fn = item.get("function")
        if (not isinstance(fn, dict) or not isinstance(fn.get("name"), str)
                or fn["name"] not in allowed or payload.get("tool_choice") == "none"):
            raise InvalidModelOutput("unknown_tool")
        if len(calls) > 1 and fn["name"] not in batchable:
            raise InvalidModelOutput("mixed_tool_batch")
        arguments, args = protected_json(fn.get("arguments"), allowed[fn["name"]], tool=True)
        for field in ("reply", "brief"):
            check_visible_reply(args.get(field), payload.get("_context_keys"))
        output.append({"type": "function_call", "call_id": item["id"], "name": fn["name"],
                       "arguments": arguments})
    if output and payload["model"] in (REASONER, KIMI_FLASH):
        # Kimi needs its original batch for the next turn. Only carry validated,
        # protected arguments forward, retaining opaque reasoning and call IDs.
        replay = {**message, "tool_calls": [
            {**item, "function": {**item["function"], "arguments": call["arguments"]}}
            for item, call in zip(calls, output, strict=True)
        ]}
        if isinstance(message.get("content"), str):
            replay["content"] = semantic(message["content"])
        for call in output:
            call["provider_message"] = replay
    if not output:
        content = message.get("content")
        if not isinstance(content, str) or not content.strip():
            raise InvalidModelOutput("missing_text")
        check_visible_reply(content, payload.get("_context_keys"))
        fmt = payload.get("text", {}).get("format", {})
        if fmt.get("type") in ("json_object", "json_schema") or "schema" in fmt:
            content, _ = protected_json(content, fmt)
        else:
            content = semantic(content)
        output.append({"type": "message", "role": "assistant",
                       "content": [{"type": "output_text", "text": content}]})
    usage = data["usage"] if isinstance(data.get("usage"), dict) else {}
    # Chat gateways may omit usage or supply just the per-direction counts.
    total = usage.get("total_tokens")
    if type(total) is not int:
        total = sum(n for n in (usage.get("prompt_tokens"), usage.get("completion_tokens")) if type(n) is int)
    return {"status": "completed", "output": output, "id": data.get("id", ""),
            "model": payload["model"], "usage": {**usage, "total_tokens": total,
                "input_tokens": usage.get("prompt_tokens", 0),
                "output_tokens": usage.get("completion_tokens", 0)}}


def send(payload, timeout, path="responses"):
    if path != "responses":
        return _send_once(payload, timeout, path)
    budget = timeout.read if isinstance(timeout, httpx.Timeout) else timeout
    connect = timeout.connect if isinstance(timeout, httpx.Timeout) else 3

    def request(body, seconds):
        return _send_once(body, httpx.Timeout(seconds, connect=min(seconds, connect or seconds)), path)

    return generate(request, payload, 25 if budget is None else budget)


def _send_once(payload, timeout, path):
    model = payload["model"]
    if path == "responses":
        if payload.get("_pip_chat") and model != REASONER:
            if model != pip_model() or model not in (SOL, KIMI_FLASH):
                raise ModelConfigurationError("Inactive Pip model")
            return pip_once(payload, key_for(model), timeout, router=ROUTER, messages=_messages, normalize=normalize)
        if model == SOL:
            if verification_model() != SOL:
                raise ModelConfigurationError("Inactive verifier")
            return verify_once(payload, key_for(model), timeout)
        if model == PLANNER and verification_model() == SOL:
            raise ModelConfigurationError("Helium is disabled on this QA Recorder")
        if payload.get("_analysis"):
            if model not in (VISION, FAST_OCR, NEMOTRON, REASONER) or not isinstance(payload["input"], str):
                raise ValueError("Invalid analysis route")
        elif model not in {REASONER, VISION, PLANNER, planning_model()}:
            raise ValueError("Unsupported chat model")
        inputs = payload["input"]
        if isinstance(inputs, list) and any(
            p.get("type") in {"input_file", "input_image"} for m in inputs
            if isinstance(m.get("content"), list) for p in m["content"]
        ):
            if model in (PLANNER, planning_model()):
                raise ValueError("Factory planning accepts text only")
            model = VISION
            payload = {**payload, "model": model}
        url = KIMI if model == REASONER else ROUTER + "/chat/completions"
        body = chat_request(payload)
    elif path == "embeddings" and model == EMBEDDING:
        url, body = ROUTER + "/embeddings", protected_request(payload)
    else:
        raise ValueError("Unsupported model operation")
    provider = "scnetai" if model == REASONER else "openrouter"
    kind = "embedding" if path == "embeddings" else "generation"
    with observe("model." + kind, kind, model=model, provider=provider, payload=body,
                 attempt=current_attempt(), fallback=is_fallback()) as record:
        headers = key_for(model, analysis=True) if payload.get("_analysis") else key_for(model)
        response = httpx.post(url, headers=headers, timeout=timeout, trust_env=False, json=body)
        record["http_status"] = getattr(response, "status_code", None)
        response.raise_for_status()
        try:
            data = response.json()
        except (ValueError, RecursionError):
            raise InvalidModelOutput("invalid_envelope") from None
        if model in (PLANNER, planning_model()):
            if (not isinstance(data, dict) or data.get("model") != model or not data.get("provider")
                    or model == PLANNER and data["provider"] not in ("Google", VERTEX)):
                raise ValueError("Unexpected Factory route")
        if isinstance(data, dict):
            # Capture visible provider output before the chat-completions adapter normalizes it.
            if data.get("model") == model:
                record["served_model"] = data["model"]
            record["payload"] = {k: data[k] for k in ("object", "model", "provider", "status", "incomplete_details",
                                                     "output", "choices", "usage") if k in data}
        usage = data.get("usage") if isinstance(data, dict) else None
        if isinstance(usage, dict):
            record["usage"] = {"input": usage.get("input_tokens", usage.get("prompt_tokens")),
                               "output": usage.get("output_tokens", usage.get("completion_tokens")),
                               "total": usage.get("total_tokens")}
        if path == "responses":
            data = normalize(data, payload)
        if data.get("status") in {"incomplete", "failed"}:
            record.update(outcome="error", error_type="IncompleteGeneration")
        return data, response.headers.get("x-request-id") or data.get("id") or "", model
