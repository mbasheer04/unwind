import { useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { engine } from '@/api/engine';
import type { ActivityScore } from '@/api/types';
import { FadeUp } from '@/components/unwind/anim';
import { Grid, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, IconBox, NavIcon, Option, Panel, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { reset } from '@/lib/nav';
import { ACTIVITY_NAME } from '@/lib/plan';
import { actions, USER_ID, useStore as useLive } from '@/state/store';
import { useStore, type CueAnswer } from '@/state/unwind';

const OPTIONS: Exclude<CueAnswer, ''>[] = ['Yes', 'A bit', 'Not really'];

const REPLY: Record<Exclude<CueAnswer, ''>, string> = {
  Yes: 'Good. I’ll keep that in mind for next time.',
  'A bit': 'A bit is still something. I’ll note what you tried and keep offering what works best for you.',
  'Not really': 'Thanks for telling me straight. That helps me pick better next time. If it still feels like too much, a person can help.',
};

const HELPED: Record<Exclude<CueAnswer, ''>, boolean | null> = { Yes: true, 'A bit': null, 'Not really': false };

/** "Breathing has brought your heart down 6 beats on average, over 3 tries." from real /history scores. */
function historyLine(scores: ActivityScore[]): string | null {
  const best = scores.filter((s) => s.avg_hr_drop > 0).sort((a, b) => b.avg_hr_drop - a.avg_hr_drop)[0];
  if (!best) return null;
  const tries = best.tries === 1 ? 'the one time you tried it' : `over ${best.tries} tries`;
  return `${ACTIVITY_NAME[best.activity]} has brought your heart down ${best.avg_hr_drop} beats on average, ${tries}.`;
}

/** 10 Did that help */
export function CueCheck() {
  const cue = useStore((s) => s.cue);
  const patch = useStore((s) => s.patch);
  const plan = useLive((s) => s.plan);
  const before = useLive((s) => s.planBeforeHr);
  const startedAt = useLive((s) => s.planStartedAt);
  const now = useLive((s) => s.samples.at(-1)?.hr ?? null);
  const [learned, setLearned] = useState<string | null>(null);
  const sent = useRef<string | null>(null);

  const delta = before !== null && now !== null ? Math.round(before - now) : null;
  const minutes = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 60000)) : null;
  const headline =
    delta === null ? 'How are you feeling now?'
    : delta >= 3 ? `Your heart settled by ${delta} beats`
    : delta <= -3 ? `Your heart is up ${-delta} beats`
    : 'Your heart is about where it was';

  const answer = async (o: Exclude<CueAnswer, ''>) => {
    patch({ cue: o });
    // Record the real outcome once per plan, then read back what has worked.
    if (!plan || before === null || now === null || sent.current === plan.id) return;
    sent.current = plan.id;
    try {
      await engine.outcome({
        user_id: USER_ID,
        plan_id: plan.id,
        activity: plan.activity,
        before: { hr: before },
        after: { hr: now },
        helped: HELPED[o],
      });
      const history = await engine.history(USER_ID);
      setLearned(historyLine(history.scores));
    } catch (e) {
      console.warn('[CueCheck] could not save outcome:', e);
      sent.current = null;
    }
  };

  const finish = () => {
    actions.clearPlan();
    patch({ cue: '' }); // fresh question next time
    reset('/today');
  };

  return (
    <Screen>
      <TopBar left={<NavIcon to="/today" kind="close" />} right={minutes ? <T v="label">{minutes} min later</T> : null} />

      <T v="xl" style={{ marginTop: 20 }}>{headline}</T>

      {before !== null && now !== null ? (
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
          <Card style={{ flex: 1 }}>
            <T v="labelSm">Before</T>
            <Text style={{ marginTop: 8, fontFamily: F.serifRegular, fontSize: 40, lineHeight: 40, color: C.ink }}>{before}</Text>
            <T v="small" style={{ marginTop: 6, fontSize: 13 }}>When you started</T>
          </Card>
          <Panel style={{ flex: 1, borderRadius: 18, padding: 16 }}>
            <T v="labelSm" color={C.primaryDeep}>Now</T>
            <Text style={{ marginTop: 8, fontFamily: F.serifRegular, fontSize: 40, lineHeight: 40, color: C.primaryInk }}>{now}</Text>
            <T v="small" color={C.primaryDeep} style={{ marginTop: 6, fontSize: 13 }}>Right now</T>
          </Panel>
        </View>
      ) : null}

      <T v="md" style={{ marginTop: 24, fontSize: 20, lineHeight: 25 }}>Did that help?</T>
      <View style={{ marginTop: 12 }}>
        <Grid cols={3}>
          {OPTIONS.map((o) => (
            <Option key={o} label={o} on={cue === o} onPress={() => void answer(o)} />
          ))}
        </Grid>
      </View>

      {cue ? (
        <FadeUp k={cue + (learned ?? '')}>
          <Card style={{ marginTop: 20, flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14 }}>
            <IconBox name="bars" small />
            <T v="main" style={{ flex: 1, fontFamily: F.sansMd, lineHeight: 21 }}>
              {cue === 'Yes' && learned ? `${learned} I’ll offer what works best first.` : REPLY[cue]}
            </T>
          </Card>
        </FadeUp>
      ) : null}

      <Spacer />
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Btn onPress={finish}>Start my wind-down</Btn>
        {cue === 'Not really' ? <TextBtn to="/crisis" tone="deep">Talk to a person</TextBtn> : <TextBtn to="/patterns" tone="deep">See what’s working</TextBtn>}
      </View>
    </Screen>
  );
}
