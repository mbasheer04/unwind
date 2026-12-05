"""Setup "What I heard": first-recording transcript -> chips, via the engine's LLM.

Uses the same OpenAI client and model as llm.py (OPENAI_API_KEY / OPENAI_MODEL).
"""
import json

from app.engine import llm
from app.models import ContextCard, ContextRequest

MAX_CHIPS = 4
MAX_CHIP_LEN = 40

_SYSTEM = (
    "You help set up Unwind, a stress-relief app. The person just described what's going on, "
    "in their own words (a speech transcript, may be messy). Extract:\n"
    f"- context: up to {MAX_CHIPS} short phrases (2-6 words, under {MAX_CHIP_LEN} characters) about "
    "what's going on for them, in plain words close to theirs, e.g. 'Breakup, 12 days ago', "
    "'Nights are hardest', 'Not sleeping'. Only what they actually said; never guess or diagnose.\n"
    "- friends: first names or nicknames of people they mention as supportive (friends, family). "
    "Never include the person who hurt them or an ex: they are only ever 'them'.\n"
    "- helps: which of the given help_options they said help them. Only exact items from that list.\n"
    "Empty lists are fine. Reply only with JSON: "
    '{"context": [...], "friends": [...], "helps": [...]}'
)


class ContextError(RuntimeError):
    pass


def _clean(items, limit: int) -> list:
    out = []
    for x in items if isinstance(items, list) else []:
        if isinstance(x, str) and x.strip() and x.strip()[:MAX_CHIP_LEN] not in out:
            out.append(x.strip()[:MAX_CHIP_LEN])
    return out[:limit]


def extract(req: ContextRequest) -> ContextCard:
    transcript = req.transcript.strip()
    if not transcript:
        return ContextCard()
    try:
        resp = llm._get_client().chat.completions.create(
            model=llm.MODEL,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _SYSTEM},
                {"role": "user", "content": json.dumps({"transcript": transcript, "help_options": req.help_options})},
            ],
            temperature=0.2,
            max_tokens=200,
        )
        data = json.loads(resp.choices[0].message.content or "{}")
    except Exception as e:  # missing key, timeout, bad JSON...
        raise ContextError(f"{type(e).__name__}: {e}") from e

    allowed = set(req.help_options)
    return ContextCard(
        context=_clean(data.get("context"), MAX_CHIPS),
        friends=_clean(data.get("friends"), 6),
        helps=[h for h in _clean(data.get("helps"), len(allowed) or 1) if h in allowed],
    )
