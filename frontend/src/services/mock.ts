import type { BodySnapshot, HealthService } from './types';

// Audio is real now (see audio.ts). Health stays mocked until a wearable integration exists.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const snapshot: BodySnapshot = { sleepHours: 4, restingDelta: 9, heartNow: 96, heartUsualAtThisHour: 58 };

export const mockHealth: HealthService = {
  async connect() {
    await sleep(700);
    return { ok: true };
  },
  async snapshot() {
    return snapshot;
  },
};
