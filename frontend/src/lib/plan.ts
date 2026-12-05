import { engine, log } from '@/api/engine';
import type { Activity, Plan, Trigger } from '@/api/types';
import type { Params } from '@/lib/nav';
import { getSnapshot, USER_ID } from '@/state/store';

/** Ask the engine what would help, given what the person just said. */
export async function planFromVoice(transcript: string, trigger: Trigger = { type: 'reactive', reason: 'user_tap' }): Promise<Plan> {
  const plan = await engine.plan({
    user_id: USER_ID,
    snapshot: getSnapshot(),
    trigger,
    voice: { transcript, tone_tags: [] },
  });
  log('plan', plan);
  return plan;
}

/** Where each engine activity lives in the app. */
export const ACTIVITY_ROUTE: Record<Activity, { label: string; to: string; params?: Params }> = {
  breathe: { label: 'Breathe with me', to: '/affirm', params: { mode: 'breathe' } },
  reframe: { label: 'Give me some words', to: '/affirm', params: { mode: 'words' } },
  unsent_letter: { label: 'Say it to them, unsent', to: '/unsent' },
  message_friend: { label: 'Reach out to someone', to: '/unsent' },
  scream: { label: 'Scream it out', to: '/outlet/scream' },
  sing: { label: 'Sing it out', to: '/outlet/sing' },
};
