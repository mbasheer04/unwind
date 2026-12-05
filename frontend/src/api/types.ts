// Mirrors backend/app/models.py. If the backend changes a shape, update here.
// Source of truth: http://<backend>/docs (or regenerate from /openapi.json).

export type WearableSample = { ts: string; hr: number; hrv: number };
export type Sleep = { hours: number; quality: number };
export type Baseline = { resting_hr: number; hrv: number };

export type Snapshot = {
  samples: WearableSample[];
  baseline: Baseline;
  sleep?: Sleep | null;
  local_time: string;
};

export type Voice = { transcript: string; tone_tags?: string[] };

export type TriggerType = 'proactive' | 'reactive';
export type TriggerReason = 'hr_spike' | 'late_night' | 'user_tap';
export type Trigger = { type: TriggerType; reason: TriggerReason };

export type PlanRequest = {
  user_id: string;
  snapshot: Snapshot;
  trigger: Trigger;
  voice?: Voice | null;
};

export type Path = 'talk' | 'let_out';
export type Activity =
  | 'unsent_letter'
  | 'reframe'
  | 'message_friend'
  | 'scream'
  | 'sing'
  | 'breathe';
export type Cue = 'walk' | 'water' | 'call' | 'sleep';

export type Plan = { id: string; path: Path; activity: Activity; message: string; cue: Cue };

export type Checkpoint = { hr: number; mood?: number | null };
export type Outcome = {
  user_id: string;
  plan_id: string;
  activity: Activity;
  before: Checkpoint;
  after: Checkpoint;
  helped?: boolean | null;
};

export type ActivityScore = { activity: Activity; tries: number; avg_hr_drop: number };
export type History = { user_id: string; scores: ActivityScore[] };

/** Setup "What I heard": chips the engine pulls out of the first recording. */
export type ContextRequest = { transcript: string; help_options: string[] };
export type ContextCard = { context: string[]; friends: string[]; helps: string[] };

/** Words for right now, written by the engine from what they said. */
export type AffirmRequest = { transcript: string; context: string[] };
export type Affirmations = { affirmations: string[] };
