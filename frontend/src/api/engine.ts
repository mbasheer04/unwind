import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import type { AffirmRequest, Affirmations, ContextCard, ContextRequest, History, Outcome, Plan, PlanRequest, Voice } from './types';

/** Debug logging for the voice pipeline. Shows in the Metro terminal / browser console. */
export const log = (...args: unknown[]) => console.log('[voice]', ...args);

/** Everything the app needs from the feel-better engine. */
export interface EngineClient {
  plan(req: PlanRequest): Promise<Plan>;
  outcome(o: Outcome): Promise<void>;
  history(userId: string): Promise<History>;
  /** Recorded clip (local file uri) -> transcript + tone tags. */
  voice(uri: string): Promise<Voice>;
  /** Setup: first-recording transcript -> "What I heard" chips. */
  context(req: ContextRequest): Promise<ContextCard>;
  /** Words for right now, from what they said. */
  affirmations(req: AffirmRequest): Promise<Affirmations>;
}

/** Talks to the FastAPI backend. */
export function httpEngine(baseUrl: string): EngineClient {
  async function call<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`${path} failed: ${res.status} ${await res.text()}`);
    return (res.status === 204 ? undefined : await res.json()) as T;
  }
  return {
    plan: (req) => call('/plan', { method: 'POST', body: JSON.stringify(req) }),
    outcome: (o) => call('/outcome', { method: 'POST', body: JSON.stringify(o) }),
    history: (id) => call(`/history/${encodeURIComponent(id)}`),
    async affirmations(req) {
      const out = await call<Affirmations>('/affirmations', { method: 'POST', body: JSON.stringify(req) });
      log('affirmations', out);
      return out;
    },
    async context(req) {
      log('POST /context', { chars: req.transcript.length });
      const card = await call<ContextCard>('/context', { method: 'POST', body: JSON.stringify(req) });
      log('context', card);
      return card;
    },
    async voice(uri) {
      const url = `${baseUrl}/voice`;
      const form = new FormData();
      if (Platform.OS === 'web') {
        const blob = await (await fetch(uri)).blob();
        log('web blob', { uri, size: blob.size, type: blob.type });
        form.append('audio', blob, 'voice.webm');
      } else {
        // Expo's fetch only accepts Blob-like parts (not RN's { uri, name, type }).
        // expo-file-system's File implements Blob and reads the recording from disk.
        const file = new File(uri);
        log('native file', { uri, exists: file.exists, size: file.size, name: file.name, type: file.type });
        if (!file.exists || !file.size) throw new Error(`Recording file is missing or empty: ${uri}`);
        form.append('audio', file as unknown as Blob);
      }
      const t0 = Date.now();
      log('POST', url);
      let res: Response;
      try {
        // No Content-Type header: fetch sets the multipart boundary itself.
        res = await fetch(url, { method: 'POST', body: form });
      } catch (e) {
        log('network error', url, e);
        throw new Error(`Couldn't reach ${url}: ${e instanceof Error ? e.message : String(e)}`);
      }
      const body = await res.text();
      log('response', { status: res.status, ms: Date.now() - t0, body: body.slice(0, 300) });
      if (!res.ok) throw new Error(`/voice failed: ${res.status} ${body}`);
      return JSON.parse(body) as Voice;
    },
  };
}

/** Local stand-in so the app works with no backend running. */
export const stubEngine: EngineClient = {
  async plan(req) {
    const late = req.trigger.reason === 'late_night';
    const spike = req.trigger.reason === 'hr_spike';
    return {
      id: `stub-${Date.now()}`,
      path: 'let_out',
      activity: 'breathe',
      message: late
        ? "It's late and your body's still wired. Breathe with me, then let's get you to bed."
        : spike
          ? "Your heart's racing a bit. In for 4, out for 6."
          : "Let's take a minute. In for 4, out for 6.",
      cue: late ? 'sleep' : 'walk',
    };
  },
  async outcome() {},
  async history(userId) {
    return { user_id: userId, scores: [] };
  },
  async affirmations() {
    throw new Error('Personal words need the backend. Set EXPO_PUBLIC_API_URL in frontend/.env.local.');
  },
  async context() {
    // No backend -> no engine to read the transcript. Don't invent chips.
    throw new Error('What I heard needs the backend. Set EXPO_PUBLIC_API_URL in frontend/.env.local.');
  },
  async voice() {
    // Never invent what the person said. Without a backend there is no transcription.
    throw new Error(
      'Voice needs the backend. Set EXPO_PUBLIC_API_URL in frontend/.env.local and restart expo.',
    );
  },
};

// Set EXPO_PUBLIC_API_URL (e.g. http://192.168.1.20:8000) to use the real backend.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
export const engine: EngineClient = apiUrl ? httpEngine(apiUrl) : stubEngine;
log('engine mode:', apiUrl ? `backend ${apiUrl}` : 'stub (EXPO_PUBLIC_API_URL not set)');
export const engineMode = apiUrl ? `backend (${apiUrl})` : 'stub';
