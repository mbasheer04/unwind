import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { FadeUp } from '@/components/unwind/anim';
import { Row, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, NavIcon, Panel, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { swap } from '@/lib/nav';
import { fmtClock } from '@/services/useRecorder';
import { useStore, type RunResult } from '@/state/unwind';

interface Step {
  who: 'you' | 'them';
  text: string;
  hr: number;
}

const LINE = 92;
const BASE_HR = 74;
const PAUSE_S = 60;
const EARLY_S = 10;

const FLOOD: Step[] = [
  { who: 'you', text: 'I just want to understand what happened.', hr: 78 },
  { who: 'them', text: 'Honestly? You always made everything about you.', hr: 96 },
  { who: 'you', text: 'That’s not fair, I literally', hr: 104 },
];
const CALM: Step[] = [
  { who: 'you', text: 'I just want to understand what happened.', hr: 76 },
  { who: 'them', text: 'Honestly? You always made everything about you.', hr: 88 },
  { who: 'you', text: 'I hear that. I’d like to understand how it felt for you.', hr: 86 },
];
const FLOOD_RUN: RunResult = { peak: 104, secondsAbove: 48, pace: 'Fast', cutIns: 3 };
const CALM_RUN: RunResult = { peak: 88, secondsAbove: 0, pace: 'Steady', cutIns: 0 };

type Phase = 'playing' | 'flooded' | 'pausing' | 'calm' | 'complete';

const yFor = (hr: number) => 90 - ((Math.min(112, Math.max(60, hr)) - 60) / 52) * 80;

function Orb({ children, bg = C.lilac3 }: { children?: React.ReactNode; bg?: string }) {
  return (
    <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      {children ?? <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.primary }} />}
    </View>
  );
}

