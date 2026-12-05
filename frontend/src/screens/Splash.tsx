import { StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/unwind/Icon';
import { Screen, Spacer } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { go } from '@/lib/nav';

/** 1 Splash */
export function Splash() {
  return (
    <Screen tone="lilac">
      <View pointerEvents="none" style={[s.ring, { width: 520, height: 520, left: -85, top: 20 }]} />
      <View pointerEvents="none" style={[s.ring, { width: 380, height: 380, left: -15, top: 90 }]} />

      <View style={{ marginTop: 96, alignItems: 'center' }}>
        <Logo size={96} bg="#FFFFFF" stroke={2} />
        <Text style={{ fontFamily: F.serif, fontSize: 40, lineHeight: 40, marginTop: 18, color: C.ink, letterSpacing: -0.4 }}>unwind</Text>
        <Text accessibilityRole="header" style={{ marginTop: 44, fontFamily: F.serifRegular, fontSize: 30, lineHeight: 39, textAlign: 'center', color: C.ink }}>
          {'We hear you.\nWe know you.\n'}
          <Text style={{ fontFamily: F.serif, color: C.primaryDeep }}>You come first.</Text>
        </Text>
      </View>

      <Spacer />
      <View style={{ gap: 10, paddingTop: 24 }}>
        <Btn to="/why">Let’s begin</Btn>
        <TextBtn to="/signin" tone="deep">
          I already have an account
        </TextBtn>
        <T v="note" center style={{ marginTop: 4 }}>
          A wellbeing coach, not therapy. In a crisis, call your local emergency number.{' '}
          <Text accessibilityRole="link" onPress={() => go('/crisis')} style={{ color: C.primaryDeep, textDecorationLine: 'underline' }}>
            Need a person now?
          </Text>
        </T>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: C.lilac2 },
});
