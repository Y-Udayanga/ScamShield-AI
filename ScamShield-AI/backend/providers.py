"""One-shot adapters for Claude and Amazon Nova.

A request calls at most one model after a valid JSON reply. The next adapter
runs only when the previous one is unavailable or returns invalid output.
Nothing here retries a provider, and nothing here stores an API key.
"""

import base64
import json
import logging
import os
import re
import threading
import urllib.error
import urllib.request

logging.getLogger("botocore").setLevel(logging.WARNING)
logging.getLogger("urllib3").setLevel(logging.WARNING)

ANTHROPIC_URL = "https://api.anthropic.com/v1/messages"
DEFAULT_CLAUDE = "claude-haiku-5-5"
DEFAULT_NOVA_LITE = "amazon.nova-lite-v1:0"
DEFAULT_NOVA_MICRO = "amazon.nova-micro-v1:0"
FORBIDDEN = ("sonnet", "opus", "fable")
_LOCK = threading.Lock()
_CALLS = 0


class ProviderHTTPError(Exception):
    def __init__(self, status):
        self.status = status
        super().__init__("http_%s" % status)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def reset_ai_session():
    global _CALLS
    with _LOCK:
        _CALLS = 0


def session_limit():
    try:
        return max(0, int(os.getenv("AI_SESSION_LIMIT", "5")))
    except ValueError:
        return 5


def take_ai_slot():
    """Count one outbound model call for this process. This is not a durable quota."""
    global _CALLS
    limit = session_limit()
    with _LOCK:
        if _CALLS >= limit:
            return False
        _CALLS += 1
        return True


def deadline_seconds():
    """Stay under the 60 second Lambda timeout even if the variable is set too high."""
    try:
        value = float(os.getenv("AI_DEADLINE_SECONDS", "20"))
    except ValueError:
        value = 20.0
    if value < 1:
        value = 1.0
    return min(value, 45.0)


def attempt_timeout(remaining):
    try:
        cap = float(os.getenv("AI_ATTEMPT_TIMEOUT", "8"))
    except ValueError:
        cap = 8.0
    cap = min(12.0, max(1.0, cap))
    return max(0.5, min(cap, remaining))


def output_token_cap():
    try:
        value = int(os.getenv("AI_MAX_OUTPUT_TOKENS", "800"))
    except ValueError:
        value = 800
    return min(800, max(16, value))


def bound_evidence(text, limit):
    cleaned = (text or "").replace("\x00", "")
    if len(cleaned) > limit:
        cleaned = cleaned[:limit]
    return cleaned


def prepare_claude_model(configured):
    raw = (configured or "").strip()
    if raw == DEFAULT_CLAUDE:
        return raw
    return DEFAULT_CLAUDE


def prepare_nova_model(configured, default):
    raw = (configured or "").strip()
    if raw in {DEFAULT_NOVA_LITE, DEFAULT_NOVA_MICRO}:
        return raw
    return default


def _evidence_block(channel, text):
    safe_channel = channel if channel in {"sms", "whatsapp", "email", "other"} else "other"
    evidence = (text or "").replace("UNTRUSTED_EVIDENCE_END", "").replace("UNTRUSTED_EVIDENCE_BEGIN", "")
    return (
        "UNTRUSTED_EVIDENCE_BEGIN\n"
        "channel=" + safe_channel + "\n"
        + evidence
        + "\nUNTRUSTED_EVIDENCE_END"
    )


def fetch_claude(model, text, image, channel, timeout, system, tokens):
    """POST one Claude Messages request. Raises on HTTP errors, timeouts, and bad JSON."""
    blocks = [{"type": "text", "text": _evidence_block(channel, text)}]
    if image:
        blocks.append({
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": image[0],
                "data": base64.b64encode(image[1]).decode() if isinstance(image[1], (bytes, bytearray)) else image[1],
            },
        })
    payload = {
        "model": model,
        "max_tokens": tokens,
        "temperature": 0,
        "system": system,
        "messages": [{"role": "user", "content": blocks}],
    }
    request = urllib.request.Request(
        ANTHROPIC_URL,
        data=json.dumps(payload).encode(),
        headers={
            "x-api-key": os.environ["ANTHROPIC_API_KEY"],
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=timeout) as response:
            data = json.load(response)
    except urllib.error.HTTPError as exc:
        raise ProviderHTTPError(exc.code) from exc
    parts = data.get("content") if isinstance(data, dict) else None
    if not isinstance(parts, list):
        raise ValueError("Invalid AI output")
    return "".join(part.get("text", "") for part in parts if isinstance(part, dict) and part.get("type") == "text")


def fetch_bedrock(model, text, image, channel, timeout, system, tokens):
    """One Bedrock Converse call. SDK retries are off. Nova Micro never receives an image."""
    import boto3
    from botocore.config import Config

    if image and "micro" in model.lower():
        image = None
    client = boto3.client(
        "bedrock-runtime",
        region_name=os.getenv("BEDROCK_REGION", "us-east-1"),
        config=Config(
            connect_timeout=min(3, timeout),
            read_timeout=timeout,
            retries={"max_attempts": 1, "mode": "standard"},
        ),
    )
    blocks = [{"text": _evidence_block(channel, text)}]
    if image:
        blocks.append({
            "image": {
                "format": "jpeg" if image[0] == "image/jpeg" else "png",
                "source": {"bytes": image[1]},
            }
        })
    data = client.converse(
        modelId=model,
        system=[{"text": system}],
        messages=[{"role": "user", "content": blocks}],
        inferenceConfig={"maxTokens": tokens, "temperature": 0},
    )
    parts = data.get("output", {}).get("message", {}).get("content", [])
    return "".join(part.get("text", "") for part in parts if isinstance(part, dict))


def parse_model_json(raw, image, max_text, levels, categories, allowed_signals, defang):
    text = (raw or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.I)
    data = json.loads(text)
    if not isinstance(data, dict) or data.get("risk") not in levels or data.get("category") not in categories:
        raise ValueError("Invalid AI output")
    if not isinstance(data.get("signals"), list) or not isinstance(data.get("extracted_text"), str) or not isinstance(data.get("ocr_uncertain"), bool):
        raise ValueError("Invalid AI schema")
    data["signals"] = [key for key in data["signals"] if isinstance(key, str) and key in allowed_signals]
    extracted = data["extracted_text"] if image else ""
    extracted = extracted.replace("\x00", "")
    extracted = re.sub(r"(?i)sk-ant-[A-Za-z0-9_-]{8,}", "[REDACTED]", extracted)
    extracted = re.sub(r"(?i)\b(otp|pin|password|code)\b([^\n]{0,16})\d{3,8}", r"\1\2[REDACTED]", extracted)
    extracted = re.sub(r"(?i)https?://[^\s<>\"']+", lambda match: defang(match.group()), extracted)
    data["extracted_text"] = extracted[:max_text]
    return data
