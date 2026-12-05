import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';

import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, NavIcon, Panel, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { useStore } from '@/state/unwind';

/** 14 Run 1 vs run 2 */
export function Scorecard() {
  const runs = useStore((s) => s.runs);
  const scenario = useStore((s) => s.scenario);
  if (runs.length < 2) return <Redirect href="/heartbreak" />;

  const a = runs[runs.length - 2];
  const b = runs[runs.length - 1];
  const rows = [
    { k: 'Peak heart rate', a: String(a.peak), b: String(b.peak) },
    { k: 'Time above your line', a: `${a.secondsAbove}s`, b: `${b.secondsAbove}s` },
    { k: 'Speaking pace', a: a.pace, b: b.pace },
    { k: 'Times you cut in', a: String(a.cutIns), b: String(b.cutIns) },
  ];
  const calmer = b.peak < a.peak;
  const n = runs.length;
  const cols = { k: { flex: 1.6, paddingRight: 8 }, v: { flex: 1 } } as const;

  return (
    <Screen>
      <TopBar left={<NavIcon to="/heartbreak" kind="close" />} right={<T v="label">{scenario}</T>} />

      <T v="xl" style={{ marginTop: 16 }}>{calmer ? 'This time you stayed calm' : 'Still working on it, and that’s ok'}</T>

      <Card r20 style={{ marginTop: 18, paddingVertical: 4 }}>
        <View style={{ flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line }}>
          <View style={cols.k} />
          <T v="labelSm" style={cols.v}>Run {n - 1}</T>
          <T v="labelSm" color={C.primaryDeep} style={cols.v}>Run {n}</T>
        </View>
        {rows.map((r, i) => (
          <View key={r.k} style={{ flexDirection: 'row', alignItems: 'baseline', paddingVertical: 11, borderBottomWidth: i < rows.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
            <T v="main" style={[cols.k, { fontFamily: F.sansMd }]}>{r.k}</T>
            <Text style={[cols.v, { fontFamily: F.serifRegular, fontSize: 22, color: C.muted }]}>{r.a}</Text>
            <Text style={[cols.v, { fontFamily: F.serif, fontSize: 22, color: C.primaryDeep }]}>{r.b}</Text>
          </View>
        ))}
      </Card>

      <Panel style={{ marginTop: 14 }}>
        <T v="labelSm" color={C.primaryDeep}>The line that gets you</T>
        <Text style={{ marginTop: 6, fontFamily: F.serifItalic, fontSize: 18, lineHeight: 25, color: C.ink }}>“You always made everything about you.”</Text>
        <T v="main" color={C.bodyInk} style={{ marginTop: 6, fontFamily: F.sansMd, fontSize: 13, lineHeight: 19 }}>
          It jumped your heart 19 beats. Pausing first kept you under your line.
        </T>
      </Panel>

      <Card r20 style={{ marginTop: 12, paddingVertical: 14 }}>
        <T v="labelSm">Your pause line, saved to your watch</T>
        <Text style={{ marginTop: 6, fontFamily: F.serifItalic, fontSize: 17, lineHeight: 24, color: C.ink }}>“I care about this, but I need 20 minutes. I’ll come back.”</Text>
      </Card>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn to="/live">I’m ready for the real one</Btn>
        <TextBtn to="/rehearsal" tone="deep">Run it again</TextBtn>
      </View>
    </Screen>
  );
}
