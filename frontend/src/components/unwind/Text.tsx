import type { ReactNode } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { C, F } from '@/constants/unwind';

const V = StyleSheet.create({
  xl: { fontFamily: F.serif, fontSize: 30, lineHeight: 35, color: C.ink },
  lg: { fontFamily: F.serif, fontSize: 28, lineHeight: 32, color: C.ink },
  md: { fontFamily: F.serif, fontSize: 26, lineHeight: 31, color: C.ink },
  body: { fontFamily: F.sans, fontSize: 15, lineHeight: 22, color: C.ink },
  sub: { fontFamily: F.sans, fontSize: 15, lineHeight: 22.5, color: C.muted },
  label: { fontFamily: F.sansSb, fontSize: 13, lineHeight: 17, color: C.muted },
  labelSm: { fontFamily: F.sansSb, fontSize: 12.5, lineHeight: 16, color: C.muted },
  note: { fontFamily: F.sansMd, fontSize: 12.5, lineHeight: 19, color: C.muted },
  main: { fontFamily: F.sansSb, fontSize: 14, lineHeight: 19, color: C.ink },
  small: { fontFamily: F.sansMd, fontSize: 12.5, lineHeight: 17.5, color: C.muted },
});

export type TextVariant = keyof typeof V;

interface Props {
  v?: TextVariant;
  color?: string;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
  numberOfLines?: number;
}

/** App text. Variants match the prototype's type scale (serif headings, DM Sans body). */
export function T({ v = 'body', color, center, style, children, numberOfLines }: Props) {
  const heading = v === 'xl' || v === 'lg' || v === 'md';
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      numberOfLines={numberOfLines}
      style={[V[v], color ? { color } : null, center ? { textAlign: 'center' } : null, style]}>
      {children}
    </Text>
  );
}

/** Run of text with an inline style, e.g. serif bold bits inside a sentence. */
export const textStyles = V;
