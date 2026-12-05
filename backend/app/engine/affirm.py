"""Words for right now: short first-person affirmations that fit what the person said.

Uses the same OpenAI client and model as llm.py.
"""
import json

from app.engine import llm
from app.models import AffirmRequest, Affirmations

COUNT = 5
MAX_LEN = 70

_SYSTEM = (
    "You write affirmations for Unwind, a stress-relief app. Given what the person said and a few "
    f"notes about their situation, write {COUNT} short affirmations they can say out loud. "
    "First person ('I ...'), present tense, under 10 words each, warm and believable, not cheesy. "
    "Speak to what they're going through without repeating private details or naming anyone. "
    "No medical claims. Reply only with JSON: {\"affirmations\": [...]}"
)


class AffirmError(RuntimeError):
    pass


def write(req: AffirmRequest) -> Affirmations:
    if not req.transcript.strip() and not req.context:
        return Affirmations(affirmations=[])
    try:
        resp = llm._get_client().chat.completions.create(
            model=llm.MODEL,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _SYSTEM},
                {"role": "user", "content": json.dumps({"they_said": req.transcript.strip(), "notes": req.context})},
            ],
            temperature=0.7,
            max_tokens=250,
        )
        data = json.loads(resp.choices[0].message.content or "{}")
    except Exception as e:  # missing key, timeout, bad JSON...
        raise AffirmError(f"{type(e).__name__}: {e}") from e

    items = data.get("affirmations") if isinstance(data, dict) else None
    out = []
    for a in items if isinstance(items, list) else []:
        if isinstance(a, str) and a.strip() and a.strip() not in out:
            out.append(a.strip()[:MAX_LEN])
    return Affirmations(affirmations=out[:COUNT])
