import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app
from app import analyze, lambda_handler, parse_scan, route, rules, validate_ai

SAMPLES = Path(__file__).resolve().parents[1] / "sample-data" / "messages.json"


class Tests(unittest.TestCase):
    def setUp(self):
        app.reset_ai_session()

    def test_examples(self):
        samples = [
            ("Get your LKR 200,000 loan activated in 5 minutes: https://example.invalid/loan", "high"),
            ("Send an SMS with the text SalliFast STOP to [REDACTED]", "inconclusive"),
            ("SriLankaPost: We were unable to deliver your order due to unpaid customs duties. Pay online to release your shipment: https://u.to/example", "high"),
            ("Hsbc.lk - Urgent: Immediate verification is required for your credit cards. Verify now to avoid suspension: https://clk.li/example", "critical"),
            ("SLKPOST: unpaid customs duties. Pay online: https://clk.li/example", "high"),
            ("See you at lunch tomorrow", "low"),
        ]
        for text, expected in samples:
            with self.subTest(text=text):
                self.assertEqual(rules(text)["risk"], expected)

    def test_sample_file(self):
        for item in json.loads(SAMPLES.read_text(encoding="utf-8")):
            with self.subTest(text=item["text"]):
                self.assertEqual(rules(item["text"])["risk"], item["expected"])

    def test_links_inert(self):
        result = rules("https://clk.li/a")
        self.assertEqual(result["urls"], ["hxxps://clk[.]li/a"])
        self.assertFalse(any(url.lower().startswith("http") for url in result["urls"]))

    def test_invalid_input(self):
        for data in (
            {"text": "hello"},
            {"consent": True, "text": "x" * 4001},
            {"consent": True, "image": "data:image/jpeg;base64,YQ=="},
            {"consent": True},
            {"consent": True, "text": "hello", "channel": "sms\r\nX"},
        ):
            with self.assertRaises(ValueError):
                parse_scan(data)

    def test_private_demo(self):
        with patch.dict(os.environ, {"DEMO_PASSWORD": "long-demo-code"}, clear=True):
            self.assertEqual(route("POST", "/api/scan", {}, b"{}", True)["statusCode"], 401)
            self.assertEqual(route("POST", "/api/scan", {"x-demo-password": "long-demo-code"}, b"{}", True)["statusCode"], 400)

    def test_no_password_cloud(self):
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(route("POST", "/api/scan", {}, b"{}", True)["statusCode"], 503)

    def test_local_rules(self):
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(analyze("hello")["status"], "rules_only")

    def test_image_unavailable(self):
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(analyze("", ("image/jpeg", b"abc"))["status"], "image_unavailable")

    def test_invalid_ai(self):
        with self.assertRaises(ValueError):
            validate_ai('{"risk":"safe"}', False)

    def test_fallback(self):
        data = {"risk": "low", "category": "other", "signals": [], "extracted_text": "", "ocr_uncertain": False}
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1"}, clear=True), patch("app.claude", side_effect=RuntimeError), patch("app.bedrock", side_effect=[RuntimeError(), (data, "nova-micro")]) as bedrock:
            result = analyze("Urgent verify your credit card now")
            self.assertEqual(result["model"], "nova-micro")
            self.assertEqual(result["risk"], "critical")
            self.assertEqual(bedrock.call_count, 2)

    def test_no_micro_for_image(self):
        with patch.dict(os.environ, {"ENABLE_BEDROCK": "1"}, clear=True), patch("app.bedrock", side_effect=RuntimeError) as bedrock:
            self.assertEqual(analyze("", ("image/jpeg", b"abc"))["status"], "image_unavailable")
            self.assertEqual(bedrock.call_count, 1)

    def test_logs_exclude_message(self):
        payload = json.dumps({"consent": True, "text": "SECRET-PHRASE-OTP-9999", "channel": "sms"}).encode()
        with patch.dict(os.environ, {}, clear=True), patch("builtins.print") as printed:
            self.assertEqual(route("POST", "/api/scan", {}, payload, False)["statusCode"], 200)
        blob = " ".join(str(call) for call in printed.call_args_list)
        self.assertNotIn("SECRET-PHRASE", blob)
        self.assertIn("scan_complete", blob)

    def test_health(self):
        self.assertEqual(route("GET", "/api/health", {}, b"")["statusCode"], 200)

    def test_static_and_spa(self):
        page = lambda_handler({"rawPath": "/", "requestContext": {"http": {"method": "GET"}}}, None)
        self.assertEqual(page["statusCode"], 200)
        self.assertIn("ScamShield", page["body"])
        self.assertIn("connect-src", page["headers"]["Content-Security-Policy"])
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_text("<!doctype html><title>ScamShield</title>", encoding="utf-8")
            (root / "assets").mkdir()
            (root / "assets" / "app.js").write_text("console.log('ok')", encoding="utf-8")
            (root / "secret.txt").write_text("hidden-secret", encoding="utf-8")
            with patch("app.STATIC_ROOT", root):
                self.assertIn("ScamShield", route("GET", "/check", {}, b"")["body"])
                script = route("GET", "/assets/app.js", {}, b"")
                self.assertEqual(script["statusCode"], 200)
                self.assertIn("javascript", script["headers"]["Content-Type"])
                self.assertEqual(route("GET", "/assets/missing.js", {}, b"")["statusCode"], 404)
                blocked = route("GET", "/../backend/app.py", {}, b"")
                self.assertEqual(blocked["statusCode"], 404)
                self.assertNotIn("hidden-secret", blocked["body"])
                secret = route("GET", "/secret.txt", {}, b"")
                self.assertEqual(secret["statusCode"], 404)
                self.assertNotIn("hidden-secret", secret["body"])


if __name__ == "__main__":
    unittest.main()
