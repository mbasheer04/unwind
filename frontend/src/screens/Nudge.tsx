import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { Logo } from '@/components/unwind/Icon';
import { Row, Screen } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { reset } from '@/lib/nav';
import { useSnapshot } from '@/services/useSnapshot';
import { useStore } from '@/state/unwind';

/** 7 Proactive nudge: what a notification opens to. Clock, headline and reason come from now + the body snapshot. */
export function Nudge() {
  const patch = useStore((s) => s.patch);
  const snap = useSnapshot();
  const now = new Date();
  const hour = now.getHours();
  const late = hour >= 23 || hour < 5;
  const racing = !!snap && snap.heartNow - snap.heartUsualAtThisHour >= 15;
  const headline =
    racing && late ? 'Your heart is racing and it’s late.'
    : racing ? 'Your heart is racing.'
    : late ? 'It’s late and you’re still up.'
    : 'Checking in on you.';

  useEffect(() => {
    patch({ nudgeSeen: true });
  }, [patch]);

  return (
    <Screen tone="night" contentStyle={{ paddingHorizontal: 16 }}>
      <View style={{ alignItems: 'center', marginTop: 28 }}>
        <Text style={{ fontFamily: F.serifRegular, fontSize: 80, lineHeight: 84, color: C.white }}>
          {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '')}
        </Text>
        <Text style={{ fontFamily: F.sansMd, fontSize: 15, color: C.lilac2, marginTop: 6 }}>
          {now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      </View>

      <View style={{ backgroundColor: C.white, borderRadius: 22, padding: 18, marginTop: 36 }}>
        <Row gap={8}>
          <Logo size={22} />
          <Text style={{ fontFamily: F.serif, fontSize: 14, color: C.ink }}>unwind</Text>
          <T v="note" style={{ marginLeft: 'auto', fontSize: 12 }}>now</T>
        </Row>
        <T v="body" style={{ marginTop: 12, fontFamily: F.serif, fontSize: 21, lineHeight: 26 }}>{headline}</T>
        <T v="body" color={C.bodyInk} style={{ marginTop: 6, lineHeight: 22 }}>I’m here. Want to say it out loud instead of texting them?</T>

        <View style={{ gap: 8, marginTop: 16 }}>
          <Btn to="/vent" size="md">Say it out loud</Btn>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn to="/affirm" params={{ mode: 'breathe' }} variant="light" size="sm" style={{ flex: 1 }}>Breathe with me</Btn>
            <Btn to="/affirm" params={{ mode: 'words' }} variant="light" size="sm" style={{ flex: 1 }}>Words for right now</Btn>
          </View>
          <TextBtn onPress={() => reset('/today')}>Not now</TextBtn>
        </View>
      </View>

      <View style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, marginTop: 16 }}>
        <T v="label" color={C.lilac2}>Why you got this</T>
        <T v="body" color={C.white} style={{ marginTop: 6, fontFamily: F.sansMd, fontSize: 14, lineHeight: 22 }}>
          {snap ? `Heart at ${snap.heartNow}. Your usual is around ${snap.heartUsualAtThisHour}.` : 'Reading your body…'}
        </T>
        <T v="note" color={C.lilac2} style={{ marginTop: 6 }}>Two nudges a day at most. You allowed late-night ones.</T>
        <TextBtn to="/settings" tone="pale">Change nudge settings</TextBtn>
      </View>
    </Screen>
  );
}
