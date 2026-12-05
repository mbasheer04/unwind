import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

const native = Platform.OS !== 'web';

/** Fades and lifts its children in on mount. Pass a changing `k` to replay it. */
export function FadeUp({ children, k, style }: { children: ReactNode; k?: string | number; style?: StyleProp<ViewStyle> }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 250, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
  }, [k, v]);
  return (
    <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }, style]}>
      {children}
    </Animated.View>
  );
}

/** Fades, shrinks and floats its children away while `active`. Used for "burn it". */
export function Burn({ active, children }: { active: boolean; children: ReactNode }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) return;
    Animated.timing(v, { toValue: 1, duration: 1200, easing: Easing.in(Easing.quad), useNativeDriver: native }).start();
  }, [active, v]);
  return (
    <Animated.View
      style={{
        opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.6, 0] }),
        transform: [
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -20] }) },
        ],
      }}>
      {children}
    </Animated.View>
  );
}

/** Eases a scale towards `to` over `ms`. */
export function useScale(to: number, ms: number) {
  const [v] = useState(() => new Animated.Value(to));
  useEffect(() => {
    Animated.timing(v, { toValue: to, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: native }).start();
  }, [to, ms, v]);
  return v;
}

/** Soft pulsing opacity + scale, for rings around a live mic. */
export function usePulse(active: boolean) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) {
      v.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, v]);
  return v;
}
