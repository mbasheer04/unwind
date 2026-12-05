import { Text, View } from 'react-native';

import { FadeUp } from '@/components/unwind/anim';
import { Grid, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, IconBox, NavIcon, Option, Panel, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { reset } from '@/lib/nav';
import { useStore, type CueAnswer } from '@/state/unwind';

const OPTIONS: Exclude<CueAnswer, ''>[] = ['Yes', 'A bit', 'Not really'];
const BEFORE = 96;
const NOW = 74;

const REPLY: Record<Exclude<CueAnswer, ''>, string> = {
  Yes: 'Saying it out loud has helped you 5 of 6 times. Breathing, 1 of 4. I’ll offer talking first next time.',
  'A bit': 'A bit is still something. I’ll note what you tried and keep offering what works best for you.',
  'Not really': 'Thanks for telling me straight. That helps me pick better next time. If it still feels like too much, a person can help.',
};

/** 10 Did that help */
export function CueCheck() {
  const cue = useStore((s) => s.cue);
  const patch = useStore((s) => s.patch);

  return (
    <Screen>
      <TopBar left={<NavIcon to="/today" kind="close" />} right={<T v="label">15 minutes later</T>} />

      <T v="xl" style={{ marginTop: 20 }}>Your heart settled by {BEFORE - NOW} beats</T>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
        <Card style={{ flex: 1 }}>
          <T v="labelSm">Before</T>
          <Text style={{ marginTop: 8, fontFamily: F.serifRegular, fontSize: 40, lineHeight: 40, color: C.ink }}>{BEFORE}</Text>
          <T v="small" style={{ marginTop: 6, fontSize: 13 }}>Voice fast and shaky</T>
        </Card>
        <Panel style={{ flex: 1, borderRadius: 18, padding: 16 }}>
          <T v="labelSm" color={C.primaryDeep}>Now</T>
          <Text style={{ marginTop: 8, fontFamily: F.serifRegular, fontSize: 40, lineHeight: 40, color: C.primaryInk }}>{NOW}</Text>
          <T v="small" color={C.primaryDeep} style={{ marginTop: 6, fontSize: 13 }}>Slower and steadier</T>
        </Panel>
      </View>

      <T v="md" style={{ marginTop: 24, fontSize: 20, lineHeight: 25 }}>Did that help?</T>
      <View style={{ marginTop: 12 }}>
        <Grid cols={3}>
          {OPTIONS.map((o) => (
            <Option key={o} label={o} on={cue === o} onPress={() => patch({ cue: o })} />
          ))}
        </Grid>
      </View>

      {cue ? (
        <FadeUp k={cue}>
          <Card style={{ marginTop: 20, flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14 }}>
            <IconBox name="bars" small />
            <T v="main" style={{ flex: 1, fontFamily: F.sansMd, lineHeight: 21 }}>{REPLY[cue]}</T>
          </Card>
        </FadeUp>
      ) : null}

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn onPress={() => reset('/today')}>Start my wind-down</Btn>
        {cue === 'Not really' ? <TextBtn to="/crisis" tone="deep">Talk to a person</TextBtn> : <TextBtn to="/patterns" tone="deep">See what’s working</TextBtn>}
      </View>
    </Screen>
  );
}
