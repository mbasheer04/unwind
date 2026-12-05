import { Pressable, View } from 'react-native';

import { Icon } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { CRISIS_LINES } from '@/data';
import { back } from '@/lib/nav';

/** Added: reach a person. Reachable from Splash, Today, Settings and the "Not really" answer. */
export function Crisis() {
  // Back if there is a screen to go back to, else Today (cold load).
  const leave = () => back('/today');

  return (
    <Screen>
      <TopBar
        left={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={leave}
            style={{ width: 40, height: 40, marginLeft: -10, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={22} color={C.ink} />
          </Pressable>
        }
      />
      <T v="xl" style={{ marginTop: 20 }}>You don’t have to carry this alone</T>
      <T v="sub" style={{ marginTop: 8 }}>Unwind is a coach, not a clinician. If things feel unsafe or too big, reach a person.</T>

      <View style={{ gap: 10, marginTop: 24 }}>
        {CRISIS_LINES.map((c) => (
          <Card key={c.t}>
            <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>{c.t}</T>
            <T v="body" color={C.bodyInk} style={{ marginTop: 4, fontFamily: F.sansMd, fontSize: 13.5, lineHeight: 20 }}>{c.d}</T>
          </Card>
        ))}
      </View>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 20 }}>
        <Btn to="/vent">Talk it out here instead</Btn>
        <TextBtn onPress={leave}>I’m safe, take me back</TextBtn>
      </View>
    </Screen>
  );
}
