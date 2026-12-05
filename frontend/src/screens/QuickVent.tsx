import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FadeUp } from '@/components/unwind/anim';
import { Wave } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, NavIcon, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import type { Plan } from '@/api/types';
import { back, swap } from '@/lib/nav';
import { ACTIVITY_ROUTE, planFromVoice } from '@/lib/plan';
import { fmtClock, useRecorder } from '@/services/useRecorder';
import { useStore, useToast } from '@/state/unwind';

/** 11 Floating mic: quick vent. Opens already listening. */
export function QuickVent() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromDebrief = from === 'debrief';
  const exit = fromDebrief ? '/debrief' : '/today';
  const rec = useRecorder('vent');
  const feelingsKept = useStore((s) => s.feelingsKept);
  const patch = useStore((s) => s.patch);
  const toast = useToast((s) => s.show);
  const [done, setDone] = useState(false);
  const [heard, setHeard] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [thinking, setThinking] = useState(false);
  const { start } = rec;

  useEffect(() => {
    void start();
  }, [start]);

  const finish = async () => {
    const r = await rec.stop();
    if (!r) return; // transcription failed: stay here, the error + "Try again" show
    patch({ lastVent: r.transcript, debriefSecond: fromDebrief ? r.transcript : '' });
    setHeard(r.transcript);
    setPlan(null);
    setDone(true);
    if (!r.transcript.trim()) return;
    setThinking(true);
    try {
      setPlan(await planFromVoice(r.transcript));
    } catch (e) {
      // Engine unreachable: show their own words back rather than inventing a summary.
      console.warn('[QuickVent] /plan failed:', e);
    } finally {
      setThinking(false);
    }
  };

  const keepListening = async () => {
    setDone(false);
    await rec.start();
  };

  const burn = () => {
    rec.discard();
    patch({ lastVent: '' });
    toast('Gone for good. Nothing was saved.');
    back(exit);
  };

  const keepFeeling = () => {
    patch({ feelingsKept: feelingsKept + 1 });
    toast('Saved how you sounded. Words gone.');
    swap('/feelings');
  };

  return (
    <Screen tone="night">
      <TopBar
        left={<NavIcon to={exit} kind="close" light />}
        right={<Text style={{ fontFamily: F.sansSb, fontSize: 13, color: C.lilac2 }}>Private. Only you.</Text>}
      />

      {!done ? (
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text accessibilityRole="header" style={{ marginTop: 56, fontFamily: F.serifRegular, fontSize: 28, lineHeight: 34, color: C.white }}>
            {rec.error ? 'I can’t hear you yet.' : rec.transcribing ? 'Writing that down…' : 'I’m listening.'}
          </Text>
          <Text style={{ marginTop: 6, fontFamily: F.sansMd, fontSize: 14, lineHeight: 20, color: C.lilac2, textAlign: 'center' }}>
            {rec.error ?? (rec.transcribing ? 'One moment.' : `Say whatever’s there. ${fmtClock(rec.seconds)}`)}
          </Text>
          {rec.error ? (
            <View style={{ width: '100%', marginTop: 40 }}>
              <Btn variant="white" onPress={() => void rec.start()}>Try again</Btn>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Finish"
              disabled={!rec.recording}
              onPress={finish}
              style={{ marginTop: 48, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(157,144,227,0.18)', alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 164,
                  height: 164,
                  borderRadius: 82,
                  backgroundColor: 'rgba(157,144,227,0.32)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ scale: 1 + rec.level * 0.08 }],
                }}>
                <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Wave size={56} stroke={2.2} />
                </View>
              </View>
            </Pressable>
          )}
          {rec.transcript && !rec.error ? (
            <FadeUp k={rec.transcript}>
              <Text style={{ marginTop: 32, textAlign: 'center', fontFamily: F.serifItalic, fontSize: 18, lineHeight: 26, color: C.lilac2 }}>“{rec.transcript}”</Text>
            </FadeUp>
          ) : null}
          <Spacer />
          <T v="note" color={C.lilac2} center style={{ fontSize: 13, paddingTop: 16 }}>
            Tap the circle when you’re done. Tip: double-tap the back of your phone to open this from anywhere.
          </T>
        </View>
      ) : (
        <FadeUp style={{ flex: 1 }}>
          <T v="label" color={C.lilac2} style={{ marginTop: 40 }}>That took courage. What I heard:</T>
          {heard.trim() ? (
            <Text style={{ marginTop: 10, fontFamily: F.serifItalic, fontSize: 17, lineHeight: 24, color: C.lilac2 }}>“{heard}”</Text>
          ) : (
            <Text style={{ marginTop: 10, fontFamily: F.sansMd, fontSize: 15, color: C.lilac2 }}>I didn’t catch any words that time.</Text>
          )}
          {thinking ? (
            <Text style={{ marginTop: 16, fontFamily: F.sansMd, fontSize: 15, color: C.lilac2 }}>Thinking about what you said…</Text>
          ) : plan ? (
            <FadeUp k={plan.id}>
              <Text style={{ marginTop: 16, fontFamily: F.serifRegular, fontSize: 24, lineHeight: 32, color: C.white }}>{plan.message}</Text>
            </FadeUp>
          ) : null}
          <T v="label" color={C.lilac2} style={{ marginTop: 28 }}>What now?</T>
          <View style={{ gap: 8, marginTop: 10 }}>
            {fromDebrief ? <Btn variant="white" onPress={() => back('/debrief')}>Back to the debrief</Btn> : null}
            {plan && !fromDebrief ? (
              <Btn variant="white" to={ACTIVITY_ROUTE[plan.activity].to} params={ACTIVITY_ROUTE[plan.activity].params}>
                {`Try this: ${ACTIVITY_ROUTE[plan.activity].label}`}
              </Btn>
            ) : null}
            <Btn variant={fromDebrief || plan ? 'glass' : 'white'} onPress={burn}>Burn it, gone for good</Btn>
            <Btn variant="glass" onPress={keepFeeling}>Keep the feeling, lose the words</Btn>
            <Btn variant="glass" to="/affirm" params={{ mode: 'words' }}>Give me some words</Btn>
          </View>
          <T v="note" color={C.lilac2} style={{ marginTop: 14 }}>“Keep the feeling” saves only how you sounded, so your Feelings page stays honest.</T>
          <Spacer />
          <TextBtn tone="pale" onPress={keepListening}>I’m not done, keep listening</TextBtn>
        </FadeUp>
      )}
    </Screen>
  );
}
