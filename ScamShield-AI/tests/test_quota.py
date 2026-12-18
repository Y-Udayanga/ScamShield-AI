"""Public mode, demo mode, and DynamoDB quota decisions. No AWS calls."""

import json
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app
import quota


class Cancelled(Exception):
    def __init__(self, code):
        self.response = {"Error": {"Code": code}}


class FakeDynamo:
    def __init__(self, fail=""):
        self.fail = fail
        self.calls = []

    def transact_write_items(self, TransactItems):
        self.calls.append(TransactItems)
        if self.fail == "cancel":
            raise Cancelled("TransactionCanceledException")
        if self.fail == "down":
            raise RuntimeError("ddb")

    def put_item(self, **kwargs):
        self.calls.append(kwargs)
        if self.fail == "dup":
            raise Cancelled("ConditionalCheckFailedException")


READY = {
    "DEMO_MODE": "0",
    "QUOTA_TABLE": "ScamShieldQuota",
    "QUOTA_IP_SALT": "test-salt",
    "AI_QUOTA_VERIFIED": "1",
    "ENABLE_BEDROCK": "0",
}


class QuotaTests(unittest.TestCase):
    def setUp(self):
        app.reset_ai_session()

    def test_demo_mode_stays_on_by_default(self):
        with patch.dict(os.environ, {"DEMO_PASSWORD": "long-demo-code"}, clear=True):
            self.assertTrue(quota.demo_mode())
            self.assertFalse(quota.durable_ai_ready())
            denied = app.route("POST", "/api/analyze/text", {"content-type": "application/json"}, json.dumps({"consent": True, "text": "hello"}).encode(), True)
        self.assertEqual(denied["statusCode"], 401)
        self.assertNotIn("long-demo-code", denied["body"])

    def test_public_mode_is_rules_only_until_the_quota_is_verified(self):
        body = json.dumps({"consent": True, "channel": "sms", "text": "Get your instant loan activated. Pay online today only."}).encode()
        with patch.dict(os.environ, {"DEMO_MODE": "0", "ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1"}, clear=True), patch("app.claude") as claude, patch("app.bedrock") as bedrock:
            result = app.route("POST", "/api/analyze/text", {"content-type": "application/json"}, body, True, "203.0.113.80")
        claude.assert_not_called()
        bedrock.assert_not_called()
        report = json.loads(result["body"])
        self.assertEqual(result["statusCode"], 200)
        self.assertEqual(report["analysis_provider"], "rules")
        self.assertFalse(report["ai_limited"])
        self.assertNotIn("203.0.113.80", result["body"])

    def test_verified_quota_allows_one_ai_call_and_blocks_the_next(self):
        body = json.dumps({"consent": True, "text": "See you at lunch tomorrow.", "channel": "sms"}).encode()
        headers = {"content-type": "application/json"}
        store = FakeDynamo()
        with patch.dict(os.environ, READY, clear=True), patch("quota.allow_public_request", return_value=True), patch("quota.reserve_ai", return_value="ok"), patch("app.claude", return_value=({"risk": "low", "category": "other", "signals": [], "extracted_text": "", "ocr_uncertain": False}, "claude-haiku-5-5")) as claude:
            allowed = app.route("POST", "/api/analyze/text", headers, body, True, "203.0.113.81")
        self.assertEqual(json.loads(allowed["body"])["analysis_provider"], "rules")
        claude.assert_not_called()
        with patch.dict(os.environ, {**READY, "ANTHROPIC_API_KEY": "fake"}, clear=True), patch("quota.allow_public_request", return_value=True), patch("quota.reserve_ai", return_value="ok"), patch("app.claude", return_value=({"risk": "low", "category": "other", "signals": [], "extracted_text": "", "ocr_uncertain": False}, "claude-haiku-5-5")) as claude:
            paid = app.route("POST", "/api/analyze/text", headers, body, True, "203.0.113.82")
        self.assertEqual(json.loads(paid["body"])["analysis_provider"], "anthropic")
        claude.assert_called_once()
        with patch.dict(os.environ, {**READY, "ANTHROPIC_API_KEY": "fake"}, clear=True), patch("quota.allow_public_request", return_value=True), patch("quota.reserve_ai", return_value="exhausted"), patch("app.claude") as claude:
            limited = app.route("POST", "/api/analyze/text", headers, body, True, "203.0.113.83")
        claude.assert_not_called()
        report = json.loads(limited["body"])
        self.assertEqual(report["analysis_provider"], "rules")
        self.assertTrue(report["ai_limited"])
        self.assertEqual(quota.reserve_ai("203.0.113.84", dynamo=store), "skipped")
        with patch.dict(os.environ, READY, clear=True):
            self.assertEqual(quota.reserve_ai("203.0.113.84", dynamo=FakeDynamo()), "ok")
            self.assertEqual(quota.reserve_ai("203.0.113.84", dynamo=FakeDynamo("cancel")), "exhausted")
            self.assertEqual(quota.reserve_ai("203.0.113.84", dynamo=FakeDynamo("down")), "unavailable")
            self.assertFalse(quota.allow_public_request("203.0.113.84", b"same", FakeDynamo("dup")))

    def test_health_reports_demo_mode_without_secrets(self):
        with patch.dict(os.environ, {"DEMO_MODE": "0", "ANTHROPIC_API_KEY": "fake", "DEMO_PASSWORD": "long-demo-code"}, clear=True):
            health = app.route("GET", "/api/health", {}, b"")
        body = health["body"].lower()
        self.assertEqual(json.loads(health["body"])["demo_mode"], False)
        self.assertNotIn("fake", body)
        self.assertNotIn("long-demo-code", body)
        self.assertNotIn("password", body)


if __name__ == "__main__":
    unittest.main()
