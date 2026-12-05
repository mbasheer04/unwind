import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F } from '@/constants/unwind';
import { go, swap } from '@/lib/nav';

import { Icon, Wave, type IconName } from './Icon';
import { Screen } from './Screen';

export type TabId = 'today' | 'feelings' | 'rehearse' | 'patterns';

const TABS: { id: TabId; label: string; to: string; icon: IconName }[] = [
  { id: 'today', label: 'Today', to: '/today', icon: 'sun' },
  { id: 'feelings', label: 'Feelings', to: '/feelings', icon: 'line' },
  { id: 'rehearse', label: 'Rehearse', to: '/heartbreak', icon: 'chat' },
  { id: 'patterns', label: 'Patterns', to: '/patterns', icon: 'bars' },
];

export function TabBar({ active }: { active: TabId }) {
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[s.tabbar, { height: 72 + insets.bottom, paddingBottom: insets.bottom }]}>
      {TABS.map((t) => {
        const on = t.id === active;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="tab"
            aria-selected={on}
            onPress={() => !on && swap(t.to)}
            style={s.tab}>
            <View style={[s.pill, on && { backgroundColor: C.lilac }]}>
              <Icon name={t.icon} size={20} color={on ? C.primaryDeep : C.muted} />
            </View>
            <Text style={{ fontFamily: F.sansSb, fontSize: 12, color: on ? C.primaryDeep : C.muted }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MicFab() {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[s.fabWrap, { bottom: 84 + insets.bottom }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Quick vent" onPress={() => go('/vent')} style={s.fab}>
        <Wave size={34} />
      </Pressable>
    </View>
  );
}

/** Screen with the shared tab bar and the floating mic. Children scroll above the bar. */
export function MainLayout({ active, children }: { active: TabId; children: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        <Screen tight bottomExtra={96}>
          {children}
        </Screen>
      </View>
      <TabBar active={active} />
      <MicFab />
    </View>
  );
}

const s = StyleSheet.create({
  tabbar: { flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5 },
  pill: { width: 44, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  fabWrap: { position: 'absolute', right: 12, width: 80, height: 80, alignItems: 'center', justifyContent: 'center', zIndex: 5 },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 0 7px #DCD4F7, 0 8px 24px rgba(70,56,151,0.28)',
  },
});
