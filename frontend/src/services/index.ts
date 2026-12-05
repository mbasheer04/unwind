import { realAudio } from './audio';
import { mockHealth } from './mock';
import type { Services } from './types';

let current: Services = { audio: realAudio, health: mockHealth };

export const services = (): Services => current;
/** Swap in other implementations (e.g. real health data) at startup. */
export const setServices = (next: Partial<Services>) => {
  current = { ...current, ...next };
};

export * from './types';
