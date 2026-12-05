import { View } from 'react-native';

import { Chips, Grid, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, Chip, NavIcon, Option, TextBtn } from '@/components/unwind/ui';
import { F } from '@/constants/unwind';
import { REASONS, SUPPORT } from '@/data';
import { useStore } from '@/state/unwind';

/** 2 Why are you here */
export function Why() {
  const reasons = useStore((s) => s.reasons);
  const support = useStore((s) => s.support);
  const toggleIn = useStore((s) => s.toggleIn);
  const patch = useStore((s) => s.patch);

  return (
    <Screen>
      <TopBar left={<NavIcon to="/" />} right={<T v="label">1 of 3</T>} />

      <T v="xl" style={{ marginTop: 24 }}>What brings you to Unwind?</T>
      <T v="sub" style={{ marginTop: 8 }}>Pick any. You can change this later.</T>

      <View style={{ marginTop: 20 }}>
        <Chips>
          {REASONS.map((r) => (
            <Chip key={r} label={r} size="lg" on={reasons.includes(r)} onPress={() => toggleIn('reasons', r)} />
          ))}
        </Chips>
      </View>

      <Card style={{ marginTop: 28, padding: 18 }}>
        <T v="body" style={{ fontFamily: F.sansSb, fontSize: 17, lineHeight: 23 }}>
          Are you getting support for your mental health right now?
        </T>
        <T v="note" style={{ marginTop: 6, fontSize: 13 }}>
          Optional. It helps me know when to point you to a person, not just an app. It stays private.
        </T>
        <View style={{ marginTop: 14 }}>
          <Grid cols={3}>
            {SUPPORT.map((x) => (
              <Option key={x} label={x} on={support === x} onPress={() => patch({ support: support === x ? '' : x })} />
            ))}
          </Grid>
        </View>
      </Card>

      <Spacer />
      <View style={{ gap: 10, paddingTop: 20 }}>
        <Btn to="/first-recording">Continue</Btn>
        <TextBtn to="/first-recording">Skip for now</TextBtn>
      </View>
    </Screen>
  );
}
