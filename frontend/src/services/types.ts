/**
 * Backend seams. The UI only talks to these interfaces.
 * To go live, implement AudioService / HealthService and call setServices().
 */

export type RecordingPurpose = 'onboarding' | 'vent' | 'unsent' | 'outlet' | 'rehearsal' | 'live' | 'debrief';

export interface RecordingOptions {
  purpose: RecordingPurpose;
  /** 0..1 input level, ~10 Hz, for waveforms. */
  onLevel: (level: number) => void;
  /** Rolling live transcript of the speaker (the user only). */
  onTranscript: (text: string) => void;
}

export interface RecordingResult {
  durationSec: number;
  transcript: string;
  /** Object URL or remote URL of the saved audio, if the backend keeps it. */
  audioUrl?: string;
}

export interface RecordingSession {
  stop: () => Promise<RecordingResult>;
  /** Drop the recording without saving (burn / cancel). */
  discard: () => void;
}

export interface AudioService {
  start: (opts: RecordingOptions) => Promise<RecordingSession>;
}

export type HealthSource = 'phone' | 'wear';

export interface BodySnapshot {
  sleepHours: number;
  restingDelta: number;
  heartNow: number;
  heartUsualAtThisHour: number;
}

export interface HealthService {
  connect: (source: HealthSource, layers: { body: boolean; voice: boolean }) => Promise<{ ok: boolean }>;
  snapshot: () => Promise<BodySnapshot>;
}

export interface Services {
  audio: AudioService;
  health: HealthService;
}
