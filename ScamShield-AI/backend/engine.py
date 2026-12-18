"""Lexical scam indicators for ScamShield.

This module reads the wording of a message and the text of any link in it.
It does not open, expand, resolve, crawl, or look up those links. Host names are
split locally so a claimed organization can be compared with the visible domain.
"""

import re
from urllib.parse import urlsplit

RISK_LEVELS = ("INCONCLUSIVE", "LOW", "MEDIUM", "HIGH", "CRITICAL")
PROVIDERS = ("rules", "anthropic", "bedrock")
STATUSES = ("rules_only", "hybrid", "image_unavailable")
REPORT_KEYS = (
    "risk_level",
    "risk_score",
    "scam_category",
    "claimed_organization",
    "requested_action",
    "detected_amounts",
    "detected_urls",
    "suspicious_phrases",
    "warning_signs",
    "summary_en",
    "summary_si",
    "recommended_actions_en",
    "recommended_actions_si",
    "analysis_provider",
    "model_used",
    "analysis_status",
    "extraction_uncertain",
    "extracted_text",
    "ai_limited",
)

# Visible host only. These names are never passed to a network API.
SHORTENERS = {
    "u.to",
    "clk.li",
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "rebrand.ly",
    "cutt.ly",
    "tiny.cc",
    "shorturl.at",
    "rb.gy",
    "s.id",
    "v.gd",
}

BRANDS = (
    ("HSBC", re.compile(r"\bhsbc(?:\.lk)?\b", re.I), ("hsbc.com", "hsbc.lk", "hsbc.com.lk")),
    ("Sri Lanka Post", re.compile(r"\b(?:srilankapost|slkpost|sri\s*lanka\s*post)\b", re.I), ("slpost.gov.lk",)),
    ("People's Bank", re.compile(r"\bpeople'?s\s+bank\b", re.I), ("peoplesbank.lk",)),
    ("Bank of Ceylon", re.compile(r"\bbank of ceylon\b", re.I), ("boc.lk",)),
    ("Commercial Bank", re.compile(r"\bcommercial bank\b", re.I), ("combank.lk",)),
    ("Sampath Bank", re.compile(r"\bsampath bank\b", re.I), ("sampath.lk",)),
    ("HNB", re.compile(r"\bhnb\b", re.I), ("hnb.lk",)),
    ("NSB", re.compile(r"\bnsb\b|\bnational savings bank\b", re.I), ("nsb.lk",)),
    ("Dialog", re.compile(r"\bdialog\b", re.I), ("dialog.lk",)),
    ("Mobitel", re.compile(r"\bmobitel\b", re.I), ("mobitel.lk",)),
    ("Sri Lanka Customs", re.compile(r"\b(?:sri lanka customs|customs department)\b", re.I), ("customs.gov.lk",)),
    ("DHL", re.compile(r"\bdhl\b", re.I), ("dhl.com",)),
    ("FedEx", re.compile(r"\bfedex\b", re.I), ("fedex.com",)),
    ("UPS", re.compile(r"\bups\b", re.I), ("ups.com",)),
)

