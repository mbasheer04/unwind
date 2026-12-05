import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';

import { Chips, Row, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, Chip, NavIcon, Panel, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { swap } from '@/lib/nav';
import { fmtClock } from '@/services/useRecorder';
import { useStore, type Moment } from '@/state/unwind';

const LINE = 92;
const WHO = ['Mum', 'Priya', 'Someone else'];
const NOTES = ['You started talking faster.', 'You cut in twice.', 'Your voice got quieter.'];
const POINTS = 30;

/** Demo heart-rate script: calm, then two spikes. The backend will stream the real signal. */
const scriptHr = (t: number) => {
  if (t >= 6 && t <= 8) return 101 - (t - 6);
  if (t >= 14 && t <= 16) return 97 - (t - 14);
  return 80 + Math.round(Math.sin(t / 2) * 3);
};

const yFor = (hr: number) => 66 - ((Math.min(108, Math.max(66, hr)) - 66) / 42) * 60;

function Pill({ text, bg, color = C.ink, dashed }: { text: string; bg?: string; color?: string; dashed?: boolean }) {
  return (
    <View
      style={{
        paddingVertical: dashed ? 5.5 : 7,
        paddingHorizontal: dashed ? 9.5 : 11,
        borderRadius: 14,
        backgroundColor: bg,
        borderWidth: dashed ? 1.5 : 0,
        borderStyle: 'dashed',
        borderColor: C.lilac3,
      }}>
      <Text style={{ fontFamily: F.sansSb, fontSize: 12, color }}>{text}</Text>
    </View>
  );
}

function ConsentRow({ label, pill, last }: { label: string; pill: React.ReactNode; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }}>
      <T v="main" style={{ flex: 1 }}>{label}</T>
      {pill}
    </View>
  );
}

