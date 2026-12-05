# Unwind

Notices stress from your body (wearable), works out why (voice), and walks you through one small thing that helps, then learns what works for you.

```
frontend/   Expo / React Native app: dashboard, mock wearable, activity flows
backend/    FastAPI: API routes + the feel-better engine
```

## Run the backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

API docs (the contract): http://localhost:8000/docs

## Run the frontend

```powershell
cd frontend
npm install
npx expo start
```

Scan the QR code with Expo Go. With no backend configured, the app uses a local **stub engine**. To use the real backend, create `frontend/.env.local`:

```
EXPO_PUBLIC_API_URL=http://<your-laptop-LAN-IP>:8000
```

(`localhost` won't work from a phone; use the laptop's LAN IP, or a tunnel like ngrok.) Restart `expo start` after changing it.

**Demo controls:** long-press the stress score to switch the mock wearable between `calm`, `stress_spike`, `late_night_restless` and `poor_sleep`. `stress_spike` ramps HR up over a few seconds and fires the proactive nudge.

## The contract

| Endpoint | In | Out |
| --- | --- | --- |
| `POST /plan` | `PlanRequest` (snapshot, trigger, optional voice) | `Plan` (path, activity, message, cue) |
| `POST /outcome` | `Outcome` (before/after HR, helped?) | 204 |
| `GET /history/{user_id}` | | `History` (per-activity scores) |

Shapes live in `backend/app/models.py`, mirrored by hand in `frontend/src/api/types.ts`. Change one, change the other.

## Who owns what

- **Engine**: `backend/app/engine/`. The routes only call `engine.decide(req, scores)` and `engine.learn(outcome)`. Keep those signatures and change everything behind them. `rules.py` is a working stub; `llm.py` is where the LLM goes (API key from an env var, never committed).
- **Frontend**: `frontend/src/`
  - `wearable/mock.ts`: scenario-driven fake wearable behind a `WearableSource` interface
  - `api/engine.ts`: `EngineClient` with HTTP and stub versions
  - `state/store.ts`: sample window, current plan
  - `app/index.tsx`: dashboard; `app/plan.tsx`: plan screen (activity flows still TODO)
