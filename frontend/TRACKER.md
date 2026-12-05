# Unwind frontend: build tracker (Expo / React Native)

Source of truth for design: the "Unwind – clickable prototype" canvas (18 screens, 2 shared components).
Stack: Expo SDK 58, React Native 0.88, expo-router (routes in `src/app/`), react-native-svg, Zustand persisted to AsyncStorage (key `unwind.v1`), DM Sans + Fraunces via `@expo-google-fonts`.
Scope: frontend only. All audio, health and AI output sits behind `src/services/` (see Backend seams).

Run it:

```
cd frontend
npm install
npx expo start        # press w for web (phone-framed), or scan the QR in Expo Go
```

Checks: `npx tsc --noEmit`, `npx expo lint`, `npx expo install --check` all pass.

## Screens

| # | Screen | Route | Screen file | Flow out |
|---|--------|-------|-------------|----------|
| 1 | Splash | `/` | `Splash.tsx` | Let's begin → `/why`; account → `/signin`; crisis link → `/crisis` |
| 1b | Sign in (added) | `/signin` | `SignIn.tsx` | email → 6 digit code → `/today` |
| 2 | Why are you here | `/why` | `Why.tsx` | Continue / Skip → `/first-recording` |
| 3 | First recording | `/first-recording` | `FirstRecording.tsx` | Done → `/heard`; "I'd rather type" swaps to a text field |
| 4 | What I heard | `/heard` | `ContextCard.tsx` | edit/remove chips, add friend sheet; → `/health` |
| 5 | Connect health data | `/health` | `HealthConnect.tsx` | Connect / Do later → `/today` |
| 6 | Today | `/today` | `Home.tsx` | bell → `/nudge`; person → `/settings`; vent, rehearse, affirm, crisis |
| 7 | Proactive nudge | `/nudge` | `Nudge.tsx` | Say it out loud → `/vent`; breathe/words → `/affirm`; Not now → `/today` |
| 8 | Words and breathing | `/affirm?mode=words\|breathe` | `Affirm.tsx` | better → `/cue`; talk instead → `/vent` |
| 9 | Let it out | `/unsent` | `Unsent.tsx` | burn → `/cue`; song → `/outlet/song`; ping sheet → `/cue`; outlets → `/outlet/:kind` |
| 9b | Outlets (added) | `/outlet/scream\|sing\|song\|hum` | `Outlet.tsx` | → `/cue` |
| 10 | Did that help | `/cue` | `CueCheck.tsx` | wind-down → `/today`; patterns → `/patterns`; "Not really" → `/crisis` |
| 11 | Quick vent (floating mic) | `/vent` | `QuickVent.tsx` | burn / keep feeling → `/feelings`; words → `/affirm`; from debrief returns to `/debrief` |
| 12 | Heartbreak mode | `/heartbreak` | `Heartbreak.tsx` | start → `/rehearsal`; real one → `/live` |
| 13 | Rehearsal | `/rehearsal` | `Rehearsal.tsx` | flood → 60s pause → run 2 → `/scorecard` |
| 14 | Run 1 vs run 2 | `/scorecard` | `Scorecard.tsx` | real one → `/live`; run again → `/rehearsal` |
| 15 | Real conversation | `/live` | `LiveCapture.tsx` | pre-call consent, live tracking, end → `/debrief` |
| 16 | Debrief | `/debrief` | `Debrief.tsx` | "Tell me" → `/vent` (returns here); save / skip → `/feelings` |
| 17 | How you've been feeling | `/feelings` | `Feelings.tsx` | → `/patterns` |
| 18 | Patterns | `/patterns` | `Patterns.tsx` | → `/settings` |
| + | Settings (added) | `/settings` | `Settings.tsx` | nudges, layers, health, redo setup, delete data, sign out |
| + | Reach a person (added) | `/crisis` | `Crisis.tsx` | back / `/vent` |

All screens live in `src/screens/`. Each route file in `src/app/` is a one-line re-export.
Shared UI in `src/components/unwind/`: `Icon`, `Text` (`T`), `ui` (Btn, Chip, Switch, Seg, Sheet, Field, Card, Panel, toast), `Screen`, `MainLayout` (TabBar + MicFab on 6, 12, 17, 18), `LiveBars`, `anim`.

