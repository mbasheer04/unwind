import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FadeUp } from '@/components/unwind/anim';
import { MainLayout } from '@/components/unwind/MainLayout';
import { TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Card, Panel } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { PEOPLE, WEEK } from '@/data';
import { go } from '@/lib/nav';
import { useStore } from '@/state/unwind';

/** 17 How you've been feeling */
export function Feelings() {
  const [sel, setSel] = useState(5);
  const kept = useStore((s) => s.feelingsKept);
  const learnings = useStore((s) => s.learnings);
  const d = WEEK[sel];

  return (
    <MainLayout active="feelings">
      <TopBar left={<T v="label">From your voice and your body</T>} right={<T v="label" color={C.primaryDeep}>This week</T>} />
      <T v="lg" style={{ marginTop: 12 }}>How you’ve been feeling</T>

      <Card r20 style={{ marginTop: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T v="labelSm" style={{ fontSize: 12 }}>Taller bar, lighter day</T>
          <T v="labelSm" style={{ fontSize: 12 }}>Tap a day</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-end', height: 96, marginTop: 12 }}>
          {WEEK.map((w, i) => (
            <Pressable
              key={w.day}
              accessibilityRole="button"
              accessibilityLabel={`${w.day}, ${w.mood}`}
              aria-selected={i === sel}
              onPress={() => setSel(i)}
              style={{ flex: 1, height: w.h, borderRadius: 8, backgroundColor: i === sel ? C.primary : C.lilac2 }}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }} importantForAccessibility="no-hide-descendants">
          {WEEK.map((w) => (
            <Text key={w.day} style={{ flex: 1, textAlign: 'center', fontFamily: F.sansSb, fontSize: 11.5, color: C.muted }}>{w.day}</Text>
          ))}
        </View>
        <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line }} accessibilityLiveRegion="polite">
          <Text style={{ fontFamily: F.serif, fontSize: 18, lineHeight: 22, color: C.ink }}>{d.day}: {d.mood}</Text>
          <T v="small" style={{ marginTop: 2, fontSize: 13, lineHeight: 18 }}>{d.note}</T>
        </View>
      </Card>

      <T v="label" style={{ marginTop: 16 }}>How you feel with people</T>
      <Card r20 style={{ marginTop: 8, paddingVertical: 0 }}>
        {PEOPLE.map((p, i) => (
          <View key={p.n} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: i === PEOPLE.length - 1 ? 0 : 1, borderBottomColor: C.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.lilac, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: C.primaryInk }}>{p.i}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <T v="main" style={{ fontSize: 14.5 }}>{p.n}</T>
              <T v="small">{p.d}</T>
            </View>
            <View style={{ paddingVertical: 7, paddingHorizontal: 11, borderRadius: 14, backgroundColor: p.bg }}>
              <Text style={{ fontFamily: F.sansSb, fontSize: 12, color: C.ink }}>{p.mood}</Text>
            </View>
          </View>
        ))}
      </Card>

      {kept > 0 || learnings.length > 0 ? (
        <FadeUp>
          <Panel style={{ marginTop: 12 }}>
            {kept > 0 ? (
              <T v="main" style={{ fontFamily: F.sansMd, lineHeight: 21 }}>{kept} moment{kept === 1 ? '' : 's'} kept as sound only. No words saved.</T>
            ) : null}
            {learnings.length > 0 ? (
              <>
                <T v="labelSm" color={C.primaryDeep} style={{ marginTop: 8 }}>What I’ve learned about you</T>
                <View style={{ marginTop: 6, gap: 2 }}>
                  {learnings.map((l) => (
                    <View key={l} style={{ flexDirection: 'row', gap: 8 }}>
                      <T v="main" style={{ fontFamily: F.sansMd, lineHeight: 21 }}>•</T>
                      <T v="main" style={{ flex: 1, fontFamily: F.sansMd, lineHeight: 21 }}>{l}</T>
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </Panel>
        </FadeUp>
      ) : null}

      <Pressable accessibilityRole="link" onPress={() => go('/patterns')} style={{ marginTop: 12, alignSelf: 'flex-start' }}>
        <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: C.primaryDeep, textDecorationLine: 'underline' }}>See what helps you most</Text>
      </Pressable>
    </MainLayout>
  );
}
