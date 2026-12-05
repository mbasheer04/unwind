import { useEffect, useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F } from '@/constants/unwind';
import { back, go, type Params } from '@/lib/nav';
import { useToast } from '@/state/unwind';

import { Icon, type IconName } from './Icon';
import { T } from './Text';

/** Back / close: returns to the previous screen, or goes to `to` when there is none (a cold load), so it never dead-ends. */
export function NavIcon({
  to,
  kind = 'back',
  label,
  light,
  onPress,
}: {
  to: string;
  kind?: 'back' | 'close';
  label?: string;
  light?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? (kind === 'back' ? 'Back' : 'Close')}
      hitSlop={6}
      onPress={() => {
        onPress?.();
        back(to);
      }}
      style={s.iconBtn}>
      <Icon name={kind === 'back' ? 'back' : 'close'} size={22} color={light ? C.white : C.ink} />
    </Pressable>
  );
}

type BtnVariant = 'primary' | 'light' | 'outline' | 'white' | 'glass';
type BtnSize = 'lg' | 'md' | 'sm';

const BTN: Record<BtnVariant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: C.primary, fg: C.white },
  light: { bg: C.lilac, fg: C.primaryInk },
  outline: { bg: C.white, fg: C.primaryInk, border: C.lilac2 },
  white: { bg: C.white, fg: C.primaryInk },
  glass: { bg: 'rgba(255,255,255,0.12)', fg: C.white },
};
const BTN_SIZE: Record<BtnSize, { h: number; r: number; fs: number }> = {
  lg: { h: 54, r: 16, fs: 16 },
  md: { h: 50, r: 14, fs: 15 },
  sm: { h: 46, r: 14, fs: 14 },
};

