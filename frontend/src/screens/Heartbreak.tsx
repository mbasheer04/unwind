import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/unwind/Icon';
import { MainLayout } from '@/components/unwind/MainLayout';
import { Row, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Card, IconBox } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { SCENARIOS } from '@/data';
import { go } from '@/lib/nav';
import { useStore } from '@/state/unwind';

/** 12 Heartbreak mode (Rehearse tab). Starting from here begins a fresh rehearsal session. */
export function Heartbreak() {
  const patch = useStore((s) => s.patch);
  const start = (scenario: string) => {
    patch({ scenario, runs: [] });
    go('/rehearsal');
  };

  return (
    <MainLayout active="rehearse">
      <TopBar
        left={
          <View style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, backgroundColor: C.lilac }}>
            <T v="label" color={C.primaryDeep}>Heartbreak mode</T>
          </View>
        }
        right={<T v="label">Day 12</T>}
      />

      <T v="lg" style={{ marginTop: 16 }}>Practise the hard talks first</T>
      <T v="sub" style={{ marginTop: 8 }}>See what sets you off, line by line.</T>

      <Pressable accessibilityRole="button" onPress={() => start('The closure talk')} style={{ marginTop: 18, padding: 18, borderRadius: 20, backgroundColor: C.primary }}>
        <T v="labelSm" color={C.lilac2}>Suggested for you</T>
        <Text style={{ fontFamily: F.serif, fontSize: 22, lineHeight: 26, marginTop: 6, color: C.white }}>The closure talk</Text>
        <Text style={{ fontFamily: F.sansMd, fontSize: 13.5, lineHeight: 20, marginTop: 6, color: C.lilac }}>
          Last time your heart jumped at “you always”. Let’s work on that line.
        </Text>
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, height: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: C.white }}>
          <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: C.primaryInk }}>Start rehearsal</Text>
          <Icon name="arrow" size={16} stroke={2} color={C.primaryInk} />
        </View>
      </Pressable>

      <T v="label" style={{ marginTop: 18 }}>Other talks</T>
      <Card style={{ marginTop: 8, paddingVertical: 0 }}>
        {SCENARIOS.map((s, i) => (
          <Pressable
            key={s.t}
            accessibilityRole="button"
            onPress={() => start(s.t)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: i === SCENARIOS.length - 1 ? 0 : 1, borderBottomColor: C.line }}>
            <View style={{ flex: 1 }}>
              <T v="main" style={{ fontSize: 15 }}>{s.t}</T>
              <T v="small">{s.d}</T>
            </View>
            <Icon name="chevron" size={18} color={C.muted} />
          </Pressable>
        ))}
      </Card>
      <T v="note" style={{ marginTop: 10, fontSize: 12 }}>The AI plays them only in rehearsal, 10 minutes at most. Never as a chat.</T>

      <Pressable accessibilityRole="button" onPress={() => go('/live')} style={{ marginTop: 14 }}>
        <Card style={{ paddingVertical: 12 }}>
          <Row gap={12}>
            <IconBox name="call" small />
            <View style={{ flex: 1 }}>
              <T v="main">Going into a real one?</T>
              <T v="small">Track your heart and tone, only yours</T>
            </View>
            <Icon name="chevron" size={18} color={C.muted} />
          </Row>
        </Card>
      </Pressable>
    </MainLayout>
  );
}