URL_RE = re.compile(r"(?i)(?<![A-Za-z0-9])(?:hxxps?|https?)://[^\s<>\"']+|\bwww\.[^\s<>\"']+")
AMOUNT_RE = re.compile(
    r"(?i)\b(?:(?:lkr|rs\.?|usd|eur|\$)\s*)?\d{1,3}(?:,\d{3})+(?:\.\d+)?|\b(?:lkr|rs\.?|usd|eur|\$)\s*\d+(?:\.\d+)?"
)
LOAN_RE = re.compile(r"(?i)\b(?:loan activated|pre-?approved loan|instant loan|fast loan|emergency loan|get your\b.{0,48}\bloan)\b")
BANK_VERIFY_RE = re.compile(r"(?i)\b(?:verify|verification|confirm)\b.{0,80}\b(?:credit cards?|debit cards?|bank account|account\b)")
POST_RE = re.compile(r"(?i)\b(?:srilankapost|slkpost|sri\s*lanka\s*post|dhl|fedex|ups|aramex)\b")
CUSTOMS_RE = re.compile(r"(?i)\b(?:unpaid customs|customs dut(?:y|ies)|customs fee)\b")
LOTTERY_RE = re.compile(r"(?i)\b(?:you(?:'ve| have)? won|lottery|claim your prize)\b|ලොතරැයි|ත්‍යාගය")
GOV_RE = re.compile(r"(?i)\b(?:samurdhi|aswesuma|government (?:benefit|allowance|grant|relief)|relief payment)\b|රජයේ ආධාර|සමුර්ධි")
JOB_RE = re.compile(r"(?i)\b(?:job offer|vacancy|work from home offer)\b|රැකියා යෝජනා")
INVEST_RE = re.compile(r"(?i)\b(?:guaranteed return|double your money|crypto (?:profit|investment)|high[- ]return investment)\b")
OTP_RE = re.compile(
    r"(?i)\b(?:send|share|give|enter|provide|tell)\b.{0,40}\b(?:otp|one[- ]time (?:password|pin|code)|password|pin)\b"
    r"|\b(?:otp|one[- ]time (?:password|pin|code)|password|pin)\b.{0,40}\b(?:send|share|required|expire)"
)
WHATSAPP_RE = re.compile(r"(?i)\b(?:this is my new (?:whatsapp|number)|i lost my phone|new whatsapp)\b")
PAY_RE = re.compile(r"(?i)\b(?:pay online|payment required|processing fee|transfer money|unpaid)\b|මුදල් ගෙව|මුදල් යව")
URGENCY_RE = re.compile(r"(?i)\b(?:urgent|immediate(?:ly)?|verify now|\d+\s*minutes?|suspension|act now|today only|within \d+\s*hours?)\b|වහාම|දැන්ම|අත්හිටුව")
UNSUB_RE = re.compile(r"(?i)\b(?:send an sms|reply\s+stop|unsubscribe)\b|\btext\b.{0,40}\bstop\b|sallifast\s+stop")