/** 13 Rehearsal. A scripted run: the real one will stream mic + heart rate from the backend. */
export function Rehearsal() {
  const scenario = useStore((s) => s.scenario);
  const runs = useStore((s) => s.runs);
  const addRun = useStore((s) => s.addRun);

  // First run floods. Any later run in this session is the calm one.
  const [script, setScript] = useState<'flood' | 'calm'>(() => (runs.length === 0 ? 'flood' : 'calm'));
  const steps = script === 'flood' ? FLOOD : CALM;
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [pauseT, setPauseT] = useState(0);
  const [clock, setClock] = useState(0);
  const [runNo, setRunNo] = useState(runs.length + 1);
  const saved = useRef(false);

  // Session clock.
  useEffect(() => {
    const id = setInterval(() => setClock((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Reveal the script one line at a time.
  useEffect(() => {
    if (phase !== 'playing') return;
    const done = shown >= steps.length;
    const id = setTimeout(
      () => {
        if (done) setPhase(script === 'flood' ? 'flooded' : 'complete');
        else setShown((n) => n + 1);
      },
      done ? 500 : shown === 0 ? 600 : 1500,
    );
    return () => clearTimeout(id);
  }, [phase, shown, steps.length, script]);

  // Record a finished calm run exactly once.
  useEffect(() => {
    if (phase === 'complete' && !saved.current) {
      saved.current = true;
      addRun(CALM_RUN);
    }
  }, [phase, addRun]);

  // 60 second pause.
  useEffect(() => {
    if (phase !== 'pausing') return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setPauseT(n);
      if (n >= PAUSE_S) setPhase('calm');
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const visible = steps.slice(0, shown);
  const peakHr = visible.reduce((m, s) => Math.max(m, s.hr), BASE_HR);
  const lastHr = visible.length ? visible[visible.length - 1].hr : BASE_HR;
  const hr = phase === 'pausing' ? Math.round(lastHr - ((lastHr - 80) * pauseT) / PAUSE_S) : phase === 'calm' ? 80 : lastHr;
  const above = hr > LINE;

  const series = [BASE_HR, ...visible.map((s) => s.hr), ...(phase === 'calm' ? [80] : [])];
  const pts = series.map((v, i) => `${i * 53},${yFor(v).toFixed(1)}`).join(' ');
  const peakIdx = series.indexOf(Math.max(...series));
  const lineY = yFor(LINE);

  const startRun2 = () => {
    addRun(FLOOD_RUN);
    saved.current = false;
    setRunNo((n) => n + 1);
    setScript('calm');
    setShown(0);
    setPauseT(0);
    setPhase('playing');
  };

  return (
    <Screen tight>
      <TopBar
        left={<NavIcon to="/heartbreak" kind="close" label="End rehearsal" />}
        center={
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: F.serif, fontSize: 16, lineHeight: 19, color: C.ink }}>{scenario}</Text>
            <T v="note" style={{ fontSize: 12 }}>Run {runNo}, AI is playing them</T>
          </View>
        }
        right={<T v="label">{fmtClock(clock)}</T>}
      />

      <Card r20 style={{ marginTop: 14, paddingVertical: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Row gap={6} style={{ alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.serifRegular, fontSize: 44, lineHeight: 48, color: C.ink }}>{hr}</Text>
            <T v="label">bpm</T>
          </Row>
          <View style={{ paddingVertical: 7, paddingHorizontal: 11, borderRadius: 14, backgroundColor: above ? C.coralBg : C.greenBg }}>
            <Text style={{ fontFamily: F.sansSb, fontSize: 12, color: C.ink }}>{above ? 'Above your line' : 'Under your line'}</Text>
          </View>
        </View>
        <View style={{ marginTop: 10 }} accessible accessibilityRole="image" accessibilityLabel={`Heart rate chart. Peak ${peakHr}. Your line is ${LINE}.`}>
          <Svg width="100%" height={96} viewBox="0 0 318 96" preserveAspectRatio="xMidYMid meet">
            <Line x1="0" y1={lineY} x2="318" y2={lineY} stroke={C.lilac3} strokeWidth="1.5" strokeDasharray="5 4" />
            <SvgText x="0" y={lineY - 7} fontFamily={F.sansSb} fontSize="11" fill={C.muted}>{`Your line, ${LINE}`}</SvgText>
            <Polyline points={pts} fill="none" stroke={C.primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {series.length > 1 && <Circle cx={peakIdx * 53} cy={yFor(series[peakIdx])} r="5" fill={series[peakIdx] > LINE ? C.coral : C.primary} />}
          </Svg>
        </View>
      </Card>

      <View style={{ marginTop: 14, gap: 8 }} accessibilityLiveRegion="polite">
        {visible.map((s, i) => {
          const hot = s.hr > LINE;
          return s.who === 'you' ? (
            <FadeUp key={`${script}${runNo}${i}`} style={{ alignSelf: 'flex-end', maxWidth: '78%' }}>
              <View
                style={{
                  backgroundColor: hot ? C.coralBg : C.primary,
                  borderTopLeftRadius: 18,
                  borderTopRightRadius: 18,
                  borderBottomLeftRadius: 18,
                  borderBottomRightRadius: 4,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                }}>
                <Text style={{ fontFamily: F.sansMd, fontSize: 14, lineHeight: 20, color: hot ? C.ink : C.white }}>{s.text}</Text>
                <Text style={{ fontFamily: F.sansSb, fontSize: 11.5, marginTop: 6, color: hot ? C.muted : C.lilac2 }}>You, heart {s.hr}</Text>
              </View>
            </FadeUp>
          ) : (
            <FadeUp key={`${script}${runNo}${i}`} style={{ alignSelf: 'flex-start', maxWidth: '78%' }}>
              <View
                style={{
                  backgroundColor: C.white,
                  borderWidth: 1,
                  borderColor: C.line,
                  borderTopLeftRadius: 18,
                  borderTopRightRadius: 18,
                  borderBottomLeftRadius: 4,
                  borderBottomRightRadius: 18,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                }}>
                <Text style={{ fontFamily: F.sansMd, fontSize: 14, lineHeight: 20, color: C.ink }}>{s.text}</Text>
                <Text style={{ fontFamily: F.sansSb, fontSize: 11.5, marginTop: 6, color: C.muted }}>Them, played by AI</Text>
              </View>
            </FadeUp>
          );
        })}
      </View>

      <Spacer min={14} />
      <View>
        {phase === 'flooded' && (
          <FadeUp>
            <View style={{ backgroundColor: C.white, borderWidth: 2, borderColor: C.primary, borderRadius: 20, padding: 16 }}>
              <Text style={{ fontFamily: F.serif, fontSize: 20, lineHeight: 24, color: C.ink }}>You’re flooded. That’s ok.</Text>
              <T v="main" color={C.bodyInk} style={{ marginTop: 4, fontFamily: F.sansMd, fontSize: 13.5, lineHeight: 20 }}>
                Above your line, nobody hears well, not them and not you. Let’s pause for 60 seconds.
              </T>
              <View style={{ marginTop: 12 }}>
                <Btn
                  size="md"
                  onPress={() => {
                    setPauseT(0);
                    setPhase('pausing');
                  }}>Pause for 60 seconds</Btn>
              </View>
            </View>
          </FadeUp>
        )}
        {phase === 'pausing' && (
          <FadeUp>
            <Panel style={{ borderRadius: 20, padding: 16 }}>
              <Row gap={14}>
                <Orb />
                <View style={{ flex: 1 }}>
                  <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>Pausing, {fmtClock(Math.max(0, PAUSE_S - pauseT))} left</T>
                  <T v="main" color={C.primaryDeep} style={{ fontFamily: F.sansMd, fontSize: 13, lineHeight: 19 }}>In for 4, out for 6. Let your heart come down.</T>
                </View>
              </Row>
              {pauseT >= EARLY_S ? <TextBtn tone="deep" onPress={() => setPhase('calm')}>I’m ready, resume early</TextBtn> : null}
            </Panel>
          </FadeUp>
        )}
        {phase === 'calm' && (
          <FadeUp>
            <Panel style={{ borderRadius: 20, padding: 16 }}>
              <Row gap={14}>
                <Orb />
                <View style={{ flex: 1 }}>
                  <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>Heart back to 80</T>
                  <T v="main" color={C.primaryDeep} style={{ fontFamily: F.sansMd, fontSize: 13, lineHeight: 19 }}>Try it slower this time. Pause 3 seconds before you answer.</T>
                </View>
              </Row>
            </Panel>
            <View style={{ marginTop: 10 }}>
              <Btn size="md" onPress={startRun2}>Try that line again</Btn>
            </View>
          </FadeUp>
        )}
        {phase === 'complete' && (
          <FadeUp>
            <Panel style={{ borderRadius: 20, padding: 16 }}>
              <Row gap={14}>
                <Orb bg={C.greenBg}>
                  <Text style={{ fontFamily: F.serif, fontSize: 22, color: C.green }}>{peakHr}</Text>
                </Orb>
                <View style={{ flex: 1 }}>
                  <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>You stayed under your line</T>
                  <T v="main" color={C.primaryDeep} style={{ fontFamily: F.sansMd, fontSize: 13, lineHeight: 19 }}>Peak {peakHr}. The pause worked.</T>
                </View>
              </Row>
            </Panel>
            <View style={{ marginTop: 10 }}>
              <Btn size="md" onPress={() => swap('/scorecard')}>See how it went</Btn>
            </View>
          </FadeUp>
        )}
      </View>
    </Screen>
  );
}
