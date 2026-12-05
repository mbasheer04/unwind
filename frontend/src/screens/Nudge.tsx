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

/** 7 Proactive nudge: what a late-night notification opens to. Demo clock is fixed. */
export function Nudge() {
  const patch = useStore((s) => s.patch);
  const snap = useSnapshot();

  useEffect(() => {
    patch({ nudgeSeen: true });
  }, [patch]);

  return (
    <Screen tone="night" contentStyle={{ paddingHorizontal: 16 }}>
      <View style={{ alignItems: 'center', marginTop: 28 }}>
        <Text style={{ fontFamily: F.serifRegular, fontSize: 80, lineHeight: 84, color: C.white }}>1:47</Text>
        <Text style={{ fontFamily: F.sansMd, fontSize: 15, color: C.lilac2, marginTop: 6 }}>Saturday 5 December</Text>
      </View>

      <View style={{ backgroundColor: C.white, borderRadius: 22, padding: 18, marginTop: 36 }}>
        <Row gap={8}>
          <Logo size={22} />
          <Text style={{ fontFamily: F.serif, fontSize: 14, color: C.ink }}>unwind</Text>
          <T v="note" style={{ marginLeft: 'auto', fontSize: 12 }}>now</T>
        </Row>
        <T v="body" style={{ marginTop: 12, fontFamily: F.serif, fontSize: 21, lineHeight: 26 }}>Your heart is racing and it’s late.</T>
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
          Heart at {snap?.heartNow ?? 96} while still for 12 minutes. Your usual at this hour is {snap?.heartUsualAtThisHour ?? 58}.
        </T>
        <T v="note" color={C.lilac2} style={{ marginTop: 6 }}>Two nudges a day at most. You allowed late-night ones.</T>
        <TextBtn to="/settings" tone="pale">Change nudge settings</TextBtn>
      </View>
    </Screen>
  );
}
