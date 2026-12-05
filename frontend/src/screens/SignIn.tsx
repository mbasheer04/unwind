import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/unwind/Icon';
import { Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, ErrorText, Field, NavIcon } from '@/components/unwind/ui';
import { C } from '@/constants/unwind';
import { reset } from '@/lib/nav';
import { useStore } from '@/state/unwind';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 1b Sign in (added): the prototype jumped straight to Today. No password, email code only. */
export function SignIn() {
  const patch = useStore((s) => s.patch);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const sendCode = () => {
    if (!EMAIL.test(email.trim())) {
      setError('That email doesn’t look right. Check it and try again.');
      return;
    }
    setError('');
    setStep('code');
  };

  const verify = () => {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6 digits from your email.');
      return;
    }
    setError('');
    patch({ signedIn: true, onboarded: true });
    reset('/today');
  };

  return (
    <Screen>
      <TopBar
        left={
          step === 'email' ? (
            <NavIcon to="/" />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={() => {
                setStep('email');
                setCode('');
                setError('');
              }}
              style={{ width: 40, height: 40, marginLeft: -10, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="back" size={22} color={C.ink} />
            </Pressable>
          )
        }
        right={<T v="label">Welcome back</T>}
      />

      {step === 'email' ? (
        <View style={{ flex: 1 }}>
          <T v="xl" style={{ marginTop: 24 }}>Good to see you again</T>
          <T v="sub" style={{ marginTop: 8 }}>No password. I’ll email you a 6 digit code.</T>
          <T v="label" style={{ marginTop: 24 }}>Email</T>
          <View style={{ marginTop: 8 }}>
            <Field
              accessibilityLabel="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              placeholder="you@example.com"
              returnKeyType="send"
              onSubmitEditing={sendCode}
            />
          </View>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Spacer />
          <Btn onPress={sendCode}>Send me a code</Btn>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <T v="xl" style={{ marginTop: 24 }}>Check your email</T>
          <T v="sub" style={{ marginTop: 8 }}>I sent a code to {email.trim()}.</T>
          <T v="label" style={{ marginTop: 24 }}>6 digit code</T>
          <View style={{ marginTop: 8 }}>
            <Field
              accessibilityLabel="6 digit code"
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              style={{ letterSpacing: 6, fontSize: 22 }}
              returnKeyType="done"
              onSubmitEditing={verify}
            />
          </View>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <T v="note" style={{ marginTop: 12 }}>Demo build: any 6 digits work until the backend is connected.</T>
          <Spacer />
          <Btn onPress={verify}>Sign in</Btn>
        </View>
      )}
    </Screen>
  );
}
