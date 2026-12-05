import { mockServices } from './mock';
import type { Services } from './types';

let current: Services = mockServices;

export const services = (): Services => current;
/** Call once at startup to plug in the real backend. */
export const setServices = (next: Partial<Services>) => {
  current = { ...current, ...next };
};

export * from './types';
