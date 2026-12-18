import io
import json
import os
import sys
import types
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app

VALID = {
    "risk": "medium",
    "category": "other",
    "signals": ["link"],
    "extracted_text": "OTP 123456 and https://example.invalid/a",
    "ocr_uncertain": False,
}
ENV = {
    "ANTHROPIC_API_KEY": "test-key-not-real",
    "CLAUDE_MODEL": "claude-haiku-5-5",
    "ENABLE_BEDROCK": "0",
    "AI_SESSION_LIMIT": "5",
    "AI_DEADLINE_SECONDS": "20",
    "AI_MAX_OUTPUT_TOKENS": "800",
}


class Body(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def claude_response(payload):
    raw = json.dumps({"content": [{"type": "text", "text": json.dumps(payload)}]}).encode()
    return Body(raw)


class ProviderTests(unittest.TestCase):
    def setUp(self):
        app.reset_ai_session()
        self.blocked = patch("urllib.request.build_opener", side_effect=AssertionError("live http blocked"))
        self.blocked.start()

    def tearDown(self):
        self.blocked.stop()

    def test_one_valid_claude_reply_stops_the_chain(self):
        opener = MagicMock()
        opener.open.return_value = claude_response(VALID)
        with patch.dict(os.environ, {**ENV, "ENABLE_BEDROCK": "1"}, clear=True), patch("urllib.request.build_opener", return_value=opener), patch("app.bedrock") as bedrock:
            result = app.analyze("See you at lunch tomorrow")
        self.assertEqual(opener.open.call_count, 1)
        self.assertEqual(bedrock.call_count, 0)
        self.assertEqual(result["provider"], "claude")
        self.assertEqual(result["model"], "claude-haiku-5-5")
        self.assertEqual(result["status"], "ai")
        sent = json.loads(opener.open.call_args.args[0].data.decode())
        self.assertEqual(sent["model"], "claude-haiku-5-5")
        self.assertEqual(sent["max_tokens"], 800)
        self.assertEqual(sent["temperature"], 0)
        self.assertNotIn("thinking", sent)
        self.assertNotIn("test-key-not-real", json.dumps(result))
        self.assertEqual(opener.open.call_args.args[0].full_url, "https://api.anthropic.com/v1/messages")

    def test_forbidden_model_is_not_sent(self):
        opener = MagicMock()
        opener.open.return_value = claude_response(VALID)
        with patch.dict(os.environ, {**ENV, "CLAUDE_MODEL": "claude-opus-4"}, clear=True), patch("urllib.request.build_opener", return_value=opener):
            result = app.analyze("hello")
        sent = json.loads(opener.open.call_args.args[0].data.decode())
        self.assertEqual(sent["model"], "claude-haiku-5-5")
        self.assertNotIn("opus", sent["model"])
        self.assertEqual(result["model"], "claude-haiku-5-5")

    def test_http_errors_fall_through_once(self):
        opener = MagicMock()
        opener.open.side_effect = urllib.error.HTTPError(
            "https://api.anthropic.com/v1/messages", 401, "unauthorized", hdrs=None, fp=None
        )
        with patch.dict(os.environ, ENV, clear=True), patch("urllib.request.build_opener", return_value=opener):
            result = app.analyze("hello")
        self.assertEqual(opener.open.call_count, 1)
        self.assertEqual(result["provider"], "rules")
        self.assertEqual(result["status"], "rules_only")

    def test_invalid_json_uses_rules_and_does_not_retry(self):
        opener = MagicMock()
        opener.open.return_value = Body(json.dumps({"content": [{"type": "text", "text": "nope"}]}).encode())
        with patch.dict(os.environ, ENV, clear=True), patch("urllib.request.build_opener", return_value=opener):
            result = app.analyze("hello")
        self.assertEqual(opener.open.call_count, 1)
        self.assertEqual(result["status"], "rules_only")

    def test_rules_keep_serious_signals_when_ai_says_low(self):
        low = {"risk": "low", "category": "other", "signals": [], "extracted_text": "", "ocr_uncertain": False}
        with patch.dict(os.environ, ENV, clear=True), patch("app.claude", return_value=(low, "claude-haiku-5-5")):
            result = app.analyze("Urgent verify your credit card now")
        self.assertIn("credential", result["signals"])
        self.assertIn("urgency", result["signals"])
        self.assertEqual(result["risk"], "critical")
        self.assertEqual(result["provider"], "claude")

    def test_session_limit_blocks_another_paid_call(self):
        calls = {"n": 0}

        def fake(*args, **kwargs):
            calls["n"] += 1
            return (VALID, "claude-haiku-5-5")

        with patch.dict(os.environ, {**ENV, "AI_SESSION_LIMIT": "1"}, clear=True), patch("app.claude", side_effect=fake):
            app.reset_ai_session()
            first = app.analyze("hello")
            second = app.analyze("hello again")
        self.assertEqual(calls["n"], 1)
        self.assertEqual(first["provider"], "claude")
        self.assertEqual(second["provider"], "rules")

    def test_deadline_skips_the_next_provider(self):
        ticks = {"n": 0}

        def clock():
            ticks["n"] += 1
            return 0 if ticks["n"] < 3 else 100

        with patch.dict(os.environ, {**ENV, "ENABLE_BEDROCK": "1"}, clear=True), patch("app.time.monotonic", side_effect=clock), patch("app.claude", side_effect=TimeoutError("slow")), patch("app.bedrock") as bedrock:
            result = app.analyze("hello")
        self.assertEqual(bedrock.call_count, 0)
        self.assertEqual(result["provider"], "rules")

    def test_nova_micro_never_receives_an_image(self):
        captured = {}

        class Config:
            def __init__(self, **kwargs):
                captured["config"] = kwargs

        client = MagicMock()
        client.converse.return_value = {"output": {"message": {"content": [{"text": json.dumps(VALID)}]}}}
        boto3 = types.ModuleType("boto3")
        boto3.client = MagicMock(return_value=client)
        botocore = types.ModuleType("botocore")
        config_mod = types.ModuleType("botocore.config")
        config_mod.Config = Config
        modules = {"boto3": boto3, "botocore": botocore, "botocore.config": config_mod}
        image = ("image/jpeg", b"\xff\xd8\xff")
        with self.assertRaises(RuntimeError):
            app.bedrock("hello", image, "amazon.nova-micro-v1:0", "sms", 5)
        self.assertEqual(client.converse.call_count, 0)
        with patch.dict(sys.modules, modules):
            parsed, model = app.bedrock("hello", image, "amazon.nova-lite-v1:0", "sms", 5)
        blocks = client.converse.call_args.kwargs["messages"][0]["content"]
        self.assertEqual(model, "amazon.nova-lite-v1:0")
        self.assertEqual(parsed["provider"], "nova")
        self.assertTrue(any("image" in block for block in blocks))
        self.assertEqual(captured["config"]["retries"], {"max_attempts": 1, "mode": "standard"})
        self.assertEqual(client.converse.call_args.kwargs["inferenceConfig"]["maxTokens"], 800)

    def test_transcription_is_defanged_and_redacted(self):
        parsed = app.validate_ai(json.dumps(VALID), True)
        self.assertNotIn("https://", parsed["extracted_text"])
        self.assertIn("hxxps://", parsed["extracted_text"])
        self.assertNotIn("123456", parsed["extracted_text"])
        self.assertIn("[REDACTED]", parsed["extracted_text"])