WEIGHTS = {
    "shortened_url": 35,
    "brand_domain_mismatch": 30,
    "unpaid_customs": 25,
    "postal_impersonation": 20,
    "fake_bank_verification": 35,
    "otp_password_theft": 40,
    "fake_loan": 30,
    "urgency": 20,
    "unfamiliar_link": 15,
    "fake_lottery": 25,
    "fake_government_benefit": 25,
    "fake_investment": 25,
    "fake_job": 15,
    "whatsapp_impersonation": 25,
    "urgent_payment": 20,
    "suspicious_unsubscribe": 15,
}
PRIORITY = (
    "otp_password_theft",
    "fake_bank_verification",
    "postal_impersonation",
    "unpaid_customs",
    "fake_loan",
    "fake_lottery",
    "fake_government_benefit",
    "fake_investment",
    "fake_job",
    "whatsapp_impersonation",
    "urgent_payment",
    "brand_domain_mismatch",
    "shortened_url",
    "suspicious_unsubscribe",
    "unfamiliar_link",
)
ACTIONS = (
    ("otp_password_theft", "share a code or password"),
    ("fake_bank_verification", "verify a bank card or account"),
    ("unpaid_customs", "pay a customs fee"),
    ("urgent_payment", "pay or transfer money"),
    ("fake_loan", "activate a loan"),
    ("fake_lottery", "claim a prize"),
    ("fake_government_benefit", "claim a government benefit"),
    ("fake_job", "respond to a job offer"),
    ("fake_investment", "invest or transfer money"),
    ("whatsapp_impersonation", "send money to a new number"),
    ("suspicious_unsubscribe", "send an SMS"),
    ("shortened_url", "open a shortened link"),
    ("unfamiliar_link", "open a link"),
)
DETAIL_EN = {
    "fake_loan": "This looks like a fake loan offer.",
    "fake_bank_verification": "This looks like a bank impersonation asking you to verify a card or account.",
    "postal_impersonation": "This looks like postal payment phishing using a post office or courier name.",
    "unpaid_customs": "This looks like an unpaid customs duty scam.",
    "fake_lottery": "This looks like a fake lottery or prize message.",
    "fake_government_benefit": "This looks like a fake government benefit message.",
    "fake_job": "This looks like a fake job offer.",
    "fake_investment": "This looks like a fake investment offer.",
    "otp_password_theft": "This looks like an attempt to steal an OTP or password.",
    "whatsapp_impersonation": "This looks like someone pretending to be a friend or relative on WhatsApp.",
    "suspicious_unsubscribe": "This asks for an SMS that looks like an unsubscribe instruction. A genuine unsubscribe can look similar, so this is not automatically a scam.",
    "urgent_payment": "This pushes you to pay quickly.",
    "brand_domain_mismatch": "The organization named in the message does not match the link domain.",
    "shortened_url": "This contains a shortened link. The real destination is hidden.",
    "unfamiliar_link": "This contains a link.",
    "other": "No common scam indicators were found in the wording.",
}
DETAIL_SI = {
    "fake_loan": "මෙය ව්‍යාජ ණය යෝජනාවක් ලෙස පෙනේ.",
    "fake_bank_verification": "මෙය බැංකුවක් ලෙස පෙනී සිට, කාඩ්පතක් හෝ ගිණුමක් තහවුරු කරන ලෙස ඉල්ලන පණිවිඩයක් ලෙස පෙනේ.",
    "postal_impersonation": "මෙය තැපැල් හෝ කුරියර් නමක් භාවිත කරන ගෙවීම් වංචාවක් ලෙස පෙනේ.",
    "unpaid_customs": "මෙය නොගෙවූ රේගු ගාස්තු පිළිබඳ වංචාවක් ලෙස පෙනේ.",
    "fake_lottery": "මෙය ව්‍යාජ ලොතරැයි හෝ ත්‍යාග පණිවිඩයක් ලෙස පෙනේ.",
    "fake_government_benefit": "මෙය රජයේ ආධාර පිළිබඳ ව්‍යාජ පණිවිඩයක් ලෙස පෙනේ.",
    "fake_job": "මෙය ව්‍යාජ රැකියා යෝජනාවක් ලෙස පෙනේ.",
    "fake_investment": "මෙය ව්‍යාජ ආයෝජන යෝජනාවක් ලෙස පෙනේ.",
    "otp_password_theft": "මෙය OTP අංකයක් හෝ මුරපදයක් ලබා ගැනීමට දරන උත්සාහයක් ලෙස පෙනේ.",
    "whatsapp_impersonation": "මෙය WhatsApp හරහා ඥාතියෙකු හෝ මිතුරෙකු ලෙස පෙනී සිටීමක් ලෙස පෙනේ.",
    "suspicious_unsubscribe": "මෙය දායකත්වය නවත්වන උපදෙසක් මෙන් කෙටි පණිවිඩයක් යැවීමට කියයි. සැබෑ දායකත්වය නැවැත්වීමක්ද මෙවැනිම පෙනිය හැක. එබැවින් මෙය ස්වයංක්‍රීයව වංචාවක් ලෙස සලකන්නේ නැත.",
    "urgent_payment": "මෙය ඉක්මනින් මුදල් ගෙවන ලෙස බල කරයි.",
    "brand_domain_mismatch": "පණිවිඩයේ සඳහන් ආයතනය සබැඳියේ දැක්වෙන අඩවියට නොගැලපේ.",
    "shortened_url": "මෙහි කෙටි සබැඳියක් ඇත. සැබෑ ගමනාන්තය සැඟවී ඇත.",
    "unfamiliar_link": "මෙහි සබැඳියක් ඇත.",
    "other": "පණිවිඩයේ වචනවල සුලභ වංචා ලක්ෂණ නොපෙනේ.",
}
LEVEL_EN = {
    "LOW": "Low risk",
    "MEDIUM": "Medium risk",
    "HIGH": "High risk",
    "CRITICAL": "Critical risk",
    "INCONCLUSIVE": "Inconclusive",
}
LEVEL_SI = {
    "LOW": "අඩු අවදානමක්",
    "MEDIUM": "මධ්‍යස්ථ අවදානමක්",
    "HIGH": "ඉහළ අවදානමක්",
    "CRITICAL": "ඉතා ඉහළ අවදානමක්",
    "INCONCLUSIVE": "තීරණය කළ නොහැක",
}
HEURISTIC_EN = "The score is a heuristic warning, not a verified probability."
HEURISTIC_SI = "ලකුණු ප්‍රමාණය අනතුරු ඇඟවීමකි. එය ස්ථිර සම්භාවිතාවක් නොවේ."
LOW_EN = "A low score does not mean the message is safe."
LOW_SI = "අඩු ලකුණු ප්‍රමාණයක් යනු පණිවිඩය ආරක්ෂිත බවට සහතිකයක් නොවේ."


