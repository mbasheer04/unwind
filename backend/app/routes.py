"""Thin HTTP layer. No logic here: validate, call the engine, store."""
from fastapi import APIRouter, File, HTTPException, UploadFile

from app import engine, store, voice
from app.models import (
    AffirmRequest, Affirmations, ContextCard, ContextRequest, History, Outcome, Plan, PlanRequest, Voice,
)

router = APIRouter()

MAX_AUDIO_BYTES = 15 * 1024 * 1024  # Gemini inline audio limit is ~20 MB per request


@router.get("/health")
def health() -> dict:
    return {"ok": True}


@router.post("/plan", response_model=Plan)
def plan(req: PlanRequest) -> Plan:
    return engine.decide(req, store.scores_for(req.user_id))


@router.post("/context", response_model=ContextCard)
def heard(req: ContextRequest) -> ContextCard:
    """Setup: first-recording transcript -> chips for the What I heard screen."""
    try:
        card = engine.heard(req)
    except engine.ContextError as e:
        print(f"[context] failed: {e}")  # TEMP debug
        raise HTTPException(502, str(e)) from e
    print(f"[context] {card.model_dump()}")  # TEMP debug
    return card


@router.post("/affirmations", response_model=Affirmations)
def affirmations(req: AffirmRequest) -> Affirmations:
    """Words for right now, written from what they said."""
    try:
        out = engine.affirmations(req)
    except engine.AffirmError as e:
        print(f"[affirmations] failed: {e}")  # TEMP debug
        raise HTTPException(502, str(e)) from e
    print(f"[affirmations] {out.affirmations}")  # TEMP debug
    return out


@router.post("/voice", response_model=Voice)
def transcribe(audio: UploadFile = File(...)) -> Voice:
    """Audio clip -> { transcript }. The app passes the result to /plan as `voice`."""
    data = audio.file.read()
    mime = voice.guess_mime(audio.filename or "", audio.content_type or "")
    print(f"[voice] received {len(data)} bytes, filename={audio.filename!r}, "
          f"content_type={audio.content_type!r} -> sending as {mime}")  # TEMP debug
    if not data:
        raise HTTPException(400, "Empty audio file")
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Audio clip too long")
    try:
        result = voice.transcribe(data, mime)
    except voice.VoiceError as e:
        print(f"[voice] failed: {e}")  # TEMP debug
        raise HTTPException(502, str(e)) from e
    print(f"[voice] transcript ({len(result.transcript)} chars): {result.transcript[:80]!r}")  # TEMP debug
    return result


@router.post("/outcome", status_code=204)
def outcome(o: Outcome) -> None:
    store.save_outcome(o)
    engine.learn(o)


@router.get("/history/{user_id}", response_model=History)
def history(user_id: str) -> History:
    return History(user_id=user_id, scores=store.scores_for(user_id))
