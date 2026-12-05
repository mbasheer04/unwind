import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { engine } from '@/api/engine';
import type { Activity, Cue } from '@/api/types';
import { Colors, Spacing } from '@/constants/theme';
import { actions, latestHr, USER_ID, useStore } from '@/state/store';

const ACTIVITY: Record<Activity, string> = {
  unsent_letter: 'Unsent letter',
  reframe: 'Reframe it',
  message_friend: 'Reach out',
  scream: 'Scream it out',
  sing: 'Sing it out',
  breathe: 'Breathe',
};

const CUE: Record<Cue, string> = {
  walk: 'Then take a 5-minute walk',
  water: 'Then grab a glass of water',
  call: 'Then call someone you like',
  sleep: 'Then phone down, lights off',
};

// Placeholder for the activity flows (talk it out / let it out) and check-in.
export default function PlanScreen() {
  const plan = useStore((s) => s.plan);
  const beforeHr = useStore((s) => s.planBeforeHr);
  const voice = useStore((s) => s.planVoice);
  const [done, setDone] = useState(false);

  if (!plan) {
    return (
      <View style={styles.container}>
        <Text style={styles.body}>No plan yet.</Text>
      </View>
    );
  }

  async function finish(helped: boolean) {
    const afterHr = latestHr();
    await engine
      .outcome({
        user_id: USER_ID,
        plan_id: plan!.id,
        activity: plan!.activity,
        before: { hr: beforeHr ?? afterHr },
        after: { hr: afterHr },
        helped,
      })
      .catch(() => {}); // check-in failing shouldn't block the person
    setDone(true);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.path}>{plan.path === 'talk' ? 'Talk it out' : 'Let it out'}</Text>
      <Text style={styles.title}>{ACTIVITY[plan.activity]}</Text>
      <Text style={styles.body}>{plan.message}</Text>

      {voice?.transcript ? (
        <View style={styles.heard}>
          <Text style={styles.muted}>
            You said{voice.tone_tags?.length ? ` · sounded ${voice.tone_tags.join(', ')}` : ''}
          </Text>
          <Text style={styles.heardText}>“{voice.transcript}”</Text>
        </View>
      ) : null}

      <View style={styles.activity}>
        <Text style={styles.muted}>TODO: {plan.activity} flow goes here</Text>
      </View>

      <View style={styles.cue}>
        <Text style={styles.cueText}>{CUE[plan.cue]}</Text>
      </View>

      {done ? (
        <Pressable
          style={styles.button}
          onPress={() => {
            actions.clearPlan();
            router.back();
          }}>
          <Text style={styles.buttonText}>Back to dashboard</Text>
        </Pressable>
      ) : (
        <View style={styles.row}>
          <Pressable style={[styles.button, styles.secondary]} onPress={() => finish(false)}>
            <Text style={[styles.buttonText, { color: Colors.accent }]}>Didn&apos;t help</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={() => finish(true)}>
            <Text style={styles.buttonText}>That helped</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, gap: Spacing.md },
  path: { color: Colors.accent, fontWeight: '600', textTransform: 'uppercase', fontSize: 12 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text },
  body: { fontSize: 17, lineHeight: 24, color: Colors.text },
  muted: { color: Colors.muted },
  heard: { backgroundColor: Colors.signalSoft, borderRadius: 14, padding: Spacing.md, gap: 4 },
  heardText: { color: Colors.text, fontStyle: 'italic', lineHeight: 22 },
  activity: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cue: { backgroundColor: Colors.accentSoft, borderRadius: 14, padding: Spacing.md },
  cueText: { color: Colors.accent, fontWeight: '600' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  button: {
    flex: 1,
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  secondary: { backgroundColor: Colors.accentSoft },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
