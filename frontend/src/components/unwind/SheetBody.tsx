import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from '@/constants/unwind';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Dimmed backdrop plus the white sheet. Shared by the native and web Sheet. */
export function SheetBody({ onClose, title, children }: Omit<SheetProps, 'open'>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={s.backdrop}>
      <Pressable accessibilityLabel={`Close ${title}`} style={StyleSheet.absoluteFill} onPress={onClose} />
      <View accessibilityViewIsModal style={[s.sheet, { paddingBottom: 24 + insets.bottom }]}>
        <View style={s.grip} />
        <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(35,31,51,0.5)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 20,
  },
  grip: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.lilac2, alignSelf: 'center', marginBottom: 14 },
});
