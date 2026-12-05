import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { FadeUp, useScale } from '@/components/unwind/anim';
import { Icon } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, NavIcon, Seg, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { engine } from '@/api/engine';
import { AFFIRMATIONS } from '@/data';
import { actions, latestHr, useStore as useLive } from '@/state/store';
import { useStore } from '@/state/unwind';

type Mode = 'words' | 'breathe';

const ROUNDS = 6;
const IN_S = 4;
const OUT_S = 6;
const ROUND_S = IN_S + OUT_S;

/** Counts seconds while active. Resets when it is switched off. */
function useSeconds(active: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setT((x) => x + 1), 1000);
    return () => {
      clearInterval(id);
      setT(0);
    };
  }, [active]);
  return t;
}

/** 8 Words and breathing */
export function Affirm() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode: Mode = params.mode === 'breathe' ? 'breathe' : 'words';
  const setMode = (m: Mode) => router.setParams({ mode: m });

  const [i, setI] = useState(0);
  const [said, setSaid] = useState(0);

  // Words: written by the engine from the most recent thing they said; the starter list otherwise.
  const recent = useLive((s) => s.planVoice?.transcript ?? '');
  const lastVent = useStore((s) => s.lastVent);
  const firstNote = useStore((s) => s.firstNote);
  const context = useStore((s) => s.context);
  const source = (recent || lastVent || firstNote).trim();
  const [words, setWords] = useState<string[]>(AFFIRMATIONS);
  const [personal, setPersonal] = useState(false);
  const [loadingWords, setLoadingWords] = useState(false);

  useEffect(() => {
    if (!source && context.length === 0) return;
    let cancelled = false;
    setLoadingWords(true);
    engine
      .affirmations({ transcript: source, context })
      .then(({ affirmations }) => {
        if (cancelled || affirmations.length === 0) return;
        setWords(affirmations);
        setPersonal(true);
        setI(0);
        setSaid(0);
      })
      .catch((e) => console.warn('[Affirm] /affirmations failed, using starter words:', e))
      .finally(() => !cancelled && setLoadingWords(false));
    return () => {
      cancelled = true;
    };
    // Only on open: don't swap the words while they're saying them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Breathing: live heart rate vs when they opened this screen.
  const hrNow = useLive((s) => s.samples.at(-1)?.hr ?? null);
  const [startHr] = useState(() => latestHr());
  useEffect(() => {
    actions.markStart(startHr); // so Did that help can compare, even without an engine plan
  }, [startHr]);

  const total = ROUNDS * ROUND_S;
  const t = useSeconds(mode === 'breathe');
  const finished = t >= total;
  const round = Math.min(ROUNDS, Math.floor(t / ROUND_S) + 1);
  const inRound = t % ROUND_S;
  const inhale = inRound < IN_S;
  const down = hrNow !== null ? startHr - hrNow : 0;
  const heartLine = hrNow === null ? '' : ` Your heart: ${hrNow}${down >= 3 ? `, down ${down}` : ''}.`;
  const scale = useScale(finished || !inhale ? 0.82 : 1.1, (finished ? 1 : inhale ? IN_S : OUT_S) * 1000);

  const sayIt = () => {
    if (said >= 3) {
      setI((x) => (x + 1) % words.length);
      setSaid(0);
    } else {
      setSaid((x) => x + 1);
    }
  };

  return (
    <Screen tone="lilac">
      <TopBar
        left={<NavIcon to="/today" kind="close" />}
        center={<Seg<Mode> white width={220} value={mode} onChange={setMode} items={[['words', 'Words'], ['breathe', 'Breathe']]} />}
        right={<View style={{ width: 30 }} />}
      />

      {mode === 'words' ? (
        <View style={{ flex: 1 }}>
          <T v="label" color={C.primaryDeep} center style={{ marginTop: 40 }}>Say it with me, out loud</T>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, minHeight: 200 }}>
            <FadeUp k={i}>
              <Text accessibilityRole="header" style={{ fontFamily: F.serifRegular, fontSize: 40, lineHeight: 48, textAlign: 'center', color: C.ink }}>
                {words[i % words.length]}
              </Text>
            </FadeUp>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} importantForAccessibility="no-hide-descendants">
            {words.map((_, k) => (
              <View key={k} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: k === i ? C.primary : C.lilac2 }} />
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLiveRegion="polite"
            onPress={sayIt}
            style={{ alignSelf: 'center', marginTop: 28, height: 56, paddingHorizontal: 22, borderRadius: 28, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="mic" size={20} color={C.primaryInk} />
            <Text style={{ fontFamily: F.sansSb, fontSize: 15, color: C.primaryInk }}>{said >= 3 ? 'Next words' : `Said it ${said} of 3 times`}</Text>
          </Pressable>
          <T v="note" center style={{ marginTop: 14 }}>
            {loadingWords ? 'Finding words that fit what you said…' : personal ? 'Written for you from what you told me.' : 'A few to start with.'}
          </T>
        </View>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 360 }}>
          <View style={{ width: 260, height: 260, borderRadius: 130, backgroundColor: C.lilac2, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ width: 190, height: 190, borderRadius: 95, backgroundColor: C.lilac3, alignItems: 'center', justifyContent: 'center', transform: [{ scale }] }}>
              <View style={{ width: 124, height: 124, borderRadius: 62, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.serifRegular, fontSize: 22, lineHeight: 26, color: C.white, textAlign: 'center' }}>
                  {finished ? 'Well done' : inhale ? 'Breathe in' : 'Breathe out'}
                </Text>
              </View>
            </Animated.View>
          </View>
          <T v="body" style={{ marginTop: 24, fontFamily: F.sansSb, fontSize: 16 }}>In for {IN_S}, out for {OUT_S}</T>
          <T v="sub" center style={{ marginTop: 4, fontFamily: F.sansMd, fontSize: 14 }}>
            {finished ? `All ${ROUNDS} rounds done.${heartLine}` : `Round ${round} of ${ROUNDS}.${heartLine}`}
          </T>
        </View>
      )}

      <Spacer min={0} />
      <View style={{ gap: 8, marginTop: 24 }}>
        <Btn to="/cue">I feel a bit better</Btn>
        <TextBtn to="/vent" tone="deep">I need to talk instead</TextBtn>
      </View>
    </Screen>
  );
}
