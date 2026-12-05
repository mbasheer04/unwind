import {
  requestRecordingPermissionsAsync,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { engine } from '@/api/engine';
import type { Voice } from '@/api/types';
import { Colors, Spacing } from '@/constants/theme';
import { NOTHING_HEARD_MESSAGE } from '@/services/audio';

const MAX_SECONDS = 60;

type Phase = 'idle' | 'recording' | 'processing';

/** Tap to start talking, tap again to stop. Calls onVoice with transcript + tone tags. */
export function VoiceButton({
  onVoice,
  disabled,
}: {
  onVoice: (v: Voice) => void;
  disabled?: boolean;
}) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [phase, setPhase] = useState<Phase>('idle');
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  async function start() {
    setError(null);
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) {
      setError('Microphone access is needed to talk it out.');
      return;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setSeconds(0);
    setPhase('recording');
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  // Auto-stop long rambles so uploads stay small.
  useEffect(() => {
    if (phase === 'recording' && seconds >= MAX_SECONDS) void stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, seconds]);

  async function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPhase('processing');
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      if (!recorder.uri) throw new Error('No recording was saved.');
      const v = await engine.voice(recorder.uri);
      if (!v.transcript.trim()) setError(NOTHING_HEARD_MESSAGE);
      else onVoice(v);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPhase('idle');
    }
  }

  const label =
    phase === 'recording'
      ? `Listening… ${seconds}s · tap to stop`
      : phase === 'processing'
        ? 'Hearing you out…'
        : 'Talk to me';

  return (
    <>
      <Pressable
        style={[
          styles.button,
          phase === 'recording' && styles.recording,
          (disabled || phase === 'processing') && { opacity: 0.6 },
        ]}
        disabled={disabled || phase === 'processing'}
        onPress={phase === 'recording' ? stop : start}>
        <Text style={[styles.text, phase === 'recording' && styles.recordingText]}>{label}</Text>
      </Pressable>
      {error && <Text style={styles.error}>{error}</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1.5,
    borderColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  recording: { backgroundColor: '#FCEBEB', borderColor: '#D64545' },
  text: { color: Colors.accent, fontSize: 17, fontWeight: '600' },
  recordingText: { color: '#D64545' },
  error: { color: '#D64545', textAlign: 'center' },
});
