import type { AudioService, BodySnapshot, HealthService, RecordingPurpose, Services } from './types';

const SCRIPTS: Record<RecordingPurpose, string[]> = {
  onboarding: [
    'We broke up 12 days ago.',
    'Nights are the worst,',
    'I keep opening our chat…',
  ],
  vent: [
    '…and I know I shouldn’t check their stories,',
    'but I did,',
    'and now I feel stupid…',
  ],
  unsent: ['I wish you had just told me.', 'I should have said something sooner.'],
  outlet: ['Ahhh.'],
  rehearsal: ['I just want to understand what happened.'],
  live: [],
  debrief: ['She asked when I’m moving back home,', 'like I can’t cope alone.'],
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Timer-driven fake recorder. Same shape a real mic + streaming STT backend will have. */
export const mockAudio: AudioService = {
  async start({ purpose, onLevel, onTranscript }) {
    const started = Date.now();
    const script = SCRIPTS[purpose];
    let shown = 0;
    let stopped = false;
    const levelTimer = setInterval(() => {
      onLevel(0.25 + Math.random() * 0.75);
    }, 100);
    const textTimer = setInterval(() => {
      if (shown < script.length) {
        shown += 1;
        onTranscript(script.slice(0, shown).join(' '));
      }
    }, 2200);
    const clear = () => {
      stopped = true;
      clearInterval(levelTimer);
      clearInterval(textTimer);
    };
    return {
      async stop() {
        if (!stopped) clear();
        await sleep(0);
        return {
          durationSec: Math.max(1, Math.round((Date.now() - started) / 1000)),
          transcript: script.slice(0, Math.max(shown, 1)).join(' '),
        };
      },
      discard() {
        if (!stopped) clear();
      },
    };
  },
};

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

export const mockServices: Services = { audio: mockAudio, health: mockHealth };
