import type { Baseline, Sleep, WearableSample } from '@/api/types';

/** Anything that streams wearable data. A real HealthKit / Health Connect source would implement this. */
export interface WearableSource {
  start(onSample: (s: WearableSample) => void): () => void;
  baseline: Baseline;
  lastNightSleep(): Sleep;
}

export type Scenario = 'calm' | 'stress_spike' | 'late_night_restless' | 'poor_sleep';

type Target = { hr: number; hrv: number; noise: number };

const TARGETS: Record<Scenario, Target> = {
  calm: { hr: 66, hrv: 58, noise: 2 },
  stress_spike: { hr: 112, hrv: 22, noise: 5 },
  late_night_restless: { hr: 84, hrv: 34, noise: 4 },
  poor_sleep: { hr: 76, hrv: 38, noise: 3 },
};

const SLEEP: Record<Scenario, Sleep> = {
  calm: { hours: 7.8, quality: 0.85 },
  stress_spike: { hours: 6.9, quality: 0.7 },
  late_night_restless: { hours: 5.1, quality: 0.4 },
  poor_sleep: { hours: 4.2, quality: 0.25 },
};

/**
 * Scenario-driven fake wearable. Values drift towards the current scenario's
 * target (so a spike ramps up over a few seconds rather than jumping) plus noise.
 */
export function createMockWearable(intervalMs = 1000) {
  let scenario: Scenario = 'calm';
  let hr = TARGETS.calm.hr;
  let hrv = TARGETS.calm.hrv;

  const source: WearableSource & {
    setScenario(s: Scenario): void;
    getScenario(): Scenario;
  } = {
    baseline: { resting_hr: 64, hrv: 55 },
    lastNightSleep: () => SLEEP[scenario],
    setScenario: (s) => {
      scenario = s;
    },
    getScenario: () => scenario,
    start(onSample) {
      const tick = () => {
        const t = TARGETS[scenario];
        const jitter = () => (Math.random() * 2 - 1) * t.noise;
        hr += (t.hr - hr) * 0.25 + jitter();
        hrv += (t.hrv - hrv) * 0.25 + jitter() * 0.8;
        onSample({
          ts: new Date().toISOString(),
          hr: Math.round(hr),
          hrv: Math.max(5, Math.round(hrv)),
        });
      };
      tick();
      const id = setInterval(tick, intervalMs);
      return () => clearInterval(id);
    },
  };
  return source;
}

export const SCENARIOS: Scenario[] = ['calm', 'stress_spike', 'late_night_restless', 'poor_sleep'];
