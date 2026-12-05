import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { engine, engineMode } from '@/api/engine';
import type { Trigger, Voice, WearableSample } from '@/api/types';
import { VoiceButton } from '@/components/voice-button';
import { Colors, Spacing } from '@/constants/theme';
import { isLateNight, isSpike, stressLabel, stressScore } from '@/lib/stress';
import { actions, getSnapshot, latestHr, USER_ID, useStore, wearable } from '@/state/store';
import { SCENARIOS, type Scenario } from '@/wearable/mock';

export default function Dashboard() {
  const samples = useStore((s) => s.samples);
  const latest = samples.at(-1);
  const score = latest ? stressScore(latest, wearable.baseline) : 0;
  const { label, color } = stressLabel(score);
  const sleep = wearable.lastNightSleep();

  const [nudge, setNudge] = useState<Trigger | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDev, setShowDev] = useState(false);
  const [scenario, setScenario] = useState<Scenario>(wearable.getScenario());
  const nudgedAt = useRef(0);

  // Proactive: body spike or late night -> show a nudge (at most once a minute).
  /* eslint-disable react-hooks/set-state-in-effect -- original scaffold logic, kept as is */
  useEffect(() => {
    if (nudge || Date.now() - nudgedAt.current < 60_000) return;
    if (isSpike(samples, wearable.baseline)) {
      setNudge({ type: 'proactive', reason: 'hr_spike' });
    } else if (isLateNight() && score >= 40) {
      setNudge({ type: 'proactive', reason: 'late_night' });
    }
  }, [samples, nudge, score]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function startPlan(trigger: Trigger, voice: Voice | null = null) {
    setLoading(true);
    setError(null);
    try {
      const plan = await engine.plan({ user_id: USER_ID, snapshot: getSnapshot(), trigger, voice });
      actions.setPlan(plan, trigger, latestHr(), voice);
      nudgedAt.current = Date.now();
      setNudge(null);
      router.push('/plan');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  function pickScenario(s: Scenario) {
    wearable.setScenario(s);
    setScenario(s);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {nudge && (
        <Pressable style={styles.nudge} onPress={() => startPlan(nudge)}>
          <Text style={styles.nudgeTitle}>
            {nudge.reason === 'hr_spike' ? 'Your body seems stressed' : "Still wired, and it's late"}
          </Text>
          <Text style={styles.nudgeBody}>Tap for a minute that might help.</Text>
        </Pressable>
      )}

      <Pressable onLongPress={() => setShowDev((v) => !v)} style={styles.scoreCard}>
        <Text style={styles.muted}>Stress right now</Text>
        <Text style={[styles.score, { color }]}>{score}</Text>
        <Text style={[styles.scoreLabel, { color }]}>{label}</Text>
      </Pressable>

      <View style={styles.row}>
        <Metric title="Heart rate" value={latest ? `${latest.hr}` : '–'} unit="bpm" />
        <Metric title="HRV" value={latest ? `${latest.hrv}` : '–'} unit="ms" />
        <Metric title="Sleep" value={sleep.hours.toFixed(1)} unit="h" />
      </View>

      <View style={styles.card}>
        <Text style={styles.muted}>Heart rate, last minute</Text>
        <Sparkline samples={samples} />
      </View>

      <Pressable
        style={[styles.button, loading && { opacity: 0.6 }]}
        disabled={loading}
        onPress={() => startPlan({ type: 'reactive', reason: 'user_tap' })}>
        <Text style={styles.buttonText}>{loading ? 'One sec…' : "I'm not ok"}</Text>
      </Pressable>
      <VoiceButton
        disabled={loading}
        onVoice={(v) => startPlan({ type: 'reactive', reason: 'user_tap' }, v)}
      />
      {error && <Text style={styles.error}>{error}</Text>}

      {showDev && (
        <View style={styles.card}>
          <Text style={styles.muted}>Demo: mock wearable scenario · engine: {engineMode}</Text>
          <View style={styles.chips}>
            {SCENARIOS.map((s) => (
              <Pressable
                key={s}
                onPress={() => pickScenario(s)}
                style={[styles.chip, s === scenario && styles.chipActive]}>
                <Text style={s === scenario ? styles.chipTextActive : styles.chipText}>
                  {s.replace(/_/g, ' ')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      {!showDev && <Text style={styles.hint}>Long-press the score for demo controls</Text>}
    </ScrollView>
  );
}

function Metric({ title, value, unit }: { title: string; value: string; unit: string }) {
  return (
    <View style={[styles.card, styles.metric]}>
      <Text style={styles.muted}>{title}</Text>
      <Text style={styles.metricValue}>
        {value}
        <Text style={styles.metricUnit}> {unit}</Text>
      </Text>
    </View>
  );
}

/** Bar sparkline with plain Views: no chart library or native module needed. */
function Sparkline({ samples }: { samples: WearableSample[] }) {
  const min = 50;
  const max = 130;
  return (
    <View style={styles.spark}>
      {samples.map((s) => {
        const h = Math.max(2, ((s.hr - min) / (max - min)) * 80);
        return (
          <View
            key={s.ts}
            style={[styles.bar, { height: h, backgroundColor: stressLabel(stressScore(s, wearable.baseline)).color }]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, gap: Spacing.md },
  card: {
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  scoreCard: {
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  score: { fontSize: 72, fontWeight: '700', fontVariant: ['tabular-nums'] },
  scoreLabel: { fontSize: 18, fontWeight: '600' },
  muted: { color: Colors.muted, fontSize: 13 },
  row: { flexDirection: 'row', gap: Spacing.sm },
  metric: { flex: 1 },
  metricValue: { fontSize: 22, fontWeight: '600', color: Colors.text, fontVariant: ['tabular-nums'] },
  metricUnit: { fontSize: 13, fontWeight: '400', color: Colors.muted },
  spark: { height: 80, flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  bar: { flex: 1, borderRadius: 2 },
  button: {
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  error: { color: '#D64545', textAlign: 'center' },
  nudge: { backgroundColor: Colors.accentSoft, borderRadius: 14, padding: Spacing.md, gap: 2 },
  nudgeTitle: { color: Colors.accent, fontWeight: '700', fontSize: 16 },
  nudgeBody: { color: Colors.accent },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: Colors.signalSoft, borderColor: Colors.signal },
  chipText: { color: Colors.text },
  chipTextActive: { color: Colors.signal, fontWeight: '600' },
  hint: { color: Colors.muted, fontSize: 12, textAlign: 'center' },
});