/** 15 Real conversation: consent, then live tracking of you only. */
export function LiveCapture() {
  const patch = useStore((s) => s.patch);
  const callWith = useStore((s) => s.callWith);
  const layers = useStore((s) => s.healthLayers);
  const [live, setLive] = useState(false);
  const [t, setT] = useState(0);
  const [series, setSeries] = useState<number[]>(() => Array(POINTS).fill(80));
  const [moments, setMoments] = useState<Moment[]>([]);
  const lastMoment = useRef(-10);

  // One tick a second: advance the clock, the heart-rate line and any marked moment together.
  useEffect(() => {
    if (!live) return;
    let tick = 0;
    const id = setInterval(() => {
      tick += 1;
      setT(tick);
      const next = scriptHr(tick);
      setSeries((s) => [...s.slice(1), next]);
      if (next > LINE && tick - lastMoment.current > 5) {
        lastMoment.current = tick;
        setMoments((m) => [...m, { t: fmtClock(tick), hr: next, note: NOTES[m.length % NOTES.length] }]);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [live]);

  const hr = series[series.length - 1];
  const above = hr > LINE;
  const pts = series.map((v, i) => `${((i / (POINTS - 1)) * 310).toFixed(1)},${yFor(v).toFixed(1)}`).join(' ');
  const lineY = yFor(LINE);

  const end = () => {
    patch({ callSecs: t, moments: moments.length ? moments : [{ t: '0:06', hr: 101, note: NOTES[0] }] });
    swap('/debrief');
  };

  if (!live) {
    return (
      <Screen>
        <TopBar left={<NavIcon to="/heartbreak" />} right={<T v="label">Before you start</T>} />
        <T v="xl" style={{ marginTop: 16 }}>Who’s the talk with?</T>
        <T v="sub" style={{ marginTop: 8 }}>I’ll keep an eye on you, not them.</T>
        <View style={{ marginTop: 18 }}>
          <Chips>
            {WHO.map((w) => (
              <Chip key={w} label={w} size="lg" on={callWith === w} onPress={() => patch({ callWith: w })} />
            ))}
          </Chips>
        </View>
        <Card style={{ marginTop: 24, paddingVertical: 4 }}>
          <ConsentRow label="Your heart" pill={<Pill text={layers.body ? 'On' : 'Off'} bg={layers.body ? C.lilac : C.line} />} />
          <ConsentRow label="Your tone" pill={<Pill text={layers.voice ? 'On' : 'Off'} bg={layers.voice ? C.lilac : C.line} />} />
          <ConsentRow label="Their words" pill={<Pill text="Never recorded" dashed />} last />
        </Card>
        <T v="note" style={{ marginTop: 12 }}>You can change these in Settings. Tell the other person you’re using a coaching app if you’d like to.</T>
        <Spacer />
        <View style={{ gap: 8, paddingTop: 16 }}>
          <Btn onPress={() => setLive(true)}>Start tracking</Btn>
          <TextBtn to="/heartbreak">Not now</TextBtn>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <TopBar
        left={
          <Row gap={8}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.green }} />
            <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: C.ink }}>Listening to you</Text>
          </Row>
        }
        right={<T v="label">{fmtClock(t)}</T>}
      />

      <T v="lg" style={{ marginTop: 16 }}>Call with {callWith}</T>
      <Row gap={6} style={{ marginTop: 10, flexWrap: 'wrap' }}>
        {layers.body ? <Pill text="Your heart" bg={C.lilac} color={C.primaryInk} /> : null}
        {layers.voice ? <Pill text="Your tone" bg={C.lilac} color={C.primaryInk} /> : null}
        <Pill text="Not their words" dashed color={C.muted} />
      </Row>

      <Card r20 style={{ marginTop: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Row gap={6} style={{ alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.serifRegular, fontSize: 44, lineHeight: 48, color: C.ink }}>{hr}</Text>
            <T v="label">bpm</T>
          </Row>
          <Pill text={above ? 'Feeling: tense' : 'Feeling: steady'} bg={above ? C.coralBg : C.greenBg} />
        </View>
        <View style={{ marginTop: 10 }} accessible accessibilityRole="image" accessibilityLabel={`Heart rate during the call. Now ${hr}. Your line is ${LINE}.`}>
          <Svg width="100%" height={72} viewBox="0 0 310 72" preserveAspectRatio="xMidYMid meet">
            <Line x1="0" y1={lineY} x2="310" y2={lineY} stroke={C.lilac3} strokeWidth="1.5" strokeDasharray="5 4" />
            <Polyline points={pts} fill="none" stroke={C.primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
      </Card>

      <T v="label" style={{ marginTop: 16 }}>Moments your body marked</T>
      <Card style={{ marginTop: 8, paddingVertical: 0 }}>
        {moments.length === 0 ? (
          <View style={{ paddingVertical: 12 }}>
            <T v="note" style={{ fontSize: 13.5 }}>Nothing yet. I’ll mark it when your heart goes over your line.</T>
          </View>
        ) : null}
        {moments.map((m, i) => (
          <View key={m.t} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: i === moments.length - 1 ? 0 : 1, borderBottomColor: C.line }}>
            <Text style={{ fontFamily: F.serif, fontSize: 17, width: 44, color: C.ink }}>{m.t}</Text>
            <T v="main" style={{ flex: 1, fontFamily: F.sansMd, fontSize: 13.5, lineHeight: 19 }}>Heart {m.hr}. {m.note}</T>
          </View>
        ))}
      </Card>

      <Panel style={{ marginTop: 12, borderRadius: 18 }}>
        <T v="main" color={C.bodyInk} style={{ fontFamily: F.sansMd, fontSize: 13, lineHeight: 19.5 }}>
          If you go over your line, your watch taps once to remind you of your pause line.
        </T>
      </Panel>

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn onPress={end}>Call ended, let’s reflect</Btn>
        <TextBtn to="/heartbreak">Stop tracking, don’t save</TextBtn>
      </View>
    </Screen>
  );
}