def inert(url):
    """Show a link as text. This does not contact the host."""
    text = url.strip().rstrip(".,);]\"'")
    text = re.sub(r"(?i)^https://", "hxxps://", text)
    text = re.sub(r"(?i)^http://", "hxxp://", text)
    return re.sub(r"\.(?!\])", "[.]", text)


def lexical_host(raw):
    """Return the visible host from link text. This does not resolve DNS."""
    text = raw.strip().rstrip(".,);]\"'")
    text = text.replace("[.]", ".")
    text = re.sub(r"(?i)\[dot\]", ".", text)
    text = re.sub(r"(?i)^hxxps://", "https://", text)
    text = re.sub(r"(?i)^hxxp://", "http://", text)
    if "://" not in text:
        text = "http://" + text
    try:
        host = urlsplit(text).hostname or ""
    except ValueError:
        return ""
    return host.lower().rstrip(".")


def host_matches(host, domains):
    return any(host == domain or host.endswith("." + domain) for domain in domains)


def is_shortener(host):
    return bool(host) and any(host == name or host.endswith("." + name) for name in SHORTENERS)


def add_phrase(phrases, value):
    if not value:
        return
    cleaned = value.strip()
    if URL_RE.search(cleaned):
        cleaned = inert(cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned)[:150]
    if cleaned and cleaned not in phrases and len(phrases) < 8:
        phrases.append(cleaned)


def find_urls(text):
    found = []
    for match in URL_RE.findall(text):
        shown = inert(match)
        if shown not in found and len(found) < 10:
            found.append(shown)
    return found


def claimed_brand(text):
    for name, pattern, domains in BRANDS:
        if pattern.search(text):
            return name, domains
    return "", ()


def collect_flags(text, hosts):
    flags = []
    brand_name, official = claimed_brand(text)

    def add(flag):
        if flag not in flags:
            flags.append(flag)

    if LOAN_RE.search(text):
        add("fake_loan")
    if brand_name in {"HSBC", "People's Bank", "Bank of Ceylon", "Commercial Bank", "Sampath Bank", "HNB", "NSB"} and (
        BANK_VERIFY_RE.search(text) or re.search(r"(?i)\bcredit cards?\b", text)
    ):
        add("fake_bank_verification")
    elif BANK_VERIFY_RE.search(text) and re.search(r"(?i)\b(?:bank|credit cards?|debit cards?)\b", text):
        add("fake_bank_verification")
    if POST_RE.search(text):
        add("postal_impersonation")
    if CUSTOMS_RE.search(text):
        add("unpaid_customs")
    if LOTTERY_RE.search(text):
        add("fake_lottery")
    if GOV_RE.search(text):
        add("fake_government_benefit")
    if INVEST_RE.search(text):
        add("fake_investment")
    if JOB_RE.search(text):
        add("fake_job")
    if OTP_RE.search(text):
        add("otp_password_theft")
    if WHATSAPP_RE.search(text):
        add("whatsapp_impersonation")
    if PAY_RE.search(text):
        add("urgent_payment")
    if URGENCY_RE.search(text):
        add("urgency")
    if UNSUB_RE.search(text):
        add("suspicious_unsubscribe")
    if any(is_shortener(host) for host in hosts):
        add("shortened_url")
    if brand_name and hosts and any(host and not host_matches(host, official) for host in hosts):
        add("brand_domain_mismatch")
    if hosts and "shortened_url" not in flags:
        add("unfamiliar_link")
    elif hosts and any(not is_shortener(host) for host in hosts):
        add("unfamiliar_link")
    return flags, brand_name


def score_flags(flags):
    total = sum(WEIGHTS[flag] for flag in flags if flag in WEIGHTS)
    return max(0, min(100, total))


