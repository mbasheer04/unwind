import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { HealthSource } from '@/services/types';

export type CueAnswer = '' | 'Yes' | 'A bit' | 'Not really';

export interface RunResult {
  peak: number;
  secondsAbove: number;
  pace: string;
  cutIns: number;
}

export interface Moment {
  t: string;
  hr: number;
  note: string;
}

interface Data {
  name: string;
  signedIn: boolean;
  onboarded: boolean;
  // onboarding
  reasons: string[];
  support: string;
  firstNote: string;
  /** The transcript the context chips were generated from (so they're made once per recording). */
  contextFor: string;
  context: string[];
  friends: string[];
  helps: string[];
  healthSource: HealthSource;
  healthLayers: { body: boolean; voice: boolean };
  healthConnected: boolean;
  // daily
  nudgeAccepted: boolean;
  nudgeLate: boolean;
  nudgeMorning: boolean;
  remindNoon: boolean;
  nudgeSeen: boolean;
  lastVent: string;
  feelingsKept: number;
  cue: CueAnswer;
  returnTo: string;
  // rehearsal
  scenario: string;
  runs: RunResult[];
  // live + debrief
  callWith: string;
  callSecs: number;
  moments: Moment[];
  debriefFeels: string[];
  debriefSecond: string;
  learnings: string[];
}

interface Actions {
  patch: (p: Partial<Data>) => void;
  toggleIn: (key: 'reasons' | 'context' | 'helps' | 'debriefFeels', value: string) => void;
  addRun: (r: RunResult) => void;
  signOut: () => void;
  resetDemo: () => void;
}

export type Store = Data & Actions;

export const initialData: Data = {
  name: 'Maya',
  signedIn: false,
  onboarded: false,
  reasons: [],
  support: '',
  firstNote: '',
  contextFor: '',
  // Filled by the person on "What I heard" (no invented defaults).
  context: [],
  friends: [],
  helps: ['Walks'],
  healthSource: 'phone',
  healthLayers: { body: true, voice: true },
  healthConnected: false,
  nudgeAccepted: false,
  nudgeLate: true,
  nudgeMorning: true,
  remindNoon: false,
  nudgeSeen: false,
  lastVent: '',
  feelingsKept: 0,
  cue: '',
  returnTo: '',
  scenario: 'The closure talk',
  runs: [],
  callWith: 'Mum',
  callSecs: 22 * 60,
  moments: [
    { t: '8:42', hr: 101, note: 'You started talking faster.' },
    { t: '8:51', hr: 97, note: 'You cut in twice.' },
  ],
  debriefFeels: ['Judged'],
  debriefSecond: '',
  learnings: [],
};

/** App state, saved to device storage (key `unwind.v1`). */
export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...initialData,
      patch: (p) => set(p),
      toggleIn: (key, value) =>
        set((st) => ({ [key]: st[key].includes(value) ? st[key].filter((x) => x !== value) : [...st[key], value] }) as Partial<Data>),
      addRun: (r) => set((st) => ({ runs: [...st.runs, r] })),
      signOut: () => set({ ...initialData }),
      resetDemo: () => set({ ...initialData }),
    }),
    {
      name: 'unwind.v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Transient toast, kept out of the persisted store. */
interface ToastState {
  message: string;
  show: (m: string) => void;
  clear: () => void;
}
let toastTimer: ReturnType<typeof setTimeout> | undefined;
export const useToast = create<ToastState>((set) => ({
  message: '',
  show: (m) => {
    clearTimeout(toastTimer);
    set({ message: m });
    toastTimer = setTimeout(() => set({ message: '' }), 2600);
  },
  clear: () => set({ message: '' }),
}));
