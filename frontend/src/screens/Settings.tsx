import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, Field, NavIcon, Sheet, Switch, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { go, reset } from '@/lib/nav';
import { useStore, useToast } from '@/state/unwind';

function SwitchRow({ title, sub, on, onChange, last }: { title: string; sub: string; on: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }}>
      <View style={{ flex: 1 }}>
        <T v="main">{title}</T>
        <T v="small">{sub}</T>
      </View>
      <Switch on={on} onChange={onChange} label={title} />
    </View>
  );
}

function LinkRow({ title, onPress, last, danger }: { title: string; onPress: () => void; last?: boolean; danger?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }}>
      <T v="main" color={danger ? '#B3412A' : undefined} style={{ flex: 1 }}>{title}</T>
      {danger ? null : <Icon name="chevron" size={18} color={C.muted} />}
    </Pressable>
  );
}

/** Added: settings, nudge controls, privacy and sign out. Reached from the person icon on Today. */
export function Settings() {
  const s = useStore();
  const toast = useToast((t) => t.show);
  const [confirm, setConfirm] = useState(false);

  const wipe = () => {
    s.resetDemo();
    setConfirm(false);
    toast('Everything deleted from this device');
    reset('/');
  };

  return (
    <Screen>
      <TopBar left={<NavIcon to="/today" />} center={<Text style={{ fontFamily: F.serif, fontSize: 16, color: C.ink }}>Settings</Text>} right={<View style={{ width: 30 }} />} />

      <T v="label" style={{ marginTop: 20 }}>What should I call you?</T>
      <View style={{ marginTop: 8 }}>
        <Field
          accessibilityLabel="What should I call you?"
          value={s.name}
          maxLength={30}
          onChangeText={(v) => s.patch({ name: v })}
          onBlur={() => {
            if (!s.name.trim()) s.patch({ name: 'Friend' });
          }}
        />
      </View>

      <T v="label" style={{ marginTop: 24 }}>Nudges</T>
      <Card style={{ marginTop: 8, paddingVertical: 4 }}>
        <SwitchRow title="Late-night check-ins" sub="When your body looks restless after 11pm" on={s.nudgeLate} onChange={(v) => s.patch({ nudgeLate: v })} />
        <SwitchRow title="Morning note" sub="What your night looked like" on={s.nudgeMorning} onChange={(v) => s.patch({ nudgeMorning: v })} last />
      </Card>
      <T v="note" style={{ marginTop: 8 }}>Two nudges a day at most, whatever you choose.</T>

      <T v="label" style={{ marginTop: 20 }}>What I pay attention to</T>
      <Card style={{ marginTop: 8, paddingVertical: 4 }}>
        <SwitchRow
          title="Your body"
          sub={s.healthConnected ? 'Connected' : 'Not connected yet'}
          on={s.healthLayers.body}
          onChange={(v) => s.patch({ healthLayers: { ...s.healthLayers, body: v } })}
        />
        <SwitchRow
          title="How your voice sounds"
          sub="Pace and tone, never the other person"
          on={s.healthLayers.voice}
          onChange={(v) => s.patch({ healthLayers: { ...s.healthLayers, voice: v } })}
        />
        <LinkRow title={s.healthConnected ? 'Change health source' : 'Connect health data'} onPress={() => go('/health')} last />
      </Card>

      <T v="label" style={{ marginTop: 20 }}>You and your data</T>
      <Card style={{ marginTop: 8, paddingVertical: 4 }}>
        <LinkRow title="Redo my setup" onPress={() => go('/why')} />
        <LinkRow title="Reach a person now" onPress={() => go('/crisis')} />
        <LinkRow title="Delete everything" danger onPress={() => setConfirm(true)} last />
      </Card>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 20 }}>
        <Btn
          variant="light"
          onPress={() => {
            s.signOut();
            reset('/');
          }}>
          Sign out
        </Btn>
        <T v="note" center>A wellbeing coach, not therapy.</T>
        <Pressable accessibilityRole="button" onLongPress={() => go('/engine')} delayLongPress={600} style={{ alignSelf: 'center', paddingVertical: 8 }}>
          <T v="note" center style={{ opacity: 0.6 }}>Unwind prototype 1.0</T>
        </Pressable>
      </View>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Delete everything">
        <T v="md" style={{ fontSize: 22, lineHeight: 26 }}>Delete everything?</T>
        <T v="sub" style={{ marginTop: 8 }}>This removes your recordings, patterns and settings from this device. It can’t be undone.</T>
        <View style={{ gap: 8, marginTop: 16 }}>
          <Btn size="md" onPress={wipe}>Yes, delete everything</Btn>
          <TextBtn onPress={() => setConfirm(false)}>Keep my data</TextBtn>
        </View>
      </Sheet>
    </Screen>
  );
}
