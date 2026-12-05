import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Plan } from '@/api/types';

import { Icon, Logo } from '@/components/unwind/Icon';
import { MainLayout } from '@/components/unwind/MainLayout';
import { Row, Spacer } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Card, IconBox, Panel } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { go } from '@/lib/nav';
import { ACTIVITY_ROUTE, suggestFrom } from '@/lib/plan';
import { useSnapshot } from '@/services/useSnapshot';
import { useStore, useToast } from '@/state/unwind';

const CHAPTERS = ['Feeling it', 'Finding your feet', 'Rebuilding', 'Lighter'];
const CHAPTER_NOW = 1;

/** "Since last night", from the body snapshot rather than fixed text. */
function sinceLastNight(snap: { sleepHours: number; restingDelta: number }): string {
  const short = snap.sleepHours < 6;
  const high = snap.restingDelta >= 5;
  const sleepPart = short ? `You slept just ${snap.sleepHours} hours` : `You slept ${snap.sleepHours} hours`;
  const heartPart = high ? `your heart is running ${snap.restingDelta} beats above normal` : 'your heart is close to normal';
  const advice =
    short || high
      ? 'Drink plenty of water today: a big glass now, then one every couple of hours. Skip coffee after 2pm.'
      : 'A good base for today. Keep it gentle.';
  return `${sleepPart} and ${heartPart}. ${advice}`;
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening';
};

function RoundBtn({ icon, label, to }: { icon: 'bell' | 'user'; label: string; to: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => go(to)} style={s.round}>
      <Icon name={icon} size={18} color={C.ink} />
    </Pressable>
  );
}

