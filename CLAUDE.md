@frontend/AGENTS.md
## LLM work plan (owner: LLM dev)

Scope: only backend/app/engine/llm.py, backend/app/engine/__init__.py,
backend/app/engine/rules.py and backend/requirements.txt.
Do NOT add new Pydantic classes, endpoints or files. Do NOT touch frontend/.
Keep decide(req, scores) -> Plan and learn(outcome) -> None unchanged.
Python 3.9 typing (Optional[...], List[...]). API key from backend/.env (OPENAI_API_KEY).
Every LLM call: timeout 5s, JSON output, validate against the enums in models.py,
on ANY error fall back to rules.py. Never show the user an error.

### Step 1 – LLM message
Rules keep choosing activity and cue. In llm.py write one function that takes
req, the rules Plan and scores, and returns a short warm message (max 2 sentences,
second person, no medical advice). Use HR vs resting_hr, sleep, trigger reason,
transcript (if any) and avg_hr_drop from history. decide() uses it, falling back
to the canned MESSAGES in rules.py. Add openai and python-dotenv to requirements.txt.

### Step 2 – Safety
Before any LLM call, check voice.transcript for crisis words (English + Albanian).
If found, skip the LLM and return a Plan with activity=message_friend, cue=call
and a message pointing to real help (trusted person, 112 in Albania,
findahelpline.com). No new fields.

### Step 3 – LLM chooses the activity (only when there is a transcript)
Same single LLM call returns activity + cue + message. Constrain to the enums.
Late night (23:00–05:00): no scream/sing, cue only water or sleep.
Invalid choice -> keep the rules choice.

### Step 4 – Tone tags
If voice has a transcript but empty tone_tags, the same LLM call also derives
1–3 tags (tense, sad, angry, tired, calm) and uses them for the choice.

### Step 5 – Better learning
In learn(), weight helped and mood change together with avg HR drop.
Keep the data/outcomes.json format backward compatible.