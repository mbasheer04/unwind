# Unwind

Unwind is a mental wellbeing app. It reads your heart rate and sleep from your wearable, and when it sees you're stressed it checks in. You say out loud what's wrong, and it gives you one short activity to calm down, like breathing or venting.

Built at Encode Club's 2026 Wellness Hackathon under the Care track.

This repo has the mobile app (`frontend/`, React Native) and the server that powers it (`backend/`, Python).

## Features

- **Proactive nudges** when your heart rate spikes or you're wired late at night
- **Voice first**: talk instead of typing
- **One activity that helps**: unsent letter, scream or sing it out, breathe, affirmations, reach out
- **Learns what works**: compares heart rate before and after, and picks better next time
- **Quick vent, rehearse a talk, patterns, crisis support**

## Design

```
wearable ──► nudge ──► voice ──► Gemini (transcript) ──► engine (rules + OpenAI) ──► activity ──► outcome ──► learns
```

- **Frontend:** Expo / React Native
- **Backend:** FastAPI. Gemini for transcription, OpenAI for the engine, with a rules fallback.
- **Contract:** `backend/app/models.py`, mirrored in `frontend/src/api/types.ts`

## Setup

Copy `backend/.env.example` to `backend/.env` and add your `GEMINI_API_KEY` and `OPENAI_API_KEY`.

## Run

In one terminal, start the backend:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

In another terminal, start the frontend:

```powershell
cd frontend
npm install
npx expo start
```
