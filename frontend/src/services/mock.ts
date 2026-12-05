import { latestHr, getSnapshot, wearable } from '@/state/store';
import type { BodySnapshot, HealthService } from './types';

// Audio is real (see audio.ts). Health reads the mock wearable stream (wearable/mock.ts), the same
// numbers the engine sees and that the demo scenario controls change. Swap in HealthKit / Health Connect later.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockHealth: HealthService = {
  async connect() {
    await sleep(700);
    return { ok: true };
  },
  async snapshot(): Promise<BodySnapshot> {
    const snap = getSnapshot();
    const recent = snap.samples.slice(-30);
    const avg = recent.length ? recent.reduce((t, s) => t + s.hr, 0) / recent.length : latestHr();
    return {
      sleepHours: wearable.lastNightSleep().hours,
      restingDelta: Math.round(avg - snap.baseline.resting_hr),
      heartNow: latestHr(),
      heartUsualAtThisHour: snap.baseline.resting_hr,
    };
  },
};
