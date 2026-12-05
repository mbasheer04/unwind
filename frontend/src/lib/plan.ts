import { engine, log } from '@/api/engine';
import type { Activity, Plan, Trigger } from '@/api/types';
import type { Params } from '@/lib/nav';
import { actions, getSnapshot, latestHr, USER_ID } from '@/state/store';

/**
 * Ask the engine what would help, given what the person just said.
 * Also starts a "session" (plan + heart rate now) so Did that help can compare before/after.
 */
export async function planFromVoice(transcript: string, trigger: Trigger = { type: 'reactive', reason: 'user_tap' }): Promise<Plan> {
  const voice = { transcript, tone_tags: [] };
  const beforeHr = latestHr();
  const plan = await engine.plan({ user_id: USER_ID, snapshot: getSnapshot(), trigger, voice });
  actions.setPlan(plan, trigger, beforeHr, voice);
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

/** How to talk about an activity in a sentence ("Breathing has helped…"). */
export const ACTIVITY_NAME: Record<Activity, string> = {
  breathe: 'Breathing',
  reframe: 'Finding new words',
  unsent_letter: 'Saying it out loud',
  message_friend: 'Reaching out',
  scream: 'Screaming it out',
  sing: 'Singing it out',
};
