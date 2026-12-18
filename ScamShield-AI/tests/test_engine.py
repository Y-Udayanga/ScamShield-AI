import base64
import json
import os
import struct
import sys
import unittest
import zlib
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import app
from app import route
from engine import REPORT_KEYS, build_report

LOAN = "Get your LKR 200,000 loan activated in 5 minutes: hxxps://z4ke[.]com/pcjyGKy"
UNSUB = "Send an SMS with the text 'SalliFast STOP' to [REDACTED NUMBER]"
POST_PAY = "SriLankaPost: We were unable to deliver your order due to unpaid customs duties. Pay online to release your shipment: hxxps://u[.]to/gyfhIg"
BANK = "Hsbc.lk - Urgent: Immediate verification is required for your credit cards. Verify now to avoid suspension: hxxps://clk[.]li/hsbclk"
POST_BRAND = "SLKPOST: We were unable to deliver your order due to unpaid customs duties. Pay online to release your shipment: hxxps://clk[.]li/lkpost"
LEGIT_STOP = "Reply STOP to unsubscribe from our weekly newsletter."
LUNCH = "See you at lunch tomorrow"


def sample_png(width=32, height=32):
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    rows = b"".join(b"\x00" + (b"\xff\xff\xff" * width) for _ in range(height))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


def post(path, text=None, image=None, cloud=False, headers=None):
    body = {"consent": True}
    if text is not None:
        body["text"] = text
    if image is not None:
        body["image"] = image
    result = route("POST", path, headers or {}, json.dumps(body).encode(), cloud)
    payload = json.loads(result["body"])
    return result["statusCode"], payload