def level_for(flags, score):
    names = set(flags)
    if not names:
        return "LOW"
    if names <= {"suspicious_unsubscribe", "urgency"}:
        return "INCONCLUSIVE"
    if "otp_password_theft" in names and names & {"urgency", "fake_bank_verification", "brand_domain_mismatch", "shortened_url"}:
        return "CRITICAL"
    if "fake_bank_verification" in names and names & {"brand_domain_mismatch", "shortened_url", "urgency"}:
        return "CRITICAL"
    if "otp_password_theft" in names:
        return "HIGH" if score < 90 else "CRITICAL"
    if names & {"fake_loan", "unpaid_customs", "postal_impersonation"} and names & {"shortened_url", "unfamiliar_link", "urgent_payment", "urgency"}:
        score = max(score, 55)
    if "whatsapp_impersonation" in names and "urgent_payment" in names:
        score = max(score, 55)
    if score >= 55:
        return "HIGH"
    if score >= 30:
        return "MEDIUM"
    if flags:
        return "INCONCLUSIVE"
    return "LOW"


def category_for(flags):
    for name in PRIORITY:
        if name in flags:
            return name
    return "other"


def action_for(flags):
    for name, label in ACTIONS:
        if name in flags:
            return label
    return ""


def unsubscribe_only(flags, urls):
    names = set(flags)
    return "suspicious_unsubscribe" in names and names <= {"suspicious_unsubscribe", "urgency"} and not urls


def summaries(level, category, flags):
    if level == "LOW":
        return (
            f"Low risk. {DETAIL_EN['other']} {LOW_EN} {HEURISTIC_EN}",
            f"අඩු අවදානමක්. {DETAIL_SI['other']} {LOW_SI} {HEURISTIC_SI}",
        )
    if category == "other" and "urgency" in flags:
        detail = "The message uses urgent wording. That alone is not enough to call it a scam."
        detail_si = "පණිවිඩයේ හදිසි වචන ඇත. එය පමණක් වංචාවක් යැයි කීමට ප්‍රමාණවත් නොවේ."
    elif category == "other" and level not in {"LOW", "INCONCLUSIVE"}:
        detail = "The contextual check raised this above the wording rules."
        detail_si = "වචන නීතිවලට වඩා සන්දර්භ පරීක්ෂාව මෙය ඉහළට ගෙන ඇත."
    else:
        detail = DETAIL_EN.get(category, DETAIL_EN["other"])
        detail_si = DETAIL_SI.get(category, DETAIL_SI["other"])
    extra = ""
    extra_si = ""
    if "brand_domain_mismatch" in flags and category != "brand_domain_mismatch":
        extra = " The link domain does not match the organization named in the message."
        extra_si = " සබැඳියේ අඩවිය පණිවිඩයේ සඳහන් ආයතනයට නොගැලපේ."
    if category == "postal_impersonation" and "unpaid_customs" in flags:
        extra += " It asks for an unpaid customs payment."
        extra_si += " නොගෙවූ රේගු ගාස්තුවක් ඉල්ලයි."
    return (
        f"{LEVEL_EN[level]}. {detail}{extra} {HEURISTIC_EN}",
        f"{LEVEL_SI[level]}. {detail_si}{extra_si} {HEURISTIC_SI}",
    )


def recommendations(level, flags, urls):
    if level == "LOW":
        return (
            [
                "No urgent action is required from this wording.",
                "A low score is not a guarantee. If a later message asks for money or a code, stop and ask a family member.",
            ],
            [
                "මෙම වචන අනුව දැන්ම කළ යුතු දෙයක් නැත.",
                "අඩු ලකුණු ප්‍රමාණයක් සහතිකයක් නොවේ. පසුව මුදල් හෝ කේතයක් ඉල්ලුවොත් නවතින්න. පවුලේ අයෙකුගෙන් විමසන්න.",
            ],
        )
    english = ["What should I do now? Ask a family member before you act."]
    sinhala = ["ඔබ දැන් කළ යුත්තේ කුමක්ද? ක්‍රියා කිරීමට පෙර පවුලේ අයෙකුගෙන් විමසන්න."]
    if urls or "shortened_url" in flags or "unfamiliar_link" in flags:
        english.append("Do not click the link.")
        sinhala.append("මෙම සබැඳිය ඔබන්න එපා.")
    if set(flags) & {
        "urgent_payment",
        "otp_password_theft",
        "fake_loan",
        "fake_bank_verification",
        "unpaid_customs",
        "fake_investment",
    }:
        english.append("Do not pay, and do not share an OTP, password, or card number.")
        sinhala.append("මුදල් ගෙවන්න එපා. OTP, මුරපද හෝ කාඩ්පත් අංකයක් දෙන්න එපා.")
    if "suspicious_unsubscribe" in flags:
        english.append("Do not send account numbers or codes in a reply. A real unsubscribe does not need them.")
        sinhala.append("පිළිතුරු කෙටි පණිවිඩයක ගිණුම් අංක හෝ කේත යවන්න එපා. සැබෑ දායකත්වය නැවැත්වීමකට ඒවා අවශ්‍ය නැත.")
    english.append("Share with family.")
    sinhala.append("පවුලේ අය සමඟ බෙදාගන්න.")
    english.append("Contact the organization only through a number or website you already know, not through this message.")
    sinhala.append("මෙම පණිවිඩයේ සබැඳියෙන් නොව, ඔබ දන්නා අංකයකින් හෝ වෙබ් අඩවියකින් පමණක් ආයතනය අමතන්න.")
    return english, sinhala


