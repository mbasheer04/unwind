import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Wave, type IconName } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, ErrorText, Field, IconBox, NavIcon, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { go } from '@/lib/nav';
import { fmtClock, useRecorder } from '@/services/useRecorder';
import { useStore } from '@/state/unwind';

const WAYS: { t: string; d: string; icon: IconName }[] = [
  { t: 'The mic button, anywhere in the app', d: 'Tap or hold, like a voice note', icon: 'mic' },
  { t: 'Double-tap the back of your phone', d: 'Opens me from any app. Set it up later.', icon: 'phone' },
  { t: 'During your calls, if you want', d: 'Only you: your heart and your tone. Never them.', icon: 'call' },
];

/** 3 First recording */
export function FirstRecording() {
  const patch = useStore((s) => s.patch);
  const note = useStore((s) => s.firstNote);
  const rec = useRecorder('onboarding');
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (busy || rec.starting) return;
    if (rec.recording) {
      const r = await rec.stop();
      if (r) patch({ firstNote: r.transcript });
    } else {
      await rec.start();
    }
  };

  const done = async () => {
    if (busy) return;
    setBusy(true);
    if (rec.recording) {
      const r = await rec.stop();
      if (!r) {
        // Nothing heard / failed: stay so the message shows and they can try again.
        setBusy(false);
        return;
      }
      patch({ firstNote: r.transcript });
    }
    go('/heard');
    setBusy(false);
  };

  const status = rec.starting ? 'Getting ready…' : rec.transcribing ? 'Writing that down…' : rec.recording ? `Listening, ${fmtClock(rec.seconds)}` : note ? 'Got it. Tap to add more' : 'Tap to talk';
  const shown = rec.recording ? rec.transcript : note;

  return (
    <Screen>
      <TopBar left={<NavIcon to="/why" />} right={<T v="label">2 of 3</T>} />

      <T v="xl" style={{ marginTop: 16 }}>Tell me what’s going on.</T>
      <T v="sub" style={{ marginTop: 8 }}>No right way to say it. A minute is plenty.</T>

      {typing ? (
        <View style={{ marginTop: 18 }}>
          <T v="label">Type it here</T>
          <View style={{ marginTop: 8 }}>
            <Field accessibilityLabel="Type it here" multiline value={note} onChangeText={(t) => patch({ firstNote: t })} placeholder="Start anywhere. Gaps are fine." />
          </View>
        </View>
      ) : (
        <View style={{ marginTop: 18, alignItems: 'center' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={rec.recording ? 'Stop recording' : 'Start recording'}
            aria-selected={rec.recording}
            onPress={toggle}
            style={[s.recBtn, rec.recording && { boxShadow: '0 0 0 14px #DCD4F7' }]}>
            <Wave size={48} />
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={{ marginTop: 18, fontFamily: F.sansSb, fontSize: 15, color: C.ink }}>
            {status}
          </Text>
          {rec.error ? <ErrorText>{rec.error}</ErrorText> : null}
          {shown ? (
            <Text style={{ marginTop: 12, textAlign: 'center', fontFamily: F.serifItalic, fontSize: 17, lineHeight: 25, color: C.primaryDeep }}>
              “{shown}”
            </Text>
          ) : null}
        </View>
      )}

      <T v="label" style={{ marginTop: 20 }}>Three ways to reach me</T>
      <Card style={{ marginTop: 10, paddingVertical: 4, paddingHorizontal: 16 }}>
        {WAYS.map((w, i) => (
          <View key={w.t} style={[s.listRow, i === WAYS.length - 1 && { borderBottomWidth: 0 }]}>
            <IconBox name={w.icon} small />
            <View style={{ flex: 1 }}>
              <T v="main">{w.t}</T>
              <T v="small">{w.d}</T>
            </View>
          </View>
        ))}
      </Card>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn onPress={done} disabled={busy}>Done, that’s it for now</Btn>
        <TextBtn
          onPress={() => {
            if (rec.recording) rec.discard();
            setTyping((t) => !t);
          }}>
          {typing ? 'I’d rather talk' : 'I’d rather type'}
        </TextBtn>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  recBtn: { width: 96, height: 96, borderRadius: 48, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
});
