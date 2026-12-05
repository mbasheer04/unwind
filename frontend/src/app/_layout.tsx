import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors.bg },
          contentStyle: { backgroundColor: Colors.bg },
        }}>
        <Stack.Screen name="index" options={{ title: 'Unwind' }} />
        <Stack.Screen name="plan" options={{ title: '', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
