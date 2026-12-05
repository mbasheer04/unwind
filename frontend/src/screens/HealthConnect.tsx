import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, IconBox, NavIcon, Switch, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { reset } from '@/lib/nav';
import { services, type HealthSource } from '@/services';
import { useStore, useToast } from '@/state/unwind';

const SOURCES: { id: HealthSource; t: string; d: string; icon: IconName }[] = [
  { id: 'phone', t: 'Phone health app', d: 'Apple Health or Health Connect. Nothing to wear.', icon: 'phone' },
  { id: 'wear', t: 'A wearable', d: 'Watch or ring, such as Oura, Fitbit or Garmin', icon: 'watch' },
];

/** 5 Connect your health data (route /health) */
export function HealthConnect() {
  const source = useStore((s) => s.healthSource);
  const layers = useStore((s) => s.healthLayers);
  const patch = useStore((s) => s.patch);
  const toast = useToast((s) => s.show);
  const [connecting, setConnecting] = useState(false);

  const connect = async () => {
    if (connecting) return;
    setConnecting(true);
    try {
      const res = await services().health.connect(source, layers);
      patch({ healthConnected: res.ok, onboarded: true, signedIn: true });
      if (!res.ok) toast('Couldn’t connect. You can try again in Settings.');
      reset('/today');
    } catch {
      setConnecting(false);
      toast('Couldn’t connect just now. Try again, or do this later.');
    }
  };

  const later = () => {
    patch({ healthConnected: false, onboarded: true, signedIn: true });
    reset('/today');
  };

  return (
    <Screen>
      <TopBar left={<NavIcon to="/heard" />} right={<T v="label">Last step</T>} />

      <T v="xl" style={{ marginTop: 16 }}>Let your body talk too</T>
      <T v="sub" style={{ marginTop: 8 }}>Sleep, heart rate and steps help me notice a rough day before you tell me.</T>

      <View style={{ gap: 10, marginTop: 20 }}>
        {SOURCES.map((x) => {
          const sel = x.id === source;
          return (
            <Pressable
              key={x.id}
              accessibilityRole="radio"
              aria-selected={sel}
              onPress={() => patch({ healthSource: x.id })}
              style={[s.source, { borderWidth: sel ? 2 : 1.5, borderColor: sel ? C.primary : C.line }]}>
              <IconBox name={x.icon} />
              <View style={{ flex: 1 }}>
                <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>{x.t}</T>
                <T v="small" style={{ marginTop: 2, fontSize: 13, lineHeight: 18 }}>{x.d}</T>
              </View>
              <View style={[s.radio, sel && { backgroundColor: C.primary, boxShadow: 'inset 0 0 0 3px #FFFFFF' }]} />
            </Pressable>
          );
        })}
      </View>

      <T v="label" style={{ marginTop: 20 }}>What I pay attention to</T>
      <Card style={{ marginTop: 10, paddingVertical: 4, paddingHorizontal: 16 }}>
        <View style={[s.listRow]}>
          <View style={{ flex: 1 }}>
            <T v="main">Your body</T>
            <T v="small">Sleep, heart rate, HRV, steps</T>
          </View>
          <Switch on={layers.body} onChange={(v) => patch({ healthLayers: { ...layers, body: v } })} label="Your body" />
        </View>
        <View style={[s.listRow, { borderBottomWidth: 0 }]}>
          <View style={{ flex: 1 }}>
            <T v="main">How your voice sounds</T>
            <T v="small">Pace and tone, not words. Yours only.</T>
          </View>
          <Switch on={layers.voice} onChange={(v) => patch({ healthLayers: { ...layers, voice: v } })} label="How your voice sounds" />
        </View>
      </Card>
      <T v="note" style={{ marginTop: 12 }}>I never record the other person on a call. Their words only ever come from you.</T>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn onPress={connect} disabled={connecting}>{connecting ? 'Connecting…' : 'Connect and finish'}</Btn>
        <TextBtn onPress={later}>Do this later</TextBtn>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  source: { flexDirection: 'row', gap: 14, alignItems: 'center', padding: 16, borderRadius: 18, backgroundColor: C.white },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.primary },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
});
