import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PortalHost } from '@/components/unwind/portal';
import { ToastHost } from '@/components/unwind/ui';
import { Colors } from '@/constants/theme';
import { C } from '@/constants/unwind';
import { useStore } from '@/state/unwind';

SplashScreen.preventAutoHideAsync();

/** On wide web windows, show the app in a phone-sized frame. Native and narrow web fill the screen. */
function Frame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const [host, setHost] = useState<unknown>(null);
  const framed = Platform.OS === 'web' && width >= 500;
  if (!framed) return <View style={{ flex: 1, backgroundColor: C.bg }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: '#D9D3EE', alignItems: 'center', justifyContent: 'center' }}>
      <View
        ref={setHost}
        style={{
          width: 390,
          height: Math.min(844, height - 24),
          borderRadius: 36,
          overflow: 'hidden',
          backgroundColor: C.bg,
          boxShadow: '0 30px 80px rgba(46,39,71,0.28)',
        }}>
        <PortalHost.Provider value={host}>{children}</PortalHost.Provider>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
  });
  const hydrated = useSyncExternalStore(
    (cb) => useStore.persist.onFinishHydration(cb),
    () => useStore.persist.hasHydrated(),
    () => false,
  );

  const ready = (fontsLoaded || !!fontError) && hydrated;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <Frame>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: C.bg },
            animation: 'slide_from_right',
          }}>
          {/* The four tab screens swap in place, so no slide. */}
          <Stack.Screen name="today" options={{ animation: 'fade' }} />
          <Stack.Screen name="feelings" options={{ animation: 'fade' }} />
          <Stack.Screen name="heartbreak" options={{ animation: 'fade' }} />
          <Stack.Screen name="patterns" options={{ animation: 'fade' }} />
          {/* Engine demo from the original scaffold: reach it from Settings. */}
          <Stack.Screen
            name="engine"
            options={{
              headerShown: true,
              title: 'Engine demo',
              headerShadowVisible: false,
              headerStyle: { backgroundColor: Colors.bg },
            }}
          />
          <Stack.Screen name="plan" options={{ headerShown: true, title: '', presentation: 'modal' }} />
        </Stack>
        <ToastHost />
      </Frame>
    </SafeAreaProvider>
  );
}
