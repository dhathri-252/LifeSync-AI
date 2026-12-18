import logging

import httpx
from app.ai.fallback import generate_local_reply
from app.core.config import settings
from app.schemas.ai import AIChatResponse, SuggestedAction

logger = logging.getLogger(__name__)


async def get_assistant_reply(message: str, session_id: str = "default") -> AIChatResponse:
    """
    Generate an everyday assistant reply.
    Uses an external OpenAI-compatible model if OPENAI_API_KEY is configured,
    and seamlessly falls back to the free local NLP/TF-IDF engine on any error or when unconfigured.
    """
    local_response = generate_local_reply(message, session_id=session_id)

    if not settings.OPENAI_API_KEY:
        return local_response

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.OPENAI_MODEL,
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "You are LifeSync AI, a concise, helpful, privacy-conscious everyday life "
                                "assistant covering health guidance (non-diagnostic), education, safety, "
                                "civic community help, and emergency preparedness."
                            ),
                        },
                        {"role": "user", "content": message},
                    ],
                    "temperature": 0.4,
                    "max_tokens": 350,
                },
            )
            if resp.status_code == 200:
                data = resp.json()
                text = data["choices"][0]["message"]["content"].strip()
                if text:
                    return AIChatResponse(
                        reply=text,
                        intent=local_response.intent,
                        source=f"external:{settings.OPENAI_MODEL}",
                        confidence=0.95,
                        suggested_actions=local_response.suggested_actions
                        or [SuggestedAction(label="Dashboard", route="/dashboard")],
                        disclaimer=local_response.disclaimer,
                        session_id=session_id,
                    )
    except Exception:
        logger.exception("External AI request failed; using the local fallback.")

    return local_response
