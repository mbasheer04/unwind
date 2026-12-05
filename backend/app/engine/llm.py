"""LLM layer for the engine.

rules.py picks the activity and cue; the LLM writes `message` from the
snapshot, trigger and transcript. Any failure returns None so the caller
falls back to the canned rules message.

"""
import json
import os
from pathlib import Path as FsPath
from typing import List, Optional

from dotenv import load_dotenv

from app.models import ActivityScore, Plan, PlanRequest

# backend/.env, resolved from this file so it works whatever the cwd is.
_ENV_PATH = FsPath(__file__).resolve().parents[2] / ".env"
load_dotenv(_ENV_PATH)

TIMEOUT_S = 5.0
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

_client = None
_sentiment = None


def sentiment(text: str) -> Optional[dict]:
    """Local sentiment of a transcript (VADER: offline, no API key, English only).

    Returns {"label", "score"}: score is -1 (very negative) .. 1 (very positive).
    Returns None if the text is empty or VADER is unavailable, so the engine
    simply carries on without it. Non-English text scores neutral.
    """
    global _sentiment
    text = (text or "").strip()
    if not text:
        return None
    try:
        if _sentiment is None:
            from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

            _sentiment = SentimentIntensityAnalyzer()
        score = _sentiment.polarity_scores(text)["compound"]
    except Exception as e:  # never break the plan over sentiment
        print("[llm.sentiment] %s: %s" % (type(e).__name__, e))
        return None
    if score <= -0.55:
        label = "very_negative"
    elif score <= -0.05:
        label = "negative"
    elif score >= 0.55:
        label = "very_positive"
    elif score >= 0.05:
        label = "positive"
    else:
        label = "neutral"
    return {"label": label, "score": round(score, 2)}


def _get_client():
    global _client
    if _client is None:
        from openai import OpenAI

        key = os.getenv("OPENAI_API_KEY")
        if not key:
            raise RuntimeError("OPENAI_API_KEY not set (looked in %s)" % _ENV_PATH)
        _client = OpenAI(api_key=key, timeout=TIMEOUT_S, max_retries=0)
    return _client


def _context(req: PlanRequest, plan: Plan, scores: List[ActivityScore]) -> dict:
    snap = req.snapshot
    hr = snap.samples[-1].hr if snap.samples else None
    ctx = {
        "current_hr": hr,
        "resting_hr": snap.baseline.resting_hr,
        "hr_above_resting": round(hr - snap.baseline.resting_hr, 1) if hr is not None else None,
        "local_time": snap.local_time.strftime("%H:%M"),
        "trigger_reason": req.trigger.reason.value,
        "chosen_activity": plan.activity.value,
        "chosen_cue": plan.cue.value,
    }
    if snap.sleep:
        ctx["sleep_hours"] = snap.sleep.hours
        ctx["sleep_quality_0_to_1"] = snap.sleep.quality
    if req.voice and req.voice.transcript.strip():
        ctx["transcript"] = req.voice.transcript.strip()
        if req.voice.tone_tags:
            ctx["tone_tags"] = req.voice.tone_tags
        sent = sentiment(req.voice.transcript)
        if sent:
            ctx["transcript_sentiment"] = sent["label"]
            ctx["transcript_sentiment_score_minus1_to_1"] = sent["score"]
    past = [s for s in scores if s.activity == plan.activity]
    if past:
        ctx["past_avg_hr_drop_for_this_activity"] = round(past[0].avg_hr_drop, 1)
        ctx["past_tries_for_this_activity"] = past[0].tries
    return ctx


_SYSTEM = (
    "You are Unwind, a warm, calm companion in a stress-relief app. "
    "Write a short message to the person (max 2 sentences, second person, "
    "plain and kind). Acknowledge what they are feeling using the context, "
    "then invite them into the chosen activity. No medical advice, no "
    "diagnoses, no numbers unless helpful. "
    "If transcript_sentiment is negative, be gentler and name the feeling; "
    "if positive, do not assume they are distressed. "
    'Reply only with JSON: {"message": "..."}'
)


def write_message(req: PlanRequest, plan: Plan, scores: List[ActivityScore]) -> Optional[str]:
    """Return an LLM-written message for this plan, or None on any failure."""
    try:
        resp = _get_client().chat.completions.create(
            model=MODEL,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _SYSTEM},
                {"role": "user", "content": json.dumps(_context(req, plan, scores))},
            ],
            temperature=0.7,
            max_tokens=120,
        )
        data = json.loads(resp.choices[0].message.content or "")
        msg = data.get("message") if isinstance(data, dict) else None
        if not isinstance(msg, str) or not msg.strip():
            return None
        return msg.strip()
    except Exception as e:  # never surface errors to the user
        print("[llm.write_message] %s: %s" % (type(e).__name__, e))  # TEMP debug
        return None
