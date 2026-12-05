import { StatusBar } from 'expo-status-bar';
import { Children, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from '@/constants/unwind';

export type Tone = 'bg' | 'lilac' | 'night';
const BG: Record<Tone, string> = { bg: C.bg, lilac: C.lilac, night: C.night };

/** Screen scaffold: safe-area padding, scrolls if the content is tall, keyboard aware. */
export function Screen({
  tone = 'bg',
  tight,
  children,
  bottomExtra = 0,
  contentStyle,
}: {
  tone?: Tone;
  tight?: boolean;
  children: ReactNode;
  /** Extra bottom padding, e.g. to clear a tab bar. */
  bottomExtra?: number;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const px = tight ? 20 : 24;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[s.fill, { backgroundColor: BG[tone] }]}>
      <StatusBar style={tone === 'night' ? 'light' : 'dark'} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          {
            flexGrow: 1,
            paddingTop: insets.top + (tight ? 12 : 16),
            paddingHorizontal: px,
            paddingBottom: insets.bottom + (tight ? 20 : 24) + bottomExtra,
          },
          contentStyle,
        ]}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Pushes following content to the bottom of the screen. */
export function Spacer({ min = 16 }: { min?: number }) {
  return <View style={{ flex: 1, minHeight: min }} />;
}

/** Vertical gap. */
export function Gap({ h }: { h: number }) {
  return <View style={{ height: h }} />;
}

export function TopBar({ left, right, center }: { left?: ReactNode; right?: ReactNode; center?: ReactNode }) {
  return (
    <View style={s.topbar}>
      <View style={s.side}>{left}</View>
      {center}
      <View style={[s.side, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

export function Row({ children, gap = 10, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Chips({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}

/** Equal-width grid. cols 2 or 3; every child gets one cell. */
export function Grid({ cols, children, gap = 8 }: { cols: 2 | 3; children: ReactNode; gap?: number }) {
  const w = cols === 2 ? '48.8%' : '32%';
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: gap }}>
      {Children.toArray(children).map((c, i) => (
        <View key={i} style={{ width: w }}>
          {c}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  side: { minWidth: 30, justifyContent: 'center' },
});
