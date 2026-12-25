import asyncio
import logging

import httpx
from google import genai
from google.genai import types

from app.ai.fallback import generate_local_reply
from app.core.config import settings
from app.schemas.ai import AIChatResponse, SuggestedAction

logger = logging.getLogger(__name__)

SYSTEM_INSTRUCTION = (
    "You are LifeSync AI, a concise, helpful, privacy-conscious everyday life "
    "assistant covering health guidance (non-diagnostic), education, safety, "
    "civic community help, and emergency preparedness."
)
EXTERNAL_TIMEOUT_SECONDS = 10.0


async def _call_gemini(message: str) -> str | None:
    """Call Google's Gemini API using the official google-genai SDK and return response text or None."""
    gemini_key = settings.GEMINI_API_KEY.strip()
    if not gemini_key:
        return None
    try:
        client = genai.Client(
            api_key=gemini_key,
            http_options=types.HttpOptions(timeout=int(EXTERNAL_TIMEOUT_SECONDS * 1000)),
        )
        async with client.aio as aclient:
            resp = await asyncio.wait_for(
                aclient.models.generate_content(
                    model=settings.GEMINI_MODEL,
                    contents=message,
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_INSTRUCTION,
                        temperature=0.4,
                        max_output_tokens=350,
                    ),
                ),
                timeout=EXTERNAL_TIMEOUT_SECONDS,
            )
        text = (resp.text or "").strip() if resp else ""
        return text or None
    except Exception:
        logger.exception("Gemini API call failed")
        return None


async def _call_openai(message: str) -> str | None:
    """Call the OpenAI-compatible API and return the response text, or None on failure."""
    openai_key = settings.OPENAI_API_KEY.strip()
    if not openai_key:
        return None
    try:
        async with httpx.AsyncClient(timeout=EXTERNAL_TIMEOUT_SECONDS) as client:
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {openai_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.OPENAI_MODEL,
                    "messages": [
                        {"role": "system", "content": SYSTEM_INSTRUCTION},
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
                    return text
        return None
    except Exception:
        logger.exception("OpenAI API call failed")
        return None


def _build_external_response(
    text: str,
    source: str,
    local_response: AIChatResponse,
    session_id: str,
) -> AIChatResponse:
    """Build an AIChatResponse using external LLM text while preserving local intent metadata."""
    return AIChatResponse(
        reply=text,
        intent=local_response.intent,
        source=source,
        confidence=0.95,
        suggested_actions=local_response.suggested_actions
        or [SuggestedAction(label="Dashboard", route="/dashboard")],
        disclaimer=local_response.disclaimer,
        session_id=session_id,
    )


async def get_assistant_reply(message: str, session_id: str = "default") -> AIChatResponse:
    """Generate an assistant reply with priority:
    1. Gemini API when configured and available.
    2. OpenAI integration if Gemini is unavailable and OpenAI is configured.
    3. Local AI engine as the final fallback.
    """
    local_response = generate_local_reply(message, session_id=session_id)

    # 1. Try Gemini API first
    if settings.GEMINI_API_KEY.strip():
        gemini_text = await _call_gemini(message)
        if gemini_text:
            return _build_external_response(
                gemini_text,
                f"external:{settings.GEMINI_MODEL}",
                local_response,
                session_id,
            )

    # 2. Fall back to OpenAI if configured
    if settings.OPENAI_API_KEY.strip():
        openai_text = await _call_openai(message)
        if openai_text:
            return _build_external_response(
                openai_text,
                f"external:{settings.OPENAI_MODEL}",
                local_response,
                session_id,
            )

    # 3. Final fallback: local AI engine
    return local_response
