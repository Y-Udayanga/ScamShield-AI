"""Representative Lambda Function URL 2.0 events. No AWS calls."""

import base64
import json
import os
import struct
import sys
import tempfile
import unittest
import zlib
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app


def tiny_png():
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", 32, 32, 8, 2, 0, 0, 0)
    rows = b"".join(b"\x00" + (b"\xff" * 96) for _ in range(32))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


def event(method, path, body=b"", headers=None, encoded=None):
    if encoded is None:
        encoded = bool(body)
    return {
        "version": "2.0",
        "rawPath": path,
        "rawQueryString": "",
        "headers": headers or {},
        "requestContext": {"http": {"method": method, "path": path, "sourceIp": "203.0.113.50"}},
        "body": base64.b64encode(body).decode("ascii") if encoded and body else (body.decode() if body and not encoded else ""),
        "isBase64Encoded": encoded,
    }


class FunctionUrlTests(unittest.TestCase):
    def setUp(self):
        app.reset_ai_session()

    def test_binary_asset_is_base64_and_traversal_is_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_text("<!doctype html><div id=\"root\"></div>", encoding="utf-8")
            (root / "assets").mkdir()
            (root / "assets" / "mark.png").write_bytes(tiny_png())
            with patch("app.STATIC_ROOT", root):
                page = app.lambda_handler(event("GET", "/recover"), None)
                image = app.lambda_handler(event("GET", "/assets/mark.png"), None)
                escaped = app.lambda_handler(event("GET", "/assets/%2e%2e/index.html"), None)
        self.assertEqual(page["statusCode"], 200)
        self.assertIn('id="root"', page["body"])
        self.assertFalse(page["isBase64Encoded"])
        self.assertEqual(image["statusCode"], 200)
        self.assertTrue(image["isBase64Encoded"])
        self.assertEqual(image["headers"]["Content-Type"], "image/png")
        self.assertEqual(base64.b64decode(image["body"])[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(escaped["statusCode"], 404)

    def test_base64_json_and_demo_password(self):
        body = json.dumps({"consent": True, "channel": "email", "text": "See you at lunch tomorrow."}).encode()
        with patch.dict(os.environ, {"DEMO_PASSWORD": "long-demo-code", "ENABLE_BEDROCK": "0"}, clear=True):
            missing = app.lambda_handler(event("POST", "/api/analyze/text", body, {"content-type": "application/json"}), None)
            wrong = app.lambda_handler(event("POST", "/api/analyze/text", body, {"content-type": "application/json", "x-demo-password": "nope"}), None)
            accepted = app.lambda_handler(event("POST", "/api/analyze/text", body, {"content-type": "application/json", "x-demo-password": "long-demo-code"}), None)
            broken = app.lambda_handler({"version": "2.0", "rawPath": "/api/scan", "isBase64Encoded": True, "body": "!!!!", "headers": {}, "requestContext": {"http": {"method": "POST", "sourceIp": "203.0.113.51"}}}, None)
        self.assertEqual(missing["statusCode"], 401)
        self.assertEqual(wrong["statusCode"], 401)
        self.assertNotIn("long-demo-code", missing["body"])
        report = json.loads(accepted["body"])
        self.assertEqual(accepted["statusCode"], 200)
        self.assertEqual(report["risk_level"], "LOW")
        self.assertEqual(report["analysis_provider"], "rules")
        self.assertEqual(broken["statusCode"], 400)
        self.assertNotIn("Traceback", broken["body"])


if __name__ == "__main__":
    unittest.main()
