import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { MainLayout } from '@/components/unwind/MainLayout';
import { TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Card, Panel } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { WHAT_HELPS } from '@/data';
import { go } from '@/lib/nav';

/** 18 Patterns */
export function Patterns() {
  return (
    <MainLayout active="patterns">
      <TopBar
        left={<T v="label">Last 2 weeks</T>}
        right={
          <View style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, backgroundColor: C.greenBg }}>
            <T v="label" color={C.ink}>3 nudges, down from 9</T>
          </View>
        }
      />
      <T v="lg" style={{ marginTop: 12 }}>You sound lighter than on day 1</T>

      <Card r20 style={{ marginTop: 14, paddingVertical: 14 }}>
        <View accessible accessibilityRole="image" accessibilityLabel="Voice lightness over 12 days, rising from day 1 to day 12">
          <Svg width="100%" height={64} viewBox="0 0 318 64" preserveAspectRatio="xMidYMid meet">
            <Polyline
              points="0,52 29,54 58,48 87,50 116,42 145,44 174,36 203,32 232,34 261,24 290,20 316,12"
              fill="none"
              stroke={C.primary}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle cx="314" cy="12" r="5" fill={C.primary} />
          </Svg>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ fontFamily: F.sansSb, fontSize: 11.5, color: C.muted }}>Day 1</Text>
          <Text style={{ fontFamily: F.sansSb, fontSize: 11.5, color: C.muted }}>From your daily check-ins</Text>
          <Text style={{ fontFamily: F.sansSb, fontSize: 11.5, color: C.muted }}>Day 12</Text>
        </View>
      </Card>

      <T v="label" style={{ marginTop: 16 }}>What settles your heart</T>
      <Card r20 style={{ marginTop: 8, gap: 12, paddingVertical: 14 }}>
        {WHAT_HELPS.map((h) => (
          <View key={h.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <T v="main" style={{ width: 110, lineHeight: 18 }}>{h.k}</T>
            <View accessible accessibilityRole="image" accessibilityLabel={`${h.v} times it helped`} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: C.lilac, overflow: 'hidden' }}>
              <View style={{ width: `${h.w}%`, height: '100%', borderRadius: 5, backgroundColor: C.primary }} />
            </View>
            <T v="main" style={{ width: 36, textAlign: 'right' }}>{h.v}</T>
          </View>
        ))}
      </Card>

      <Panel style={{ marginTop: 12 }}>
        <T v="main" style={{ fontFamily: F.sansMd, lineHeight: 21 }}>
          Late nights are hardest: 5 of 7 spikes this week came after 11pm. I’ll check in at 10:30 tonight.
        </T>
      </Panel>
      <Pressable accessibilityRole="link" onPress={() => go('/settings')} style={{ marginTop: 12, alignSelf: 'flex-start' }}>
        <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: C.primaryDeep, textDecorationLine: 'underline' }}>Change when I check in</Text>
      </Pressable>
    </MainLayout>
  );
}
