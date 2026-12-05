import { Platform } from 'react-native';

import type { History, Outcome, Plan, PlanRequest, Voice } from './types';

/** Everything the app needs from the feel-better engine. */
export interface EngineClient {
  plan(req: PlanRequest): Promise<Plan>;
  outcome(o: Outcome): Promise<void>;
  history(userId: string): Promise<History>;
  /** Recorded clip (local file uri) -> transcript + tone tags. */
  voice(uri: string): Promise<Voice>;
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
    async voice(uri) {
      const form = new FormData();
      if (Platform.OS === 'web') {
        const blob = await (await fetch(uri)).blob();
        form.append('audio', blob, 'voice.webm');
      } else {
        // React Native's FormData takes a { uri, name, type } file descriptor.
        form.append('audio', { uri, name: 'voice.m4a', type: 'audio/mp4' } as unknown as Blob);
      }
      // No Content-Type header: fetch sets the multipart boundary itself.
      const res = await fetch(`${baseUrl}/voice`, { method: 'POST', body: form });
      if (!res.ok) throw new Error(`/voice failed: ${res.status} ${await res.text()}`);
      return (await res.json()) as Voice;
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
export const engineMode = apiUrl ? `backend (${apiUrl})` : 'stub';
