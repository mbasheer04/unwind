import { useSyncExternalStore } from 'react';

import type { Plan, Snapshot, Trigger, WearableSample } from '@/api/types';
import { createMockWearable } from '@/wearable/mock';

const WINDOW = 60; // samples kept (1/sec -> last minute)

export const USER_ID = 'demo-user';
export const wearable = createMockWearable();

type State = {
  samples: WearableSample[];
  plan: Plan | null;
  planTrigger: Trigger | null;
  planBeforeHr: number | null;
};

let state: State = { samples: [], plan: null, planTrigger: null, planBeforeHr: null };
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
  setPlan(plan: Plan, trigger: Trigger, beforeHr: number) {
    set({ plan, planTrigger: trigger, planBeforeHr: beforeHr });
  },
  clearPlan() {
    set({ plan: null, planTrigger: null, planBeforeHr: null });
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
