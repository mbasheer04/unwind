import { Text, View } from 'react-native';

import { Icon } from '@/components/unwind/Icon';
import { Chips, Row, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, Chip, NavIcon, Panel, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { FEEL_WORDS } from '@/data';
import { go, swap } from '@/lib/nav';
import { useStore, useToast } from '@/state/unwind';

const duration = (secs: number) => (secs < 60 ? `${Math.max(1, secs)} sec` : `${Math.round(secs / 60)} min`);

/** 16 Debrief: help me understand you */
export function Debrief() {
  const callWith = useStore((s) => s.callWith);
  const secs = useStore((s) => s.callSecs);
  const moments = useStore((s) => s.moments);
  const feels = useStore((s) => s.debriefFeels);
  const second = useStore((s) => s.debriefSecond);
  const toggleIn = useStore((s) => s.toggleIn);
  const patch = useStore((s) => s.patch);
  const toast = useToast((s) => s.show);

  const first = moments[0];
  const next = moments[1];
  const learnings = [
    ...(feels.includes('Judged') ? ['Feeling judged speeds you up and raises your heart fast.'] : []),
    ...(feels.length && !feels.includes('Judged') ? [`You named it as: ${feels.join(', ').toLowerCase()}.`] : []),
    `Money and moving home are sore spots with ${callWith} right now.`,
  ];

  const save = () => {
    patch({ learnings });
    toast('Added to what I know about you');
    swap('/feelings');
  };

  return (
    <Screen>
      <TopBar left={<NavIcon to="/today" kind="close" />} right={<T v="label">Call with {callWith}, {duration(secs)}</T>} />

      <T v="lg" style={{ marginTop: 14 }}>Help me understand you</T>
      <T v="sub" style={{ marginTop: 6 }}>Your body marked {moments.length} moment{moments.length === 1 ? '' : 's'}. A few words each is enough.</T>

      {first ? (
        <Card r20 style={{ marginTop: 16 }}>
          <Row>
            <Text style={{ fontFamily: F.serif, fontSize: 18, color: C.ink }}>{first.t}</Text>
            <T v="note" style={{ flex: 1, fontSize: 12.5 }}>Heart {first.hr}. {first.note}</T>
          </Row>
          <Text style={{ marginTop: 10, fontFamily: F.serifItalic, fontSize: 16, lineHeight: 23, color: C.primaryInk }}>
            “She asked when I’m moving back home, like the breakup proves I can’t cope alone.”
          </Text>
          <T v="labelSm" style={{ marginTop: 12 }}>How did it feel?</T>
          <View style={{ marginTop: 8 }}>
            <Chips>
              {FEEL_WORDS.map((f) => (
                <Chip key={f} label={f} size="sm" on={feels.includes(f)} onPress={() => toggleIn('debriefFeels', f)} />
              ))}
            </Chips>
          </View>
        </Card>
      ) : null}

      {next ? (
        <Card r20 style={{ marginTop: 10, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontFamily: F.serif, fontSize: 18, color: C.ink }}>{next.t}</Text>
          <T v="small" style={{ flex: 1, lineHeight: 16 }}>Heart {next.hr}. {next.note}</T>
          {second ? (
            <Row gap={4}>
              <Icon name="check" size={16} color={C.primaryDeep} />
              <T v="label" color={C.primaryDeep}>Told me</T>
            </Row>
          ) : (
            <Btn variant="light" onPress={() => go('/vent', { from: 'debrief' })} style={{ width: 'auto', height: 36, paddingHorizontal: 14, borderRadius: 18 }}>
              <Text style={{ fontFamily: F.sansSb, fontSize: 13, color: C.primaryInk }}>Tell me</Text>
            </Btn>
          )}
        </Card>
      ) : null}
      {moments.length > 2 ? <T v="note" style={{ marginTop: 8 }}>{moments.length - 2} more marked. We’ll go through them next time.</T> : null}

      <Panel style={{ marginTop: 14, padding: 16 }}>
        <T v="labelSm" color={C.primaryDeep}>What I’m learning about you</T>
        <View style={{ marginTop: 8, gap: 2 }}>
          {learnings.map((l) => (
            <View key={l} style={{ flexDirection: 'row', gap: 8 }}>
              <T v="main" style={{ fontFamily: F.sansMd, lineHeight: 21 }}>•</T>
              <T v="main" style={{ flex: 1, fontFamily: F.sansMd, lineHeight: 21 }}>{l}</T>
            </View>
          ))}
        </View>
      </Panel>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn onPress={save}>Add to what you know about me</Btn>
        <TextBtn onPress={() => swap('/feelings')}>Skip this time</TextBtn>
      </View>
    </Screen>
  );
}
