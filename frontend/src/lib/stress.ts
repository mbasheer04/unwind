import type { Baseline, WearableSample } from '@/api/types';

/**
 * 0-100 stress score from HR above resting and HRV below normal.
 * Display-only heuristic for the dashboard; the engine makes the real calls.
 */
export function stressScore(s: WearableSample, b: Baseline): number {
  const hrPart = Math.max(0, (s.hr - b.resting_hr) / b.resting_hr); // 0.5 = 50% above resting
  const hrvPart = Math.max(0, (b.hrv - s.hrv) / b.hrv); // 0.6 = 60% below normal
  return Math.round(Math.min(100, hrPart * 100 + hrvPart * 60));
}

export function stressLabel(score: number): { label: string; color: string } {
  if (score < 25) return { label: 'Calm', color: '#2E9E6B' };
  if (score < 50) return { label: 'A bit tense', color: '#C9A227' };
  if (score < 75) return { label: 'Stressed', color: '#E07A2F' };
  return { label: 'Very stressed', color: '#D64545' };
}

/** HR well above resting for the last few samples. */
export function isSpike(window: WearableSample[], b: Baseline, n = 4): boolean {
  if (window.length < n) return false;
  return window.slice(-n).every((s) => s.hr > b.resting_hr * 1.4);
}

export function isLateNight(d = new Date()): boolean {
  const h = d.getHours();
  return h >= 23 || h < 5;
}
