# Engine handoff

Context for whoever (human or agent) builds the feel-better engine. This summarizes the planning conversation and the scaffold that exists today. Read this, then `app/models.py`, then `app/engine/`.

## The product

Unwind is a hackathon mobile app. It notices stress, works out why, walks the person through one thing that helps, then learns what works for them.

The flow, from the original design diagram:

1. **Signals in**
   - **Wearable**: *what* is happening (HR, HRV, sleep). Mocked in the frontend; no real wearable API.
   - **Voice**: *why* (words + tone).
   - **History**: what has helped this person before.
2. **Context card + snapshot**: who you are, right now. Built from the signals and sent to the engine.
3. **Triggers** into the engine:
   - **Proactive**: body spike or late night (detected by the app).
   - **Reactive**: the user taps "I'm not ok".
4. **Feel-better engine** (rules + LLM) picks one of two paths:
   - **Talk it out**: unsent letter, reframe, message a friend.
   - **Let it out**: scream, sing, breathe.
5. **One small cue** afterwards: walk, water, call, sleep.
6. **Check and learn**: HR (and voice/mood) before vs after. Results feed back into History.

## Decisions already made

- **One repo, two folders**: `frontend/` (Expo / React Native) and `backend/` (Python). No shared-types folder.
- **Engine language: Python**, served by **FastAPI**. Pydantic models in `app/models.py` are the contract; FastAPI publishes it at `/docs` and `/openapi.json`.
- **The engine lives in the backend, not in the app**: the LLM API key can't ship in a mobile app, and history needs a home.
- **Routes stay thin.** `app/routes.py` only validates, calls the engine and stores. All logic goes in `app/engine/`.
- **The mock wearable lives in the frontend.** The app sends snapshots to `/plan` the way a real wearable integration would. The demo "trigger a spike" control is local to the phone.
- **AI providers**: Gemini for voice transcription (`GEMINI_API_KEY`), OpenAI for the engine's LLM (`OPENAI_API_KEY`, optional `OPENAI_MODEL`). Both live in `backend/.env`.
- **Voice calls Gemini over REST with httpx** (`app/voice.py`). The `google-genai` SDK fails to import on the team's Python 3.9 / Windows setup (cryptography DLL error). Upgrading to Python 3.11+ would likely fix it if you'd rather use the SDK.
- **The frontend has a stub engine** (`frontend/src/api/engine.ts`) and only calls the backend when `EXPO_PUBLIC_API_URL` is set, so frontend and engine work don't block each other.

## What exists now

```
backend/app/
  main.py          FastAPI app, wide-open CORS
  routes.py        GET /health, POST /plan, POST /outcome, GET /history/{user_id}
  models.py        THE CONTRACT: request/response shapes
  store.py         outcomes in data/outcomes.json; per-activity avg HR drop
  voice.py         POST /voice: audio -> gemini-3.5-transcribe -> { transcript (verbatim) }
  engine/
    __init__.py    decide(req, scores) -> Plan, learn(outcome) -> None   <- the only entry points
    rules.py       working stub rules (see below)
    llm.py         empty placeholder
```

The stub rules in `rules.py`:
- Late night (trigger or local hour 23:00 to 05:00): breathe, cue sleep.
- HR spike: breathe, cue walk.
- Voice transcript present: reframe, cue water.
- Otherwise: unsent letter, cue call.
- Then it overrides the activity with the one that has the best average HR drop, once an activity has 2 or more tries with a positive drop (not for late night).
- `path` is `let_out` for scream/sing/breathe, else `talk`.

All endpoints were tested over HTTP and work, including the learning override.

## The contract (summary; `models.py` is authoritative)

- `POST /plan`: `PlanRequest` → `Plan`
  - `PlanRequest = { user_id, snapshot, trigger, voice? }`
  - `snapshot = { samples: [{ts, hr, hrv}] (last ~60, 1/sec), baseline: {resting_hr, hrv}, sleep?: {hours, quality 0..1}, local_time }`
  - `trigger = { type: proactive|reactive, reason: hr_spike|late_night|user_tap }`
  - `voice = { transcript, tone_tags: [str] }`. Sent when the person used "Talk to me". The transcript is verbatim (fillers kept). **Tone is the engine's job**: `/voice` only transcribes, and `tone_tags` is always empty. The engine model should judge tone itself. The voice part of the contract is expected to change for that; coordinate with the frontend dev.
