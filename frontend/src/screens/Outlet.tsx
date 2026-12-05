import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FadeUp } from '@/components/unwind/anim';
import { Icon, Wave } from '@/components/unwind/Icon';
import { LiveBars } from '@/components/unwind/LiveBars';
import { Row, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, ErrorText, NavIcon, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { swap } from '@/lib/nav';
import { fmtClock, useRecorder } from '@/services/useRecorder';
import { useToast } from '@/state/unwind';

type Kind = 'scream' | 'sing' | 'song' | 'hum';
type Phase = 'idle' | 'recording' | 'working' | 'done';

const CFG: Record<Kind, { title: string; prompt: string; cta: string; done: string }> = {
  scream: { title: 'Scream jar', prompt: 'Shout into it. Everything you can’t say to them.', cta: 'Tap, then shout', done: 'Emptied. That was a lot to carry.' },
  sing: { title: 'Sing it out', prompt: 'Sing, hum, or talk. I’ll turn it into a song.', cta: 'Tap, then sing', done: 'Your song is ready.' },
  song: { title: 'Your song', prompt: 'Turning what you said into something to belt along to.', cta: '', done: 'Your song is ready.' },
  hum: { title: 'Hum or breathe', prompt: 'Breathe in for 4, hum out for 6. Let the sound slow down.', cta: 'Tap, then hum', done: 'Your breath slowed. That counts.' },
};

const isKind = (k: string | undefined): k is Kind => !!k && k in CFG;

/** Added: one screen for the three "no words needed" outlets and the song made from an unsent note. */
export function Outlet() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  if (!isKind(kind)) return <Redirect href="/unsent" />;
  return <OutletInner key={kind} kind={kind} />;
}

function OutletInner({ kind }: { kind: Kind }) {
  const toast = useToast((s) => s.show);
  const cfg = CFG[kind];
  const rec = useRecorder('outlet');
  const [phase, setPhase] = useState<Phase>(kind === 'song' ? 'working' : 'idle');
  const [fill, setFill] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (phase !== 'working') return;
    timer.current = setTimeout(() => setPhase('done'), 2200);
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, [phase]);

  // Jar fills with how loud you are, up to full. Adjusted while rendering, no effect.
  const [lastLevel, setLastLevel] = useState(0);
  if (lastLevel !== rec.level) {
    setLastLevel(rec.level);
    if (kind === 'scream' && phase === 'recording') setFill((f) => Math.min(100, f + rec.level * 2.2));
  }

  const begin = async () => {
    await rec.start();
    setPhase('recording');
  };

  const end = async () => {
    await rec.stop();
    if (kind === 'scream') setFill(0);
    setPhase(kind === 'sing' ? 'working' : 'done');
  };

  const leave = (msg: string) => {
    toast(msg);
    swap('/cue');
  };

  const song = kind === 'sing' || kind === 'song';
  // Mic failed to start: show idle again with the error.
  const showError = phase === 'recording' && !rec.recording && !rec.starting && !!rec.error;
  const shown: Phase = showError ? 'idle' : phase;

  return (
    <Screen tone="lilac">
      <TopBar
        left={<NavIcon to="/unsent" kind="close" />}
        center={<Text style={{ fontFamily: F.serif, fontSize: 16, color: C.ink }}>{cfg.title}</Text>}
        right={<View style={{ width: 30 }} />}
      />

      <T v="md" style={{ marginTop: 20 }}>{shown === 'done' ? cfg.done : cfg.prompt}</T>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, minHeight: 280 }}>
        {kind === 'scream' && (
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Jar ${Math.round(fill)} percent full`}
            style={{
              width: 150,
              height: 210,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderBottomLeftRadius: 60,
              borderBottomRightRadius: 60,
              borderWidth: 3,
              borderColor: C.primary,
              backgroundColor: C.white,
              overflow: 'hidden',
              justifyContent: 'flex-end',
            }}>
            <View style={{ height: `${fill}%`, backgroundColor: C.lilac3 }} />
          </View>
        )}
        {kind === 'hum' && (
          <View style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: C.lilac2, alignItems: 'center', justifyContent: 'center' }}>
            <View
              style={{
                width: 130,
                height: 130,
                borderRadius: 65,
                backgroundColor: C.primary,
                transform: [{ scale: shown === 'recording' ? 0.8 + rec.level * 0.4 : 0.8 }],
              }}
            />
          </View>
        )}
        {song && shown !== 'done' && (
          <Card style={{ width: '100%', paddingVertical: 18, flexDirection: 'row', alignItems: 'center' }}>
            <LiveBars level={rec.level} active={shown === 'recording'} height={48} />
          </Card>
        )}
        {song && shown === 'done' && (
          <FadeUp style={{ width: '100%' }}>
            <Card style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={playing ? 'Pause song' : 'Play song'}
                onPress={() => setPlaying((p) => !p)}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={playing ? 'pause' : 'play'} size={18} color={C.ink} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <T v="main">Unsent, the song</T>
                <T v="small">A demo tune. The real one comes from the backend.</T>
              </View>
            </Card>
          </FadeUp>
        )}

        {shown === 'recording' && <T v="label">{fmtClock(rec.seconds)}</T>}
        {shown === 'working' && <T v="label">Writing your song…</T>}
        {rec.error ? <ErrorText>{rec.error}</ErrorText> : null}
      </View>

      <Spacer min={0} />
      <View style={{ gap: 8 }}>
        {shown === 'idle' && (
          <Btn onPress={begin} disabled={rec.starting}>
            <Row gap={8}>
              <Wave size={22} stroke={2.4} />
              <Text style={{ fontFamily: F.sansSb, fontSize: 16, color: C.white }}>{cfg.cta}</Text>
            </Row>
          </Btn>
        )}
        {shown === 'recording' && <Btn onPress={end}>I’m done</Btn>}
        {shown === 'done' && (
          <>
            <Btn onPress={() => leave(kind === 'scream' || kind === 'hum' ? 'Let go. Nothing was saved.' : 'Song kept in your private library')}>
              {song ? 'Keep it' : 'Continue'}
            </Btn>
            {song && <TextBtn onPress={() => leave('Let go. Nothing was saved.')}>Let it go instead</TextBtn>}
          </>
        )}
        {shown === 'working' && <Btn disabled>Please wait</Btn>}
        <T v="note" center style={{ paddingTop: 4 }}>Private. Nothing here is sent to anyone.</T>
      </View>
    </Screen>
  );
}
