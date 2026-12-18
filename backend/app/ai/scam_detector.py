import re
from urllib.parse import urlparse
from typing import List
from app.schemas.safety import ScamAnalyzeResponse, ScamReason, CheckType

URGENCY_PHRASES = [
    "urgent",
    "immediately",
    "within 24 hours",
    "within 2 hours",
    "act now",
    "final warning",
    "account suspended",
    "account locked",
    "verify now",
    "limited time",
    "expire today",
    "unauthorized login",
]

CREDENTIAL_PHRASES = [
    "otp",
    "one-time password",
    "pin code",
    "cvv",
    "ssn",
    "social security",
    "bank account",
    "routing number",
    "reset your password",
    "confirm your identity",
    "kyc update",
    "verify your account",
]

FINANCIAL_BAIT_PHRASES = [
    "gift card",
    "wire transfer",
    "crypto",
    "bitcoin",
    "prize",
    "lottery",
    "you won",
    "claim your reward",
    "tax refund",
    "unclaimed funds",
    "processing fee",
    "overdue fine",
    "customs fee",
]

SHORTENER_DOMAINS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "rb.gy",
    "is.gd",
    "ow.ly",
    "cutt.ly",
    "shorturl.at",
}

SUSPICIOUS_TLDS = {
    ".xyz",
    ".top",
    ".click",
    ".tk",
    ".ml",
    ".ga",
    ".cf",
    ".gq",
    ".buzz",
    ".loan",
    ".work",
}

IMPERSONATED_BRANDS = [
    "paypal",
    "amazon",
    "apple",
    "microsoft",
    "google",
    "netflix",
    "chase",
    "bankofamerica",
    "wellsfargo",
    "irs",
    "fedex",
    "usps",
    "dhl",
]

URL_REGEX = re.compile(r"https?://[^\s<>\"']+|www\.[^\s<>\"']+", re.IGNORECASE)
IP_HOST_REGEX = re.compile(r"^\d{1,3}(?:\.\d{1,3}){3}$")


def _extract_urls(text: str) -> List[str]:
    return URL_REGEX.findall(text)


def _analyze_url(url_str: str, reasons: List[ScamReason], keywords: List[str]) -> int:
    score = 0
    candidate = url_str if url_str.lower().startswith(("http://", "https://")) else f"http://{url_str}"
    parsed = urlparse(candidate)
    host = (parsed.hostname or "").lower()

    if candidate.startswith("http://"):
        score += 18
        reasons.append(
            ScamReason(
                signal="Unencrypted HTTP Link",
                severity="medium",
                explanation=f"The URL '{url_str[:60]}' uses insecure HTTP instead of HTTPS.",
            )
        )

    if IP_HOST_REGEX.match(host):
        score += 35
        keywords.append(host)
        reasons.append(
            ScamReason(
                signal="Raw IP Address Domain",
                severity="high",
                explanation=f"The link points directly to a numeric IP address ({host}) instead of an official domain.",
            )
        )

    if host in SHORTENER_DOMAINS:
        score += 22
        keywords.append(host)
        reasons.append(
            ScamReason(
                signal="Shortened / Masked Destination URL",
                severity="medium",
                explanation=f"Uses link shortener '{host}', hiding the true destination website.",
            )
        )

    if "@" in candidate:
        score += 30
        reasons.append(
            ScamReason(
                signal="Deceptive '@' Credential Trick in URL",
                severity="high",
                explanation="URLs containing '@' can disguise the real host you are visiting.",
            )
        )

    for tld in SUSPICIOUS_TLDS:
        if host.endswith(tld):
            score += 24
            keywords.append(tld)
            reasons.append(
                ScamReason(
                    signal=f"High-Risk Top-Level Domain ({tld})",
                    severity="medium",
                    explanation=f"The domain ends in '{tld}', which is frequently abused in disposable scam sites.",
                )
            )
            break

    if host.count("-") >= 3 or host.count(".") >= 4:
        score += 18
        reasons.append(
            ScamReason(
                signal="Overly Complex / Hyphenated Domain",
                severity="medium",
                explanation=f"Domain '{host}' uses unusual subdomains or multiple hyphens often seen in spoofing.",
            )
        )

    for brand in IMPERSONATED_BRANDS:
        if brand in host and not (host == f"{brand}.com" or host.endswith(f".{brand}.com")):
            score += 32
            keywords.append(brand)
            reasons.append(
                ScamReason(
                    signal=f"Possible Brand Impersonation ({brand.title()})",
                    severity="high",
                    explanation=f"The domain '{host}' contains '{brand}' without being the official {brand}.com domain.",
                )
            )
            break

    return score


