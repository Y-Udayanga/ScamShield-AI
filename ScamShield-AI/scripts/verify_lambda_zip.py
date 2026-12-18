"""Inspect the deployment zip and call its handler with Function URL events.

This does not contact AWS. Provider calls are not made.
"""

import base64
import importlib.util
import json
import os
import struct
import sys
import tempfile
import zipfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "deployment" / "ScamShield-Lambda.zip"
LIMIT = 50 * 1024 * 1024


def tiny_png():
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", 32, 32, 8, 2, 0, 0, 0)
    rows = b"".join(b"\x00" + (b"\xff" * 96) for _ in range(32))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


def event(method, path, body=b"", headers=None, source="203.0.113.40"):
    encoded = base64.b64encode(body).decode("ascii") if body else ""
    return {
        "version": "2.0",
        "routeKey": "$default",
        "rawPath": path,
        "rawQueryString": "",
        "headers": headers or {},
        "requestContext": {
            "accountId": "123456789012",
            "apiId": "local",
            "domainName": "local",
            "http": {
                "method": method,
                "path": path,
                "protocol": "HTTP/1.1",
                "sourceIp": source,
                "userAgent": "scamshield-local-check",
            },
            "requestId": "local",
            "routeKey": "$default",
            "stage": "$default",
        },
        "body": encoded,
        "isBase64Encoded": bool(body),
    }


def payload_bytes(result):
    if result.get("isBase64Encoded"):
        return base64.b64decode(result["body"])
    return result["body"].encode("utf-8")


def load_handler(directory):
    sys.path.insert(0, str(directory))
    spec = importlib.util.spec_from_file_location("scamshield_lambda_app", directory / "app.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules["scamshield_lambda_app"] = module
    spec.loader.exec_module(module)
    return module


def main():
    if not ARCHIVE.is_file():
        raise SystemExit(f"Missing {ARCHIVE}")
    size = ARCHIVE.stat().st_size
    if size >= LIMIT:
        raise SystemExit(f"{ARCHIVE.name} is {size} bytes, over the 50 MB console limit.")
    with zipfile.ZipFile(ARCHIVE) as archive:
        names = archive.namelist()
        bad_slash = [name for name in names if "\\" in name]
        if bad_slash:
            raise SystemExit("Zip entries use backslashes: " + ", ".join(bad_slash[:5]))
        required = ["app.py", "engine.py", "providers.py", "quota.py", "dist/index.html"]
        missing = [name for name in required if name not in names]
        if missing:
            raise SystemExit("Missing zip entries: " + ", ".join(missing))
        scripts = [name for name in names if name.startswith("dist/assets/") and name.endswith(".js")]
        styles = [name for name in names if name.startswith("dist/assets/") and name.endswith(".css")]
        if not scripts or not styles:
            raise SystemExit("dist/assets is missing the JavaScript or CSS bundle.")
        forbidden = [name for name in names if any(part in {".env", "node_modules", ".git", ".venv", "venv", "__pycache__"} or part.startswith(".env") for part in name.split("/"))]
        if forbidden:
            raise SystemExit("Forbidden zip entries: " + ", ".join(forbidden))
        print(f"{ARCHIVE.name}: {size} bytes")
        for name in sorted(names):
            info = archive.getinfo(name)
            print(f"  {name} ({info.file_size} bytes)")
        with tempfile.TemporaryDirectory() as directory:
            archive.extractall(directory)
            extracted = Path(directory)
            os.environ.pop("ANTHROPIC_API_KEY", None)
            os.environ["ENABLE_BEDROCK"] = "0"
            os.environ["DEMO_PASSWORD"] = "long-demo-code"
            os.environ["STATIC_ROOT"] = str(extracted / "dist")
            app = load_handler(extracted)
            checks = []

            home = app.lambda_handler(event("GET", "/"), None)
            checks.append(("GET /", home["statusCode"] == 200 and "ScamShield" in home["body"] and home["headers"]["Content-Type"].startswith("text/html")))

            refresh = app.lambda_handler(event("GET", "/check"), None)
            checks.append(("GET /check", refresh["statusCode"] == 200 and "<div id=\"root\">" in refresh["body"]))

            script = app.lambda_handler(event("GET", "/" + scripts[0][len("dist/"):]), None)
            script_body = payload_bytes(script)
            checks.append(("GET js", script["statusCode"] == 200 and script["headers"]["Content-Type"].startswith("text/javascript") and len(script_body) > 1000))

            style = app.lambda_handler(event("GET", "/" + styles[0][len("dist/"):]), None)
            checks.append(("GET css", style["statusCode"] == 200 and style["headers"]["Content-Type"].startswith("text/css") and len(payload_bytes(style)) > 100))

            health = app.lambda_handler(event("GET", "/api/health"), None)
            health_body = json.loads(health["body"])
            checks.append(("GET /api/health", health["statusCode"] == 200 and health_body == {"ok": True, "service": "scamshield", "demo_mode": True} and "key" not in health["body"].lower() and "password" not in health["body"].lower()))

            blocked = app.lambda_handler(event("GET", "/%252e%252e/app.py"), None)
            checks.append(("traversal", blocked["statusCode"] == 404 and "ANTHROPIC" not in blocked["body"]))

            locked = app.lambda_handler(event("POST", "/api/analyze/text", b"{}", {"content-type": "application/json"}, "203.0.113.41"), None)
            checks.append(("missing code", locked["statusCode"] == 401 and "long-demo-code" not in locked["body"]))

            text = json.dumps({"consent": True, "channel": "sms", "text": "Get your instant loan activated. Pay online today only."}).encode()
            analyzed = app.lambda_handler(event("POST", "/api/analyze/text", text, {"content-type": "application/json", "x-demo-password": "long-demo-code"}, "203.0.113.42"), None)
            report = json.loads(analyzed["body"])
            checks.append(("text scan", analyzed["statusCode"] == 200 and report["risk_level"] == "HIGH" and report["analysis_provider"] == "rules"))

            image = json.dumps({
                "consent": True,
                "channel": "sms",
                "image": "data:image/png;base64," + base64.b64encode(tiny_png()).decode(),
            }).encode()
            picture = app.lambda_handler(event("POST", "/api/analyze/image", image, {"content-type": "application/json", "x-demo-password": "long-demo-code"}, "203.0.113.43"), None)
            picture_report = json.loads(picture["body"])
            checks.append(("screenshot", picture["statusCode"] == 200 and picture_report["analysis_status"] == "image_unavailable" and picture_report["extracted_text"] == ""))

            bad = app.lambda_handler(event("POST", "/api/analyze/image", b"not-json", {"content-type": "text/plain", "x-demo-password": "long-demo-code"}, "203.0.113.44"), None)
            checks.append(("bad type", bad["statusCode"] == 415 and "Traceback" not in bad["body"]))

            broken = app.lambda_handler({"version": "2.0", "rawPath": "/api/analyze/text", "isBase64Encoded": True, "body": "!!!!", "requestContext": {"http": {"method": "POST", "sourceIp": "203.0.113.45"}}, "headers": {}}, None)
            checks.append(("bad base64", broken["statusCode"] == 400 and broken["body"].startswith("{")))

    failed = [name for name, ok in checks if not ok]
    for name, ok in checks:
        print(("PASS " if ok else "FAIL ") + name)
    if failed:
        raise SystemExit("Handler checks failed: " + ", ".join(failed))
    print("Function URL handler checks passed.")


if __name__ == "__main__":
    main()