def phrase_evidence(text, flags):
    phrases = []
    patterns = (
        ("fake_loan", LOAN_RE),
        ("fake_bank_verification", BANK_VERIFY_RE),
        ("postal_impersonation", POST_RE),
        ("unpaid_customs", CUSTOMS_RE),
        ("fake_lottery", LOTTERY_RE),
        ("fake_government_benefit", GOV_RE),
        ("fake_job", JOB_RE),
        ("fake_investment", INVEST_RE),
        ("otp_password_theft", OTP_RE),
        ("whatsapp_impersonation", WHATSAPP_RE),
        ("urgent_payment", PAY_RE),
        ("urgency", URGENCY_RE),
        ("suspicious_unsubscribe", UNSUB_RE),
    )
    for flag, pattern in patterns:
        if flag in flags:
            found = pattern.search(text)
            if found:
                add_phrase(phrases, found.group())
    return phrases


def build_report(text):
    """Rules-only report. Safe to call when every external AI service has failed."""
    evidence = text or ""
    urls = find_urls(evidence)
    hosts = [lexical_host(url) for url in urls]
    flags, brand = collect_flags(evidence, hosts)
    amounts = []
    for match in AMOUNT_RE.findall(evidence):
        if match not in amounts and len(amounts) < 8:
            amounts.append(match)
    score = score_flags(flags)
    if unsubscribe_only(flags, urls):
        level = "INCONCLUSIVE"
    else:
        level = level_for(flags, score)
        if level == "CRITICAL":
            score = max(score, 90)
        elif level == "HIGH":
            score = min(89, max(score, 55))
        elif level == "MEDIUM":
            score = min(54, max(score, 30))
        score = min(100, score)
    category = "suspicious_unsubscribe" if unsubscribe_only(flags, urls) else category_for(flags)
    if level == "LOW":
        category = "other"
    phrases = phrase_evidence(evidence, flags)
    for url in urls:
        add_phrase(phrases, url)
    summary_en, summary_si = summaries(level, category, flags)
    actions_en, actions_si = recommendations(level, flags, urls)
    report = {
        "risk_level": level,
        "risk_score": score,
        "scam_category": category,
        "claimed_organization": brand,
        "requested_action": action_for(flags),
        "detected_amounts": amounts,
        "detected_urls": urls,
        "suspicious_phrases": phrases,
        "warning_signs": [flag for flag in flags if flag != "urgency"] if level != "LOW" else [],
        "summary_en": summary_en,
        "summary_si": summary_si,
        "recommended_actions_en": actions_en,
        "recommended_actions_si": actions_si,
        "analysis_provider": "rules",
        "model_used": "rules",
        "analysis_status": "rules_only",
        "extraction_uncertain": False,
        "extracted_text": "",
        "ai_limited": False,
    }
    validate_report(report)
    return report