def analyze_scam_content(
    check_type: CheckType,
    content: str,
    sender: str = "",
) -> ScamAnalyzeResponse:
    """Perform explainable rule + heuristic risk scoring on SMS, email, or links."""
    text = f"{sender}\n{content}".strip()
    lower_text = text.lower()
    reasons: List[ScamReason] = []
    keywords: List[str] = []
    score = 0

    matched_urgency = [p for p in URGENCY_PHRASES if p in lower_text]
    if matched_urgency:
        score += min(28, 12 + 6 * len(matched_urgency))
        keywords.extend(matched_urgency)
        reasons.append(
            ScamReason(
                signal="Artificial Urgency / Pressure Language",
                severity="high" if len(matched_urgency) > 1 else "medium",
                explanation=(
                    f"Contains pressure phrases ({', '.join(matched_urgency[:3])}) designed to rush you "
                    "into acting before verifying."
                ),
            )
        )

    matched_creds = [p for p in CREDENTIAL_PHRASES if p in lower_text]
    if matched_creds:
        score += min(36, 18 + 8 * len(matched_creds))
        keywords.extend(matched_creds)
        reasons.append(
            ScamReason(
                signal="Sensitive Credential or OTP Request",
                severity="high",
                explanation=(
                    f"Requests private verification details ({', '.join(matched_creds[:3])}). "
                    "Trusted services never ask for OTPs, PINs, or full SSNs via text or email."
                ),
            )
        )

    matched_financial = [p for p in FINANCIAL_BAIT_PHRASES if p in lower_text]
    if matched_financial:
        score += min(34, 16 + 8 * len(matched_financial))
        keywords.extend(matched_financial)
        reasons.append(
            ScamReason(
                signal="Financial Bait or Unusual Payment Demand",
                severity="high",
                explanation=(
                    f"Mentions high-risk payment or reward hooks ({', '.join(matched_financial[:3])})."
                ),
            )
        )

    urls = _extract_urls(content)
    if check_type == "link" and not urls:
        urls = [content.strip()]

    for url in urls[:3]:
        score += _analyze_url(url, reasons, keywords)

    if check_type == "email" and sender:
        sender_lower = sender.lower()
        for brand in IMPERSONATED_BRANDS:
            if brand in lower_text and ("@gmail.com" in sender_lower or "@yahoo.com" in sender_lower or "@outlook.com" in sender_lower):
                score += 24
                reasons.append(
                    ScamReason(
                        signal="Free Webmail Sender Claiming Official Brand",
                        severity="high",
                        explanation=f"Sender '{sender}' uses a consumer webmail address while referencing {brand.title()}.",
                    )
                )
                break

    if content.count("!") >= 3 or (len(content) > 20 and sum(1 for c in content if c.isupper()) / max(1, len(content)) > 0.4):
        score += 10
        reasons.append(
            ScamReason(
                signal="Excessive Capitalization or Exclamation Marks",
                severity="low",
                explanation="Unusual formatting often used in mass phishing blasts to grab attention.",
            )
        )

    risk_score = max(0, min(100, score))

    if risk_score >= 60:
        risk_level = "high"
        verdict = "High Risk — Strong indicators of a scam or phishing attempt."
        recommendations = [
            "Do NOT click any links, download attachments, or reply.",
            "Do NOT share OTPs, passwords, card details, or gift card codes.",
            "If this claims to be your bank or delivery service, open their official app or call the number on your card.",
            "Block the sender and delete the message.",
        ]
    elif risk_score >= 25:
        risk_level = "medium"
        verdict = "Suspicious — Verify independently before taking any action."
        recommendations = [
            "Inspect the sender address and full domain name carefully.",
            "Confirm the request directly through an official website you type yourself.",
            "Never enter login credentials after following an unexpected link.",
        ]
    else:
        risk_level = "low"
        verdict = "Low Risk — No major phishing indicators detected."
        if not reasons:
            reasons.append(
                ScamReason(
                    signal="No Known Scam Patterns Found",
                    severity="low",
                    explanation="No urgency traps, credential harvesting terms, or suspicious URL patterns were detected.",
                )
            )
        recommendations = [
            "Stay cautious with unexpected attachments or requests for personal info.",
            "When in doubt, confirm directly with the sender via a trusted channel.",
        ]

    unique_keywords = list(dict.fromkeys(keywords))
    return ScamAnalyzeResponse(
        check_type=check_type,
        risk_score=risk_score,
        risk_level=risk_level,
        verdict=verdict,
        reasons=reasons,
        recommendations=recommendations,
        highlighted_keywords=unique_keywords,
    )