## Teammates' original code (kept)

- Real voice: `services/audio.ts` is the live `AudioService`. It records with expo-audio (mic levels from metering) and, on stop, sends the clip to the backend's `/voice` (Gemini transcription). No live captions: the transcript arrives after stop (`useRecorder().transcribing` while waiting). Outlets and unsent letters are recorded but never uploaded. Needs `EXPO_PUBLIC_API_URL`; without it, transcription fails with an error instead of faking words.
- Voice is used, not just recorded:
  - Quick vent sends the transcript to `/plan` (`lib/plan.ts`) and shows the engine's message plus a "Try this" button for its activity (`ACTIVITY_ROUTE`). If the engine is unreachable it shows the person's own words back, never an invented summary.
  - What I heard shows the first recording's transcript and asks the engine (`POST /context`) for the "What's going on" chips, plus any friends and helps mentioned. Done once per recording (`contextFor`), so edits stick. If the engine is unreachable, it says so and leaves the chips to the person.
- Old home screen with the wearable and stress engine demo moved to `/engine`. Open it by long-pressing "Unwind prototype 1.0" at the bottom of Settings.
- `src/app/plan.tsx`, `src/api/*`, `src/wearable/mock.ts`, `src/lib/stress.ts`, `src/state/store.ts`, `src/constants/theme.ts` are untouched (only a lint fix in `plan.tsx` and an eslint-disable in `engine.tsx`).

## Flows added beyond the prototype (so nothing dead-ends)

- Sign in for "I already have an account".
- "I'd rather type" on the first recording.
- Edit / remove chips and "Add a friend" on What I heard.
- Record, stop, playback on Let it out; burn animation; "Ping a friend" sheet (sends a heads-up, never the recording).
- Scream jar, Sing it out, Hum or breathe, Turn into a song screens.
- "Not really" on Did that help routes to a person.
- Rehearsal plays a full loop: flood, 60s pause (resume early after 10s), calm run, scorecard.
- Live capture has a pre-call consent step and a "Stop, don't save" exit.
- Debrief "Tell me" round trip through the vent screen.
- Settings, delete-all confirm, sign out, crisis page linked from Splash, Today, Settings, Cue.

## Product rules kept in code

- The other person is never recorded or named.
- "Burn it" stores nothing. "Keep the feeling" saves tone only, no words.
- Max two nudges a day.
- "Ping a friend" sends a heads-up, never a recording.

## Backend seams

`src/services/types.ts` defines the contracts. `src/services/mock.ts` holds the demo implementations.

- `AudioService.start({ purpose, onLevel, onTranscript }) → { stop(), discard() }`: replace with expo-audio plus a speech-to-text API.
- `HealthService.connect(source)` / `snapshot()`: replace with HealthKit / Health Connect.
- Swap in real ones at app start: `setServices({ audio, health })` (`src/services/index.ts`).
- Hooks `useRecorder` and `useSnapshot` are the only way screens reach them.

## Known demo stand-ins

- Speech to text, "What I heard" summaries, "What I'm learning" bullets: static copy.
- Heart rate in Rehearsal, Live and Breathing: scripted.
- Nudge clock fixed at 1:47 Saturday 5 December.
- Sign-in accepts any 6 digits.
- Feelings, Patterns, people, chapter bar: static data in `src/data.ts`.
- Rehearsal "them" lines: scripted text, not AI.

## Verification log

- tsc, expo lint, `expo install --check`: clean.
- Web run-through (phone-framed, port 8081), full path: Splash → Why → First recording → What I heard (add friend) → Health → Today → Heartbreak → Rehearsal → Scorecard → Live (18s call, 2 moments) → Debrief → Tell me → Vent → back to Debrief → Feelings.
- Branches checked: sign-in validation, code step, back; settings switches, name edit, delete confirm → splash; crisis from Settings and back; unsent record/play/ping/burn; four outlets; affirm words and breathe; cue "Not really"; nudge; patterns.
- Not checked: real device (Expo Go / dev build), real microphone, hardware back button, screen readers, notifications.