def unavailable_image_report():
    report = {
        "risk_level": "INCONCLUSIVE",
        "risk_score": 0,
        "scam_category": "other",
        "claimed_organization": "",
        "requested_action": "",
        "detected_amounts": [],
        "detected_urls": [],
        "suspicious_phrases": [],
        "warning_signs": [],
        "summary_en": f"Inconclusive. The screenshot could not be read, so this is not a safety verdict. {HEURISTIC_EN}",
        "summary_si": f"තීරණය කළ නොහැක. පින්තූරය කියවිය නොහැකි විය. මෙය ආරක්ෂිත බව පිළිබඳ තීරණයක් නොවේ. {HEURISTIC_SI}",
        "recommended_actions_en": [
            "What should I do now? Paste the message text, or take another screenshot after covering private details.",
            "Share with family.",
        ],
        "recommended_actions_si": [
            "ඔබ දැන් කළ යුත්තේ කුමක්ද? පණිවිඩයේ වචන අලවන්න, නැතහොත් පෞද්ගලික තොරතුරු වසා නැවත පින්තූරයක් ගන්න.",
            "පවුලේ අය සමඟ බෙදාගන්න.",
        ],
        "analysis_provider": "rules",
        "model_used": "none",
        "analysis_status": "image_unavailable",
        "extraction_uncertain": True,
        "extracted_text": "",
        "ai_limited": False,
    }
    validate_report(report)
    return report


def apply_ai_level(report, legacy_risk):
    """Raise the rules level when AI is more severe. Never lower it.

    An unsubscribe instruction with no payment, code request, or link stays
    inconclusive. A model must not turn that pattern into a confirmed scam.
    """
    if set(report["warning_signs"]) == {"suspicious_unsubscribe"} and not report["detected_urls"]:
        return report
    incoming = str(legacy_risk or "").upper()
    if incoming not in RISK_LEVELS:
        return report
    current = report["risk_level"]
    if RISK_LEVELS.index(incoming) <= RISK_LEVELS.index(current):
        return report
    report = dict(report)
    report["risk_level"] = incoming
    floors = {"MEDIUM": 30, "HIGH": 55, "CRITICAL": 90}
    report["risk_score"] = min(100, max(report["risk_score"], floors.get(incoming, 0)))
    report["summary_en"], report["summary_si"] = summaries(incoming, report["scam_category"], report["warning_signs"])
    report["recommended_actions_en"], report["recommended_actions_si"] = recommendations(
        incoming, report["warning_signs"], report["detected_urls"]
    )
    validate_report(report)
    return report


def validate_report(report):
    if set(report) != set(REPORT_KEYS):
        raise ValueError("Analysis report schema is invalid.")
    if report["risk_level"] not in RISK_LEVELS:
        raise ValueError("Analysis report schema is invalid.")
    score = report["risk_score"]
    if not isinstance(score, int) or isinstance(score, bool) or not 0 <= score <= 100:
        raise ValueError("Analysis report schema is invalid.")
    if report["analysis_provider"] not in PROVIDERS or report["analysis_status"] not in STATUSES:
        raise ValueError("Analysis report schema is invalid.")
    if not isinstance(report["extraction_uncertain"], bool) or not isinstance(report["ai_limited"], bool):
        raise ValueError("Analysis report schema is invalid.")
    for key in (
        "claimed_organization",
        "requested_action",
        "summary_en",
        "summary_si",
        "model_used",
        "scam_category",
        "extracted_text",
    ):
        if not isinstance(report[key], str):
            raise ValueError("Analysis report schema is invalid.")
    for key in (
        "detected_amounts",
        "detected_urls",
        "suspicious_phrases",
        "warning_signs",
        "recommended_actions_en",
        "recommended_actions_si",
    ):
        values = report[key]
        if not isinstance(values, list) or not all(isinstance(item, str) for item in values):
            raise ValueError("Analysis report schema is invalid.")
    blob = " ".join(
        [
            report["summary_en"],
            report["summary_si"],
            report["extracted_text"],
            *report["detected_urls"],
            *report["suspicious_phrases"],
            *report["recommended_actions_en"],
            *report["recommended_actions_si"],
        ]
    )
    if re.search(r"(?i)(?<![a-z])https?://", blob):
        raise ValueError("Analysis report schema is invalid.")
    if report["risk_level"] == "LOW":
        lowered = report["summary_en"].lower()
        if "guaranteed safe" in lowered or "safe to click" in lowered or "100% safe" in lowered:
            raise ValueError("Analysis report schema is invalid.")
        if "does not mean the message is safe" not in lowered:
            raise ValueError("Analysis report schema is invalid.")
