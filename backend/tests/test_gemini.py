import asyncio
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import httpx
from google.genai import errors as genai_errors

from app.ai import assistant
from app.core.config import settings


def _mock_genai_client(generate_side_effect=None, response_text="Gemini test reply"):
    """Create a mock google.genai.Client supporting `async with client.aio as aclient`."""
    aclient = MagicMock()
    if generate_side_effect is not None:
        aclient.models.generate_content = AsyncMock(side_effect=generate_side_effect)
    else:
        aclient.models.generate_content = AsyncMock(
            return_value=SimpleNamespace(text=response_text)
        )

    aio_ctx = MagicMock()
    aio_ctx.__aenter__ = AsyncMock(return_value=aclient)
    aio_ctx.__aexit__ = AsyncMock(return_value=False)

    client = MagicMock()
    client.aio = aio_ctx
    return client, aclient


class TestGeminiIntegration(unittest.IsolatedAsyncioTestCase):
    async def test_gemini_success(self):
        client, aclient = _mock_genai_client(response_text="  Drink water and rest well.  ")
        with (
            patch.object(settings, "GEMINI_API_KEY", "fake-gemini-key"),
            patch.object(settings, "OPENAI_API_KEY", "fake-openai-key"),
            patch("app.ai.assistant.genai.Client", return_value=client) as mock_client_cls,
            patch("app.ai.assistant._call_openai", new_callable=AsyncMock) as mock_openai,
        ):
            res = await assistant.get_assistant_reply("Tips for better sleep", session_id="s1")

        self.assertEqual(res.reply, "Drink water and rest well.")
        self.assertEqual(res.source, f"external:{settings.GEMINI_MODEL}")
        self.assertEqual(res.session_id, "s1")
        self.assertEqual(res.confidence, 0.95)
        mock_client_cls.assert_called_once()
        aclient.models.generate_content.assert_awaited_once()
        mock_openai.assert_not_awaited()

    async def test_missing_api_key_skips_gemini(self):
        with (
            patch.object(settings, "GEMINI_API_KEY", ""),
            patch.object(settings, "OPENAI_API_KEY", ""),
            patch("app.ai.assistant.genai.Client") as mock_client_cls,
        ):
            direct = await assistant._call_gemini("Hello")
            reply = await assistant.get_assistant_reply("How do I spot a phishing SMS?", session_id="s2")

        self.assertIsNone(direct)
        self.assertEqual(reply.source, "local-lifesync-ai")
        mock_client_cls.assert_not_called()

    async def test_invalid_api_key_returns_none_and_falls_back(self):
        invalid_key_err = genai_errors.ClientError(
            400,
            {"error": {"message": "API key not valid", "status": "INVALID_ARGUMENT"}},
        )
        client, _ = _mock_genai_client(generate_side_effect=invalid_key_err)
        with (
            patch.object(settings, "GEMINI_API_KEY", "invalid-key"),
            patch.object(settings, "OPENAI_API_KEY", ""),
            patch("app.ai.assistant.genai.Client", return_value=client),
        ):
            direct = await assistant._call_gemini("Hello")
            reply = await assistant.get_assistant_reply("How do I spot a phishing link?", session_id="s3")

        self.assertIsNone(direct)
        self.assertEqual(reply.source, "local-lifesync-ai")
        self.assertEqual(reply.intent, "safety")

    async def test_api_failure_and_empty_response_fall_back(self):
        client_err, _ = _mock_genai_client(generate_side_effect=RuntimeError("Upstream 503"))
        with (
            patch.object(settings, "GEMINI_API_KEY", "fake-key"),
            patch.object(settings, "OPENAI_API_KEY", ""),
            patch("app.ai.assistant.genai.Client", return_value=client_err),
        ):
            self.assertIsNone(await assistant._call_gemini("Hello"))

        client_empty, _ = _mock_genai_client(response_text="   ")
        with (
            patch.object(settings, "GEMINI_API_KEY", "fake-key"),
            patch.object(settings, "OPENAI_API_KEY", ""),
            patch("app.ai.assistant.genai.Client", return_value=client_empty),
        ):
            self.assertIsNone(await assistant._call_gemini("Hello"))
            reply = await assistant.get_assistant_reply("Budgeting overview", session_id="s4")
            self.assertEqual(reply.source, "local-lifesync-ai")

    async def test_timeout_falls_back(self):
        for timeout_exc in (asyncio.TimeoutError(), httpx.TimeoutException("timed out")):
            client, _ = _mock_genai_client(generate_side_effect=timeout_exc)
            with (
                patch.object(settings, "GEMINI_API_KEY", "fake-key"),
                patch.object(settings, "OPENAI_API_KEY", ""),
                patch("app.ai.assistant.genai.Client", return_value=client),
            ):
                direct = await assistant._call_gemini("Hello")
                reply = await assistant.get_assistant_reply("First aid for minor burn", session_id="s5")

            self.assertIsNone(direct)
            self.assertEqual(reply.source, "local-lifesync-ai")

    async def test_openai_fallback_when_gemini_fails(self):
        client, _ = _mock_genai_client(generate_side_effect=RuntimeError("Gemini down"))
        mock_http_response = MagicMock()
        mock_http_response.status_code = 200
        mock_http_response.json.return_value = {
            "choices": [{"message": {"content": "OpenAI fallback answer."}}]
        }
        mock_async_client = MagicMock()
        mock_async_client.__aenter__ = AsyncMock(return_value=mock_async_client)
        mock_async_client.__aexit__ = AsyncMock(return_value=False)
        mock_async_client.post = AsyncMock(return_value=mock_http_response)

        with (
            patch.object(settings, "GEMINI_API_KEY", "fake-gemini-key"),
            patch.object(settings, "OPENAI_API_KEY", "fake-openai-key"),
            patch("app.ai.assistant.genai.Client", return_value=client),
            patch("app.ai.assistant.httpx.AsyncClient", return_value=mock_async_client),
        ):
            reply = await assistant.get_assistant_reply("How do I report a pothole?", session_id="s6")

        self.assertEqual(reply.reply, "OpenAI fallback answer.")
        self.assertEqual(reply.source, f"external:{settings.OPENAI_MODEL}")
        self.assertEqual(reply.intent, "community")
        mock_async_client.post.assert_awaited_once()

    async def test_local_ai_fallback_when_both_external_providers_fail(self):
        client, _ = _mock_genai_client(generate_side_effect=RuntimeError("Gemini down"))
        mock_async_client = MagicMock()
        mock_async_client.__aenter__ = AsyncMock(return_value=mock_async_client)
        mock_async_client.__aexit__ = AsyncMock(return_value=False)
        mock_async_client.post = AsyncMock(side_effect=httpx.ConnectError("OpenAI unreachable"))

        with (
            patch.object(settings, "GEMINI_API_KEY", "fake-gemini-key"),
            patch.object(settings, "OPENAI_API_KEY", "fake-openai-key"),
            patch("app.ai.assistant.genai.Client", return_value=client),
            patch("app.ai.assistant.httpx.AsyncClient", return_value=mock_async_client),
        ):
            reply = await assistant.get_assistant_reply("How do I tell if a bank SMS is a phishing scam?", session_id="s7")

        self.assertEqual(reply.source, "local-lifesync-ai")
        self.assertEqual(reply.intent, "safety")
        self.assertTrue(len(reply.reply) > 20)


if __name__ == "__main__":
    unittest.main()
