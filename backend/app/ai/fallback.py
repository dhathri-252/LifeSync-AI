from typing import List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.schemas.ai import AIChatResponse, SuggestedAction
from app.services.knowledge_base import (
    EDUCATION_RESOURCES,
    EMERGENCY_CONTACTS,
    FIRST_AID_GUIDES,
    HEALTH_RESOURCES,
    SAFETY_TIPS,
)

INTENT_PATTERNS: List[Tuple[str, List[str], List[SuggestedAction]]] = [
    (
        "emergency",
        ["emergency", "911", "choking", "bleeding", "burn", "poison", "unconscious", "sos", "ambulance", "fire", "police", "crisis"],
        [SuggestedAction(label="Open Emergency Hub", route="/emergency")],
    ),
    (
        "safety",
        ["scam", "phishing", "spam", "otp", "fraud", "suspicious", "link", "sms", "hacked", "fake email", "impersonation"],
        [SuggestedAction(label="Run Scam Detector", route="/safety")],
    ),
    (
        "health",
        ["fever", "headache", "sleep", "stress", "water", "hydration", "clinic", "doctor", "wellness", "symptom", "cough", "pain", "anxiety", "health"],
        [SuggestedAction(label="Explore Health Guidance", route="/health")],
    ),
    (
        "education",
        ["study", "learn", "python", "budget", "math", "resume", "email writing", "pomodoro", "course", "exam", "homework", "education"],
        [SuggestedAction(label="Open Education Hub", route="/education")],
    ),
    (
        "community",
        ["pothole", "streetlight", "trash", "garbage", "drain", "complaint", "report issue", "civic", "water leak", "track", "community"],
        [SuggestedAction(label="Report or Track Issue", route="/community")],
    ),
]


def _build_knowledge_corpus() -> List[Tuple[str, str, str, str]]:
    """Build searchable tuples of (intent, title, body, route)."""
    corpus: List[Tuple[str, str, str, str]] = []
    for item in HEALTH_RESOURCES:
        corpus.append(
            ("health", item["title"], f"{item['summary']} {' '.join(item['steps'])}", "/health")
        )
    for item in EDUCATION_RESOURCES:
        corpus.append(
            ("education", item["title"], f"{item['summary']} {' '.join(item['key_takeaways'])}", "/education")
        )
    for item in FIRST_AID_GUIDES:
        corpus.append(
            ("emergency", item["title"], " ".join(item["steps"]), "/emergency")
        )
    for item in EMERGENCY_CONTACTS:
        corpus.append(
            ("emergency", item["name"], f"Call {item['number']}. {item['description']}", "/emergency")
        )
    for idx, tip in enumerate(SAFETY_TIPS, start=1):
        corpus.append(("safety", f"Online Safety Tip #{idx}", tip, "/safety"))
    return corpus


_CORPUS = _build_knowledge_corpus()
_VECTORIZER = TfidfVectorizer(stop_words="english")
_CORPUS_MATRIX = _VECTORIZER.fit_transform([f"{title} {body}" for _, title, body, _ in _CORPUS])


def _detect_intent(message_lower: str) -> Tuple[str, List[SuggestedAction]]:
    best_intent = "general"
    best_hits = 0
    best_actions: List[SuggestedAction] = [
        SuggestedAction(label="Explore Dashboard", route="/dashboard")
    ]
    for intent, keywords, actions in INTENT_PATTERNS:
        hits = sum(1 for kw in keywords if kw in message_lower)
        if hits > best_hits:
            best_hits = hits
            best_intent = intent
            best_actions = actions
    return best_intent, best_actions