- `POST /context`: `{ transcript, help_options }` → `{ context, friends, helps }`. Setup's "What I heard" chips, pulled from the first recording by `engine.heard()` (`engine/context.py`, same OpenAI client as `llm.py`). The prompt tells it never to include the ex's name (an instruction, not a guarantee); `helps` is filtered to `help_options`. 502 if the LLM is unavailable.
- `POST /voice`: multipart `audio` file → `Voice`. The app calls this first, then passes the result into `/plan`.
  - `Plan = { id, path: talk|let_out, activity, message, cue }`
  - `activity`: `unsent_letter | reframe | message_friend | scream | sing | breathe`
  - `cue`: `walk | water | call | sleep`
- `POST /outcome`: `{ user_id, plan_id, activity, before: {hr, mood?}, after: {hr, mood?}, helped? }` → 204
- `GET /history/{user_id}`: `{ user_id, scores: [{activity, tries, avg_hr_drop}] }`

## Rules for working on the engine

- **Keep `decide(req, scores) -> Plan` and `learn(outcome) -> None` stable.** Change anything behind them freely.
- **If you change a shape in `models.py`, tell the frontend dev.** `frontend/src/api/types.ts` is a hand-written mirror and must be updated to match. Prefer adding optional fields over renaming or removing existing ones.
- **Python is 3.9 on the dev machine.** Use `Optional[...]` / `List[...]`, not `X | None` or `list[...]` in Pydantic models.
- **API keys come from env vars** in `backend/.env` (gitignored): `OPENAI_API_KEY` for the engine, `GEMINI_API_KEY` for voice. Never commit them.
- **The LLM must not be able to break the response.** Validate its output into `Plan` and fall back to `rules.py` if the call fails or returns something invalid; a stressed person staring at a spinner is the worst outcome. Keep latency low.
- Keep it hackathon-sized: a JSON file store is fine and real ML isn't needed.

## Suggested next steps

1. **LLM-written `message`**: rules pick activity and cue; the LLM writes a short, warm message from the snapshot, trigger, transcript and history. Fall back to the canned `MESSAGES` in `rules.py`.
2. **Optionally let the LLM choose the activity** when there's a transcript (talk vs let out), constrained to the enums.
3. **Transcription is done** (`/voice` with gemini-3.5-transcribe). Use `voice.transcript` in `decide()`, and have the engine model judge tone, e.g. to choose talk vs let out.
4. **Learning**: the per-activity average HR drop is enough. Possibly weight in `helped` and mood, and use `learn()` for anything beyond the averages in `store.py`.
5. Safety: if a transcript suggests the person may be in danger or crisis, the engine should not just suggest a breathing exercise. Return a message that points to real help (crisis line / trusted person). Consider adding a field for this, coordinated with the frontend.

## Run and test

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Open http://localhost:8000/docs to try requests. Example:

```bash
curl -X POST http://localhost:8000/plan -H "Content-Type: application/json" -d '{
  "user_id": "t",
  "snapshot": {
    "samples": [{"ts": "2026-12-05T12:00:00", "hr": 110, "hrv": 22}],
    "baseline": {"resting_hr": 64, "hrv": 55},
    "sleep": {"hours": 6, "quality": 0.5},
    "local_time": "2026-12-05T12:00:00"
  },
  "trigger": {"type": "reactive", "reason": "user_tap"}
}'
```

`data/outcomes.json` is created on the first `/outcome` call; delete it to reset history.

**Networking note:** the hackathon Wi-Fi seems to block phone-to-laptop traffic (Expo Go couldn't reach Metro on the LAN). The phone probably won't reach `http://<laptop-ip>:8000` either, so for the demo expose the backend with a tunnel (e.g. `ngrok http 8000`) and set `EXPO_PUBLIC_API_URL` in `frontend/.env.local` to the tunnel URL.
