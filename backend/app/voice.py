"""Voice -> Voice(transcript), using Gemini over REST (httpx).

GEMINI_MODEL (default gemini-3.5-transcribe) is a speech-to-text model: audio
in, text out, no prompt or JSON mode. Its default mode is verbatim, which
keeps fillers ("um", "I just...") that carry stress signal.

Tone isn't judged here: the engine model works that out. `tone_tags` is
returned empty.

(httpx rather than the google-genai SDK, which doesn't import on Python 3.9 /
Windows.)
"""
import base64
import json
import os

import httpx

from app.models import Voice

API = "https://generativelanguage.googleapis.com/v1beta/models"

# Recorder formats -> MIME types listed in the Gemini transcription docs.
MIME_BY_EXT = {
    "m4a": "audio/m4a",
    "mp4": "audio/m4a",
    "aac": "audio/aac",
    "webm": "audio/webm",
    "wav": "audio/wav",
    "mp3": "audio/mp3",
    "ogg": "audio/ogg",
}


class VoiceError(RuntimeError):
    pass


def guess_mime(filename: str, content_type: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext in MIME_BY_EXT:
        return MIME_BY_EXT[ext]
    if content_type and content_type.startswith("audio/"):
        return content_type
    return "audio/m4a"


def transcribe(audio: bytes, mime_type: str) -> Voice:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise VoiceError("GEMINI_API_KEY is not set (put it in backend/.env)")
    model = os.environ.get("GEMINI_MODEL", "gemini-3.5-transcribe")

    # Audio only: the transcribe model takes no prompt and no JSON config.
    body = {
        "contents": [{
            "parts": [
                {"inline_data": {"mime_type": mime_type, "data": base64.b64encode(audio).decode()}},
            ],
        }],
    }
    try:
        res = httpx.post(
            f"{API}/{model}:generateContent",
            json=body,
            headers={"x-goog-api-key": api_key},
            timeout=60,
        )
    except httpx.HTTPError as e:
        raise VoiceError(f"Gemini request failed: {e}") from e
    if res.status_code != 200:
        raise VoiceError(f"Gemini returned {res.status_code}: {res.text[:300]}")

    try:
        candidate = res.json()["candidates"][0]
    except (KeyError, IndexError, ValueError) as e:
        raise VoiceError(f"Unexpected Gemini response: {res.text[:300]}") from e
    # No "content" with finishReason STOP = no speech heard: an empty transcript, not an error.
    parts = candidate.get("content", {}).get("parts", [])
    transcript = "".join(p.get("text", "") for p in parts).strip()
    if not transcript:
        print(f"[voice] no speech in clip (finishReason={candidate.get('finishReason')!r}, "
              f"usage={res.json().get('usageMetadata', {}).get('promptTokensDetails')})")  # TEMP debug
    return Voice(transcript=transcript)
