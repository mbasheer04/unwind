"""LLM layer for the engine (Gemini). Not wired in yet.

Idea: rules.py picks the activity and cue; Gemini writes `message` from the
snapshot, trigger, transcript and tone tags. See app/voice.py for how to call
Gemini over REST with httpx and get JSON back (responseSchema). Key:
GEMINI_API_KEY from the env, never committed.
"""