interface BtnProps {
  children: ReactNode;
  to?: string;
  params?: Params;
  onPress?: () => void;
  variant?: BtnVariant;
  size?: BtnSize;
  disabled?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function Btn({ children, to, params, onPress, variant = 'primary', size = 'lg', disabled, label, style }: BtnProps) {
  const v = BTN[variant];
  const z = BTN_SIZE[size];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={() => {
        onPress?.();
        if (to) go(to, params);
      }}
      style={({ pressed }) => [
        s.btn,
        {
          height: z.h,
          borderRadius: z.r,
          backgroundColor: v.bg,
          borderWidth: v.border ? 1.5 : 0,
          borderColor: v.border,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
        },
        style,
      ]}>
      {typeof children === 'string' ? (
        <Text style={{ fontFamily: F.sansSb, fontSize: z.fs, color: v.fg }}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

export function TextBtn({
  children,
  to,
  onPress,
  tone = 'muted',
}: {
  children: ReactNode;
  to?: string;
  onPress?: () => void;
  tone?: 'muted' | 'deep' | 'pale';
}) {
  const color = tone === 'muted' ? C.muted : tone === 'deep' ? C.primaryDeep : C.lilac2;
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        onPress?.();
        if (to) go(to);
      }}
      style={s.textBtn}>
      <Text style={{ fontFamily: F.sansSb, fontSize: 14, color }}>{children}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  on,
  onPress,
  size,
  variant = 'default',
}: {
  label: string;
  on?: boolean;
  onPress?: () => void;
  size?: 'lg' | 'sm';
  variant?: 'default' | 'static' | 'dashed';
}) {
  const dim = size === 'lg' ? { h: 46, r: 23, fs: 15, px: 16 } : size === 'sm' ? { h: 34, r: 17, fs: 13, px: 12 } : { h: 38, r: 20, fs: 14, px: 14 };
  const isStatic = variant === 'static';
  const dashed = variant === 'dashed';
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      aria-selected={!!on}
      disabled={!onPress}
      onPress={onPress}
      style={[
        s.chip,
        {
          minHeight: dim.h,
          borderRadius: dim.r,
          paddingHorizontal: dim.px,
          backgroundColor: isStatic ? C.lilac : dashed ? 'transparent' : on ? C.lilac : C.white,
          borderWidth: isStatic ? 0 : on ? 2 : 1.5,
          borderColor: on ? C.primary : dashed ? C.lilac3 : C.lilac2,
          borderStyle: dashed ? 'dashed' : 'solid',
        },
      ]}>
      <Text style={{ fontFamily: F.sansSb, fontSize: dim.fs, color: isStatic ? C.primaryInk : dashed ? C.primaryDeep : C.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={on}
      onPress={() => onChange(!on)}
      style={[s.switch, { backgroundColor: on ? C.primary : C.lilac2 }]}>
      <View style={[s.knob, { left: on ? 23 : 3 }]} />
    </Pressable>
  );
}

export function Seg<TId extends string>({
  items,
  value,
  onChange,
  white,
  width,
}: {
  items: [TId, string][];
  value: TId;
  onChange: (v: TId) => void;
  white?: boolean;
  width?: number;
}) {
  return (
    <View accessibilityRole="tablist" style={[s.seg, { backgroundColor: white ? C.white : C.lilac, width }]}>
      {items.map(([id, text]) => {
        const sel = value === id;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            aria-selected={sel}
            onPress={() => onChange(id)}
            style={[s.segItem, { height: white ? 36 : 40, backgroundColor: sel ? (white ? C.primary : C.white) : 'transparent' }]}>
            <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: sel ? (white ? C.white : C.ink) : C.muted }}>{text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function IconBox({ name, small }: { name: IconName; small?: boolean }) {
  const size = small ? 36 : 44;
  return (
    <View style={[s.icoBox, { width: size, height: size, borderRadius: small ? 12 : 14 }]}>
      <Icon name={name} size={small ? 18 : 22} color={C.primaryDeep} />
    </View>
  );
}

/** Rounded white card. */
export function Card({ children, style, r20 }: { children: ReactNode; style?: StyleProp<ViewStyle>; r20?: boolean }) {
  return <View style={[s.card, r20 ? { borderRadius: 20 } : null, style]}>{children}</View>;
}

/** Lilac panel. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.panel, style]}>{children}</View>;
}

export function Field(props: TextInputProps & { multiline?: boolean }) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      placeholderTextColor="#8A8499"
      {...props}
      onFocus={(e) => {
        setFocus(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        props.onBlur?.(e);
      }}
      style={[
        s.field,
        { borderColor: focus ? C.primary : C.lilac2 },
        props.multiline ? { minHeight: 120, textAlignVertical: 'top' } : null,
        props.style,
      ]}
    />
  );
}

export { Sheet } from './Sheet';

export function ToastHost() {
  const message = useToast((st) => st.message);
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[s.toastWrap, { bottom: 96 + insets.bottom }]}>
      <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.toast}>
        <T v="body" color={C.white} center style={{ fontFamily: F.sansMd, fontSize: 14, lineHeight: 20 }}>
          {message}
        </T>
      </View>
    </View>
  );
}

/** Bar waveform from a list of heights in px. */
export function Bars({ heights, color = C.lilac3, height = 34 }: { heights: number[]; color?: string; height?: number }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 3, height }}>
      {heights.map((h, i) => (
        <View key={i} style={{ flex: 1, borderRadius: 2, backgroundColor: color, height: h }} />
      ))}
    </View>
  );
}


/** Small square-ish choice button (used in grids). */
export function Option({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={on}
      onPress={onPress}
      style={[s.option, { borderWidth: on ? 2 : 1.5, borderColor: on ? C.primary : C.lilac2, backgroundColor: on ? C.lilac : C.white }]}>
      <Text style={{ fontFamily: F.sansSb, fontSize: 14, color: C.ink, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

/** Inline error under a field. */
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <T v="note" color="#B3412A" style={{ marginTop: 8 }}>
      {children}
    </T>
  );
}

/** Calls fn after a delay, cleaning up on unmount or dep change. */
export function useDelay(fn: () => void, ms: number, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ms]);
}

const s = StyleSheet.create({
  iconBtn: { width: 40, height: 40, marginLeft: -10, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  btn: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  textBtn: { height: 44, width: '100%', alignItems: 'center', justifyContent: 'center' },
  chip: { alignItems: 'center', justifyContent: 'center' },
  switch: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center' },
  knob: {
    position: 'absolute',
    top: 3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.white,
    boxShadow: '0 1px 3px rgba(35,31,51,0.25)',
  },
  seg: { flexDirection: 'row', borderRadius: 14, padding: 3 },
  segItem: { flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  option: { height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  icoBox: { backgroundColor: C.lilac, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 16 },
  panel: { backgroundColor: C.lilac, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16 },
  field: {
    width: '100%',
    borderWidth: 1.5,
    borderRadius: 14,
    backgroundColor: C.white,
    paddingVertical: 13,
    paddingHorizontal: 14,
    fontFamily: F.sansMd,
    fontSize: 16,
    lineHeight: 22,
    color: C.ink,
    outlineWidth: 0,
    outlineStyle: 'solid',
  },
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
  toastWrap: { position: 'absolute', left: 20, right: 20, alignItems: 'center', zIndex: 30 },
  toast: { backgroundColor: C.ink, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, maxWidth: 420 },
});