def generate_local_reply(message: str, session_id: str = "default") -> AIChatResponse:
    """Free local NLP + TF-IDF fallback assistant requiring no external API keys."""
    clean_msg = message.strip()
    lower = clean_msg.lower()

    if any(greet in lower.split() for greet in ("hi", "hello", "hey")) and len(lower.split()) <= 5:
        return AIChatResponse(
            reply=(
                "Hello! I'm your LifeSync AI everyday assistant running on the free local engine. "
                "I can help you with:\n"
                "• Health & wellness habits or symptom triage guidance\n"
                "• Study planning, budgeting, and learning resources\n"
                "• Checking suspicious texts, emails, or links for scams\n"
                "• Reporting and tracking neighborhood civic issues\n"
                "• Emergency numbers and step-by-step first-aid instructions\n\n"
                "What would you like help with today?"
            ),
            intent="greeting",
            source="local-lifesync-ai",
            confidence=0.98,
            suggested_actions=[
                SuggestedAction(label="Check a Scam Message", route="/safety"),
                SuggestedAction(label="Report Civic Issue", route="/community"),
                SuggestedAction(label="Health & Wellness", route="/health"),
            ],
            session_id=session_id,
        )

    intent, actions = _detect_intent(lower)

    # Immediate life-safety check
    if any(term in lower for term in ("chest pain", "can't breathe", "cannot breathe", "unconscious", "severe bleeding", "choking", "suicidal", "suicide")):
        return AIChatResponse(
            reply=(
                "If someone is in immediate danger, unable to breathe, having chest pain, or bleeding heavily, "
                "call 911 (or 112) right now. For mental health crisis support, call or text 988 (24/7, free, confidential). "
                "You can view step-by-step First Aid guides in the Emergency Hub."
            ),
            intent="emergency",
            source="local-lifesync-ai",
            confidence=0.99,
            suggested_actions=[SuggestedAction(label="Open Emergency Hub", route="/emergency")],
            disclaimer="For life-threatening emergencies, always contact local emergency services immediately.",
            session_id=session_id,
        )

    # TF-IDF similarity match against curated LifeSync knowledge base
    query_vec = _VECTORIZER.transform([clean_msg])
    similarities = cosine_similarity(query_vec, _CORPUS_MATRIX).flatten()
    best_idx = int(similarities.argmax())
    best_score = float(similarities[best_idx])

    if best_score >= 0.14:
        matched_intent, title, body, route = _CORPUS[best_idx]
        if intent == "general":
            intent = matched_intent
        disclaimer = (
            "Educational wellness information only — not a medical diagnosis."
            if intent == "health"
            else ""
        )
        return AIChatResponse(
            reply=f"**{title}**\n\n{body}\n\nWould you like me to break this down into a step-by-step checklist?",
            intent=intent,
            source="local-lifesync-ai",
            confidence=round(min(0.95, 0.55 + best_score), 2),
            suggested_actions=[SuggestedAction(label=f"Open {intent.title()} Tools", route=route)],
            disclaimer=disclaimer,
            session_id=session_id,
        )

    # Structured domain-specific guidance when keywords match even without high TF-IDF overlap
    if intent == "community":
        return AIChatResponse(
            reply=(
                "To report a civic issue (such as potholes, streetlights, sanitation, or water leaks), "
                "head to the Community page, submit the short form with location details, and you'll receive a "
                "unique tracking code (like LS-2026-XXXX) to monitor real-time status updates."
            ),
            intent="community",
            source="local-lifesync-ai",
            confidence=0.86,
            suggested_actions=actions,
            session_id=session_id,
        )
    if intent == "safety":
        return AIChatResponse(
            reply=(
                "Never share OTP codes, passwords, or payment details from an unsolicited message. "
                "Paste the suspicious SMS, email, or link into the Safety Scam Detector to get an instant "
                "explainable risk score and breakdown of red flags."
            ),
            intent="safety",
            source="local-lifesync-ai",
            confidence=0.88,
            suggested_actions=actions,
            session_id=session_id,
        )
    if intent == "education":
        return AIChatResponse(
            reply=(
                "For effective learning, try breaking your goal into 25-minute Pomodoro blocks with active recall. "
                "You can browse curated guides and save personal study tasks on the Education page."
            ),
            intent="education",
            source="local-lifesync-ai",
            confidence=0.84,
            suggested_actions=actions,
            session_id=session_id,
        )
    if intent == "health":
        return AIChatResponse(
            reply=(
                "Focus on steady hydration, 7-9 hours of sleep, and gentle movement. "
                "Use the Health page to log daily wellness check-ins, run a non-diagnostic symptom guide, "
                "or locate local community clinics."
            ),
            intent="health",
            source="local-lifesync-ai",
            confidence=0.84,
            suggested_actions=actions,
            disclaimer="Educational wellness guidance only — consult a qualified clinician for medical advice.",
            session_id=session_id,
        )

    # General everyday organization / planning / fallback
    return AIChatResponse(
        reply=(
            f"Here is a practical way to approach \"{clean_msg}\":\n"
            "1. Clarify the single next concrete step you can finish in 15 minutes.\n"
            "2. Check if it connects to Health, Education, Safety, Community, or Emergency resources.\n"
            "3. Save key items in your LifeSync Profile or Study Plan so nothing gets lost.\n\n"
            "Ask a more specific question (for example: 'How do I spot a phishing SMS?', "
            "'Give me a 50/30/20 budget overview', or 'First aid for burns') for tailored steps."
        ),
        intent="general",
        source="local-lifesync-ai",
        confidence=0.72,
        suggested_actions=[
            SuggestedAction(label="Safety Checker", route="/safety"),
            SuggestedAction(label="Education Resources", route="/education"),
            SuggestedAction(label="Health Check-In", route="/health"),
        ],
        session_id=session_id,
    )
