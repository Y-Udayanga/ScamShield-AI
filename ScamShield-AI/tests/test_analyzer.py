import base64
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app
from app import analyze, image_dimensions, lambda_handler, parse_scan, route, rules, validate_ai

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

    def test_image_shape_and_one_vision_call(self):
        import struct
        import zlib

        def chunk(tag, data):
            return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

        def png(width, height):
            ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
            rows = b"".join(b"\x00" + (b"\xff" * (width * 3)) for _ in range(height))
            return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")

        good = png(32, 32)
        self.assertEqual(image_dimensions("image/png", good), (32, 32))
        with self.assertRaises(ValueError):
            image_dimensions("image/png", png(1, 1))
        with self.assertRaises(ValueError):
            image_dimensions("image/jpeg", b"\xff\xd8\xff\xd9")
        encoded = base64.b64encode(good).decode()
        parsed = parse_scan({"consent": True, "image": f"data:image/png;base64,{encoded}", "channel": "whatsapp"})
        self.assertEqual(parsed[1][0], "image/png")
        seen = {"risk": "high", "category": "bank", "signals": ["credential"], "extracted_text": "Verify your card", "ocr_uncertain": True}
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1", "BEDROCK_MODEL_ID": "amazon.nova-micro-v1:0"}, clear=True), patch("app.claude", return_value=(seen, "claude-haiku-5-5")), patch("app.bedrock") as bedrock:
            result = analyze("", parsed[1], "sms")
        self.assertEqual(bedrock.call_count, 0)
        self.assertEqual(result["provider"], "claude")
        self.assertEqual(result["attempts"], 1)
        self.assertTrue(result["ocr_uncertain"])
        self.assertEqual(result["extracted_text"], "Verify your card")
        empty = dict(seen, extracted_text="")
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1"}, clear=True), patch("app.claude", return_value=(empty, "claude-haiku-5-5")), patch("app.bedrock") as bedrock:
            missed = analyze("", parsed[1], "sms")
        self.assertEqual(bedrock.call_count, 0)
        self.assertEqual(missed["status"], "image_unavailable")
        self.assertEqual(missed["extracted_text"], "")
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1", "BEDROCK_MODEL_ID": "amazon.nova-micro-v1:0"}, clear=True), patch("app.claude", side_effect=RuntimeError), patch("app.bedrock", return_value=(seen, "amazon.nova-lite-v1:0")) as bedrock:
            fallback = analyze("", parsed[1], "whatsapp")
        self.assertEqual(bedrock.call_count, 1)
        self.assertIsNotNone(bedrock.call_args.args[1])
        self.assertIn("lite", bedrock.call_args.args[2])
        self.assertEqual(fallback["provider"], "nova")
        self.assertEqual(fallback["attempts"], 2)
        payload = json.dumps({"consent": True, "image": f"data:image/png;base64,{encoded}", "channel": "sms"}).encode()
        with patch.dict(os.environ, {}, clear=True), patch("builtins.print") as printed:
            self.assertEqual(route("POST", "/api/scan", {}, payload, False)["statusCode"], 200)
        blob = " ".join(str(call) for call in printed.call_args_list)
        self.assertNotIn(encoded[:40], blob)
        self.assertNotIn("iVBORw0KGgo", blob)

    def test_health(self):
        health = route("GET", "/api/health", {}, b"")
        self.assertEqual(health["statusCode"], 200)
        body = health["body"].lower()
        self.assertNotIn("key", body)
        self.assertNotIn("password", body)
        self.assertNotIn("anthropic", body)
        self.assertNotIn("access-control-allow-origin", {name.lower() for name in health["headers"]})
        self.assertEqual(route("POST", "/api/scan", {"content-type": "text/html"}, json.dumps({"consent": True, "text": "hello"}).encode(), False)["statusCode"], 415)
        self.assertEqual(route("OPTIONS", "/api/analyze/text", {"origin": "https://evil.example"}, b"")["statusCode"], 404)
        self.assertNotIn("access-control-allow-origin", {name.lower() for name in route("OPTIONS", "/api/analyze/text", {"origin": "https://evil.example"}, b"")["headers"]})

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
                encoded = route("GET", "/%252e%252e/secret.txt", {}, b"")
                self.assertEqual(encoded["statusCode"], 404)
                self.assertNotIn("hidden-secret", encoded["body"])
                secret = route("GET", "/secret.txt", {}, b"")
                self.assertEqual(secret["statusCode"], 404)
                self.assertNotIn("hidden-secret", secret["body"])


if __name__ == "__main__":
    unittest.main()