class EngineTests(unittest.TestCase):
    def setUp(self):
        app.reset_ai_session()

    def assert_defanged(self, report):
        for url in report["detected_urls"]:
            self.assertTrue(url.startswith("hxxp"))
            self.assertNotIn("https://", url.lower())
            self.assertNotIn("http://", url.lower())
            self.assertNotRegex(url, r"(?i)(?<![a-z])https?://")

    def test_owner_samples_without_network(self):
        with patch("socket.getaddrinfo", side_effect=AssertionError("dns")), patch("urllib.request.urlopen", side_effect=AssertionError("fetch")):
            loan = build_report(LOAN)
            unsub = build_report(UNSUB)
            postal = build_report(POST_PAY)
            bank = build_report(BANK)
            slk = build_report(POST_BRAND)
        self.assertEqual(loan["risk_level"], "HIGH")
        self.assertEqual(loan["scam_category"], "fake_loan")
        self.assertEqual(loan["detected_amounts"], ["LKR 200,000"])
        self.assertEqual(loan["detected_urls"], ["hxxps://z4ke[.]com/pcjyGKy"])
        self.assertIn("fake_loan", loan["warning_signs"])
        self.assertIn("ඉහළ අවදානමක්", loan["summary_si"])
        self.assert_defanged(loan)

        self.assertEqual(unsub["risk_level"], "INCONCLUSIVE")
        self.assertEqual(unsub["scam_category"], "suspicious_unsubscribe")
        self.assertIn("suspicious_unsubscribe", unsub["warning_signs"])
        self.assertNotIn("fake_loan", unsub["warning_signs"])
        self.assertIn("not automatically a scam", unsub["summary_en"])
        self.assertEqual(unsub["detected_urls"], [])

        self.assertEqual(postal["risk_level"], "HIGH")
        self.assertEqual(postal["scam_category"], "postal_impersonation")
        self.assertEqual(postal["claimed_organization"], "Sri Lanka Post")
        self.assertIn("unpaid_customs", postal["warning_signs"])
        self.assertIn("shortened_url", postal["warning_signs"])
        self.assertIn("brand_domain_mismatch", postal["warning_signs"])
        self.assertIn("urgent_payment", postal["warning_signs"])
        self.assertEqual(postal["detected_urls"], ["hxxps://u[.]to/gyfhIg"])
        self.assertIn("customs", postal["summary_en"].lower())

        self.assertEqual(bank["risk_level"], "CRITICAL")
        self.assertGreaterEqual(bank["risk_score"], 90)
        self.assertEqual(bank["scam_category"], "fake_bank_verification")
        self.assertEqual(bank["claimed_organization"], "HSBC")
        self.assertIn("brand_domain_mismatch", bank["warning_signs"])
        self.assertIn("shortened_url", bank["warning_signs"])
        self.assertEqual(bank["detected_urls"], ["hxxps://clk[.]li/hsbclk"])
        self.assertIn("මෙම සබැඳිය ඔබන්න එපා.", bank["recommended_actions_si"])

        self.assertEqual(slk["risk_level"], "HIGH")
        self.assertEqual(slk["scam_category"], "postal_impersonation")
        self.assertEqual(slk["claimed_organization"], "Sri Lanka Post")
        self.assertIn("shortened_url", slk["warning_signs"])
        self.assertIn("brand_domain_mismatch", slk["warning_signs"])
        self.assertEqual(slk["detected_urls"], ["hxxps://clk[.]li/lkpost"])

    def test_other_scam_types_and_plain_messages(self):
        cases = {
            "fake_lottery": "You won the lottery. Claim your prize: hxxps://bit[.]ly/prize",
            "fake_government_benefit": "Samurdhi allowance approved. Pay the processing fee: hxxps://bit[.]ly/aid",
            "fake_job": "Job offer: pay online today only to reserve your interview.",
            "fake_investment": "Guaranteed return. Transfer money today only.",
            "otp_password_theft": "Share your OTP immediately to avoid suspension.",
            "whatsapp_impersonation": "I lost my phone. This is my new WhatsApp. Please transfer money.",
            "shortened_url": "Details are here: hxxps://bit[.]ly/abc",
            "brand_domain_mismatch": "Dialog bill is ready: hxxps://example[.]invalid/bill",
        }
        expected_level = {
            "fake_lottery": "HIGH",
            "fake_government_benefit": "HIGH",
            "fake_job": "HIGH",
            "fake_investment": "HIGH",
            "otp_password_theft": "CRITICAL",
            "whatsapp_impersonation": "HIGH",
            "shortened_url": "MEDIUM",
            "brand_domain_mismatch": "MEDIUM",
        }
        for category, text in cases.items():
            with self.subTest(category=category):
                report = build_report(text)
                self.assertEqual(report["scam_category"], category)
                self.assertEqual(report["risk_level"], expected_level[category])
                self.assertIn(category, report["warning_signs"])
                self.assert_defanged(report)
        stop = build_report(LEGIT_STOP)
        self.assertEqual(stop["risk_level"], "INCONCLUSIVE")
        self.assertEqual(stop["scam_category"], "suspicious_unsubscribe")
        self.assertNotEqual(stop["risk_level"], "HIGH")
        lunch = build_report(LUNCH)
        self.assertEqual(lunch["risk_level"], "LOW")
        self.assertEqual(lunch["risk_score"], 0)
        self.assertIn("does not mean the message is safe", lunch["summary_en"])
        self.assertNotIn("guaranteed safe", lunch["summary_en"].lower())
        self.assertIn("සහතිකයක් නොවේ", lunch["summary_si"])

    def test_analyze_endpoint_is_rules_only_when_ai_fails(self):
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake", "ENABLE_BEDROCK": "1"}, clear=True), patch("app.claude", side_effect=RuntimeError("down")), patch("app.bedrock", side_effect=RuntimeError("down")), patch("socket.getaddrinfo", side_effect=AssertionError("dns")):
            status, payload = post("/api/analyze/text", LOAN)
        self.assertEqual(status, 200)
        self.assertEqual(set(payload), set(REPORT_KEYS))
        self.assertEqual(payload["risk_level"], "HIGH")
        self.assertEqual(payload["scam_category"], "fake_loan")
        self.assertEqual(payload["analysis_status"], "rules_only")
        self.assertEqual(payload["analysis_provider"], "rules")
        self.assertEqual(payload["model_used"], "rules")
        self.assertFalse(payload["extraction_uncertain"])
        self.assertIn("heuristic", payload["summary_en"])

    def test_ai_cannot_lower_or_condemn_unsubscribe(self):
        low = {"risk": "low", "category": "other", "signals": [], "extracted_text": "", "ocr_uncertain": False}
        critical = {"risk": "critical", "category": "bank", "signals": ["credential"], "extracted_text": "", "ocr_uncertain": False}
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake"}, clear=True), patch("app.claude", return_value=(low, "claude-haiku-5-5")):
            status, bank = post("/api/analyze/text", BANK)
        self.assertEqual(status, 200)
        self.assertEqual(bank["risk_level"], "CRITICAL")
        self.assertEqual(bank["analysis_status"], "hybrid")
        self.assertEqual(bank["analysis_provider"], "anthropic")
        self.assertEqual(bank["model_used"], "claude-haiku-5-5")
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake"}, clear=True), patch("app.claude", return_value=(critical, "claude-haiku-5-5")):
            _, unsub = post("/api/analyze/text", UNSUB)
        self.assertEqual(unsub["risk_level"], "INCONCLUSIVE")
        self.assertEqual(unsub["analysis_status"], "hybrid")

    def test_image_without_vision_stays_uncertain(self):
        raw = base64.b64encode(sample_png()).decode()
        image = f"data:image/png;base64,{raw}"
        with patch.dict(os.environ, {}, clear=True):
            status, payload = post("/api/analyze/image", image=image)
        self.assertEqual(status, 200)
        self.assertEqual(payload["risk_level"], "INCONCLUSIVE")
        self.assertEqual(payload["analysis_status"], "image_unavailable")
        self.assertTrue(payload["extraction_uncertain"])
        self.assertNotIn("safe to click", payload["summary_en"].lower())

    def test_image_uses_transcription_without_fetching_links(self):
        raw = base64.b64encode(sample_png()).decode()
        image = f"data:image/png;base64,{raw}"
        seen = {"risk": "high", "category": "loan", "signals": ["link"], "extracted_text": LOAN, "ocr_uncertain": False}
        with patch.dict(os.environ, {"ANTHROPIC_API_KEY": "fake"}, clear=True), patch("app.claude", return_value=(seen, "claude-haiku-5-5")), patch("socket.getaddrinfo", side_effect=AssertionError("dns")) as dns:
            status, payload = post("/api/analyze/image", image=image)
        self.assertEqual(status, 200)
        self.assertEqual(payload["risk_level"], "HIGH")
        self.assertEqual(payload["scam_category"], "fake_loan")
        self.assertEqual(payload["analysis_status"], "hybrid")
        self.assertFalse(payload["extraction_uncertain"])
        self.assertEqual(payload["detected_urls"], ["hxxps://z4ke[.]com/pcjyGKy"])
        self.assertEqual(dns.call_count, 0)

    def test_rejects_bad_input_and_protects_cloud(self):
        self.assertEqual(route("POST", "/api/analyze/text", {}, b"{}", False)["statusCode"], 400)
        self.assertEqual(post("/api/analyze/text", "x" * 4001)[0], 400)
        raw = base64.b64encode(sample_png()).decode()
        self.assertEqual(post("/api/analyze/text", image=f"data:image/jpeg;base64,{raw}")[0], 400)
        self.assertEqual(post("/api/analyze/image", text="hello")[0], 400)
        with patch.dict(os.environ, {"DEMO_PASSWORD": "long-demo-code"}, clear=True):
            self.assertEqual(route("POST", "/api/analyze/text", {}, json.dumps({"consent": True, "text": "hello"}).encode(), True)["statusCode"], 401)
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(route("POST", "/api/analyze/image", {}, b"{}", True)["statusCode"], 503)

    def test_logs_leave_out_the_message(self):
        with patch.dict(os.environ, {}, clear=True), patch("builtins.print") as printed:
            status, _payload = post("/api/analyze/text", "SECRET-PHRASE-OTP-9999 " + LOAN)
        self.assertEqual(status, 200)
        blob = " ".join(str(call) for call in printed.call_args_list)
        self.assertNotIn("SECRET-PHRASE", blob)
        self.assertNotIn("z4ke", blob)
        self.assertIn("analyze_complete", blob)

    def test_health_still_answers(self):
        self.assertEqual(route("GET", "/api/health", {}, b"")["statusCode"], 200)
