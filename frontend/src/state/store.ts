import { useSyncExternalStore } from 'react';

import type { Plan, Snapshot, Trigger, Voice, WearableSample } from '@/api/types';
import { createMockWearable } from '@/wearable/mock';

const WINDOW = 60; // samples kept (1/sec -> last minute)

export const USER_ID = 'demo-user';
export const wearable = createMockWearable();

type State = {
  samples: WearableSample[];
  plan: Plan | null;
  planTrigger: Trigger | null;
  planBeforeHr: number | null;
  planVoice: Voice | null;
  /** When the current plan was made (ms), for "N minutes later" on Did that help. */
  planStartedAt: number | null;
};

let state: State = {
  samples: [],
  plan: null,
  planTrigger: null,
  planBeforeHr: null,
  planVoice: null,
  planStartedAt: null,
};
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
  );
}

export const actions = {
  setPlan(plan: Plan, trigger: Trigger, beforeHr: number, voice: Voice | null = null) {
    set({ plan, planTrigger: trigger, planBeforeHr: beforeHr, planVoice: voice, planStartedAt: Date.now() });
  },
  /** Start a before/after comparison without an engine plan (e.g. breathing straight from a nudge). */
  markStart(beforeHr: number) {
    if (state.planStartedAt === null) set({ planBeforeHr: beforeHr, planStartedAt: Date.now() });
  },
  clearPlan() {
    set({ plan: null, planTrigger: null, planBeforeHr: null, planVoice: null, planStartedAt: null });
  },
};

export function getSnapshot(): Snapshot {
  return {
    samples: state.samples,
    baseline: wearable.baseline,
    sleep: wearable.lastNightSleep(),
    local_time: new Date().toISOString(),
  };
}

export function latestHr(): number {
  return state.samples.at(-1)?.hr ?? wearable.baseline.resting_hr;
}

// Start streaming once, for the lifetime of the app.
wearable.start((s) => set({ samples: [...state.samples, s].slice(-WINDOW) }));
