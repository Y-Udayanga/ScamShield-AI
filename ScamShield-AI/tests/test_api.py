"""HTTP checks against the local handler. Providers are not contacted."""

import json
import os
import sys
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app


def tiny_png():
    import struct
    import zlib

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", 32, 32, 8, 2, 0, 0, 0)
    rows = b"".join(b"\x00" + (b"\xff" * 96) for _ in range(32))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


class ApiTests(unittest.TestCase):
    def setUp(self):
        app.reset_ai_session()
        self.server = app.QuietServer(("127.0.0.1", 0), app.Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = "http://127.0.0.1:%s" % self.server.server_address[1]

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()

    def request(self, method, path, body=None, headers=None):
        data = None if body is None else json.dumps(body).encode()
        request = urllib.request.Request(self.base + path, data=data, headers=headers or {}, method=method)
        try:
            with urllib.request.urlopen(request, timeout=5) as response:
                raw = response.read()
                return response.status, dict(response.headers), raw
        except urllib.error.HTTPError as exc:
            return exc.code, dict(exc.headers), exc.read()

    def test_health_hides_secrets(self):
        status, headers, raw = self.request("GET", "/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(raw), {"ok": True, "service": "scamshield", "demo_mode": True})
        joined = " ".join(headers).lower()
        self.assertNotIn("access-control-allow-origin", joined)
        self.assertIn("Content-Security-Policy", headers)

    def test_text_scan_is_rules_only(self):
        with patch.dict(os.environ, {}, clear=True):
            status, _, raw = self.request(
                "POST",
                "/api/analyze/text",
                {"consent": True, "channel": "sms", "text": "Get your instant loan activated. Pay online today only."},
                {"Content-Type": "application/json"},
            )
        report = json.loads(raw)
        self.assertEqual(status, 200)
        self.assertEqual(report["analysis_provider"], "rules")
        self.assertEqual(report["analysis_status"], "rules_only")
        self.assertEqual(report["risk_level"], "HIGH")
        self.assertFalse(any(url.lower().startswith("http") for url in report["detected_urls"]))

    def test_consent_is_required(self):
        status, _, _ = self.request(
            "POST",
            "/api/analyze/text",
            {"consent": False, "text": "hello"},
            {"Content-Type": "application/json"},
        )
        self.assertEqual(status, 400)

    def test_invalid_content_type_and_image(self):
        status, _, _ = self.request(
            "POST",
            "/api/analyze/text",
            {"consent": True, "text": "hello"},
            {"Content-Type": "text/plain"},
        )
        self.assertEqual(status, 415)
        import base64

        status, _, _ = self.request(
            "POST",
            "/api/analyze/image",
            {"consent": True, "channel": "sms", "image": "data:image/gif;base64," + base64.b64encode(b"GIF89a").decode()},
            {"Content-Type": "application/json"},
        )
        self.assertEqual(status, 400)

    def test_screenshot_without_a_vision_model_does_not_invent_text(self):
        import base64

        image = "data:image/png;base64," + base64.b64encode(tiny_png()).decode()
        with patch.dict(os.environ, {"ENABLE_BEDROCK": "0"}, clear=True):
            status, _, raw = self.request(
                "POST",
                "/api/analyze/image",
                {"consent": True, "channel": "whatsapp", "image": image},
                {"Content-Type": "application/json"},
            )
        report = json.loads(raw)
        self.assertEqual(status, 200)
        self.assertEqual(report["analysis_status"], "image_unavailable")
        self.assertEqual(report["extracted_text"], "")
        self.assertTrue(report["extraction_uncertain"])

    def test_deployed_endpoint_requires_the_demo_code(self):
        body = json.dumps({"consent": True, "text": "hello", "channel": "sms"}).encode()
        with patch.dict(os.environ, {"DEMO_PASSWORD": "long-demo-code"}, clear=True):
            missing = app.lambda_handler({"rawPath": "/api/analyze/text", "body": body.decode(), "requestContext": {"http": {"method": "POST", "sourceIp": "203.0.113.5"}}, "headers": {"content-type": "application/json"}}, None)
            wrong = app.lambda_handler({"rawPath": "/api/analyze/text", "body": body.decode(), "requestContext": {"http": {"method": "POST", "sourceIp": "203.0.113.6"}}, "headers": {"content-type": "application/json", "x-demo-password": "short"}}, None)
            right = app.lambda_handler({"rawPath": "/api/analyze/text", "body": body.decode(), "requestContext": {"http": {"method": "POST", "sourceIp": "203.0.113.7"}}, "headers": {"content-type": "application/json", "x-demo-password": "long-demo-code"}}, None)
        self.assertEqual(missing["statusCode"], 401)
        self.assertEqual(wrong["statusCode"], 401)
        self.assertEqual(right["statusCode"], 200)
        self.assertNotIn("long-demo-code", missing["body"])
        self.assertNotIn("long-demo-code", wrong["body"])

    def test_ai_failure_falls_back_to_rules(self):
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1"}, clear=True), patch("app.claude", side_effect=RuntimeError("down")), patch("app.bedrock", side_effect=RuntimeError("down")):
            status, _, raw = self.request(
                "POST",
                "/api/analyze/text",
                {"consent": True, "text": "Get your instant loan activated. Pay online today only."},
                {"Content-Type": "application/json"},
            )
        report = json.loads(raw)
        self.assertEqual(status, 200)
        self.assertEqual(report["analysis_provider"], "rules")
        self.assertEqual(report["analysis_status"], "rules_only")
        self.assertEqual(report["risk_level"], "HIGH")


if __name__ == "__main__":
    unittest.main()