/** 6 Today */
export function Home() {
  const name = useStore((st) => st.name);
  const accepted = useStore((st) => st.nudgeAccepted);
  const remind = useStore((st) => st.remindNoon);
  const connected = useStore((st) => st.healthConnected);
  const patch = useStore((st) => st.patch);
  const toast = useToast((st) => st.show);
  const snap = useSnapshot();

  const text = snap ? sinceLastNight(snap) : 'Reading your night…';

  // On top of the body-based default: a line about what they last said, and something to do about it.
  const lastVent = useStore((st) => st.lastVent);
  const firstNote = useStore((st) => st.firstNote);
  const said = (lastVent || firstNote).trim();
  const [suggestion, setSuggestion] = useState<Plan | null>(null);
  useEffect(() => {
    setSuggestion(null);
    if (!said) return;
    let cancelled = false;
    suggestFrom(said)
      .then((p) => !cancelled && setSuggestion(p))
      .catch((e) => console.warn('[Home] suggestion failed, showing the default only:', e));
    return () => {
      cancelled = true;
    };
  }, [said]);
  const todo = suggestion ? ACTIVITY_ROUTE[suggestion.activity] : null;

  return (
    <MainLayout active="today">
      <View style={{ height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Row gap={8}>
          <Logo size={28} />
          <Text style={{ fontFamily: F.serif, fontSize: 21, color: C.ink }}>unwind</Text>
        </Row>
        <Row gap={8}>
          <RoundBtn icon="bell" label="Notifications" to="/nudge" />
          <RoundBtn icon="user" label="Settings" to="/settings" />
        </Row>
      </View>

      <Card style={{ marginTop: 16, paddingVertical: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T v="label">Your chapter</T>
          <Text style={{ fontFamily: F.serif, fontSize: 15, color: C.primaryDeep }}>{CHAPTERS[CHAPTER_NOW]}</Text>
        </View>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Chapter ${CHAPTER_NOW + 1} of 4: ${CHAPTERS[CHAPTER_NOW]}`}
          style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {CHAPTERS.map((c, i) => (
            <View key={c} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i === CHAPTER_NOW ? C.primary : i < CHAPTER_NOW ? C.lilac3 : C.line }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }} importantForAccessibility="no-hide-descendants">
          {CHAPTERS.map((c, i) => (
            <Text key={c} style={{ flex: 1, fontFamily: i === CHAPTER_NOW ? F.sansSb : F.sansMd, fontSize: 11, color: i === CHAPTER_NOW ? C.ink : C.muted }}>
              {c}
            </Text>
          ))}
        </View>
      </Card>

      <T v="lg" style={{ marginTop: 20 }}>{greeting()}, {name}</T>

      <Panel style={{ marginTop: 12, paddingVertical: 16, paddingHorizontal: 18 }}>
        <Row gap={8}>
          <Icon name="moon" size={16} color={C.primaryDeep} />
          <T v="label" color={C.primaryDeep}>Since last night</T>
        </Row>
        <Text style={{ marginTop: 8, fontFamily: F.serifRegular, fontSize: 18, lineHeight: 25, color: C.ink }}>{text}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          <Pressable
            accessibilityRole="button"
            aria-selected={accepted}
            onPress={() => patch({ nudgeAccepted: !accepted })}
            style={[s.pillBtn, { backgroundColor: C.primary }]}>
            <Text style={[s.pillTxt, { color: C.white }]}>{accepted ? 'Done, nice one' : 'I’ll do it'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            aria-selected={remind}
            onPress={() => {
              patch({ remindNoon: !remind });
              toast(remind ? 'Reminder removed' : 'I’ll remind you at noon');
            }}
            style={[s.pillBtn, { borderWidth: 1.5, borderColor: C.lilac3, backgroundColor: remind ? C.white : 'transparent' }]}>
            <Text style={[s.pillTxt, { color: C.primaryDeep }]}>{remind ? 'Reminder set for noon' : 'Remind me at noon'}</Text>
          </Pressable>
        </View>
        {suggestion && todo ? (
          <View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.lilac3 }}>
            <T v="label" color={C.primaryDeep}>From what you told me</T>
            <Text style={{ marginTop: 6, fontFamily: F.serifRegular, fontSize: 17, lineHeight: 24, color: C.ink }}>{suggestion.message}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => go(todo.to, todo.params)}
              style={[s.pillBtn, { alignSelf: 'flex-start', marginTop: 12, borderWidth: 1.5, borderColor: C.primary }]}>
              <Text style={[s.pillTxt, { color: C.primaryDeep }]}>Try this: {todo.label}</Text>
            </Pressable>
          </View>
        ) : null}
      </Panel>

      {!connected ? (
        <Pressable accessibilityRole="button" onPress={() => go('/health')} style={{ marginTop: 12 }}>
          <Card style={{ paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconBox name="pulse" small />
            <View style={{ flex: 1 }}>
              <T v="main">Connect your health data</T>
              <T v="small">So I can notice a rough night for you</T>
            </View>
            <Icon name="chevron" size={18} color={C.muted} />
          </Card>
        </Pressable>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
        <Pressable accessibilityRole="button" onPress={() => go('/unsent')} style={{ flex: 1 }}>
          <Card style={{ flex: 1 }}>
            <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>I’m not ok right now</T>
            <T v="small" style={{ marginTop: 4 }}>Let it out, your way</T>
          </Card>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => go('/heartbreak')} style={{ flex: 1 }}>
          <Card style={{ flex: 1 }}>
            <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>Rehearse a talk</T>
            <T v="small" style={{ marginTop: 4 }}>Practise before the real one</T>
          </Card>
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" onPress={() => go('/affirm')} style={{ marginTop: 10 }}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
          <Text style={{ flex: 1, fontFamily: F.serifItalic, fontSize: 17, lineHeight: 23, color: C.ink }}>Words for right now, from what you told me.</Text>
          <Text style={{ fontFamily: F.sansSb, fontSize: 13, color: C.primaryDeep }}>Say it with me</Text>
        </Card>
      </Pressable>

      <T v="note" center style={{ marginTop: 14 }}>
        In a crisis?{' '}
        <Text accessibilityRole="link" onPress={() => go('/crisis')} style={{ color: C.primaryDeep, textDecorationLine: 'underline', fontFamily: F.sansSb }}>
          Reach a person now
        </Text>
      </T>
      <Spacer min={0} />
    </MainLayout>
  );
}

const s = StyleSheet.create({
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  pillBtn: { height: 40, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pillTxt: { fontFamily: F.sansSb, fontSize: 14 },
});
