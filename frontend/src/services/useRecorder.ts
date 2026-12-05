import { useCallback, useEffect, useRef, useState } from 'react';
import { NOTHING_HEARD_MESSAGE } from './audio';
import { services } from './index';
import type { RecordingPurpose, RecordingResult, RecordingSession } from './types';

export interface RecorderState {
  recording: boolean;
  starting: boolean;
  /** Stopped; waiting for the transcript to come back from the backend. */
  transcribing: boolean;
  seconds: number;
  level: number;
  transcript: string;
  error: string | null;
  start: () => Promise<void>;
  stop: () => Promise<RecordingResult | null>;
  discard: () => void;
}

export const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** One recording at a time per screen. Cleans up on unmount. */
export function useRecorder(purpose: RecordingPurpose): RecorderState {
  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const session = useRef<RecordingSession | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAt = useRef(0);
  const alive = useRef(true);
  const busy = useRef(false);

  const clearTimer = () => {
    if (timer.current !== null) {
      clearInterval(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimer();
      session.current?.discard();
      session.current = null;
    };
  }, []);

  const start = useCallback(async () => {
    if (busy.current || session.current) return;
    busy.current = true;
    setStarting(true);
    setError(null);
    setSeconds(0);
    setTranscript('');
    try {
      const s = await services().audio.start({
        purpose,
        onLevel: (l) => alive.current && setLevel(l),
        onTranscript: (t) => alive.current && setTranscript(t),
      });
      if (!alive.current) {
        s.discard();
        return;
      }
      session.current = s;
      startedAt.current = Date.now();
      setRecording(true);
      clearTimer();
      timer.current = setInterval(() => {
        setSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
      }, 250);
    } catch (e) {
      console.warn('[useRecorder] could not start recording:', e);
      if (alive.current) setError('I couldn’t reach your microphone. Check permissions and try again.');
    } finally {
      busy.current = false;
      if (alive.current) setStarting(false);
    }
  }, [purpose]);

  const stop = useCallback(async () => {
    const s = session.current;
    if (!s) return null;
    session.current = null;
    clearTimer();
    setRecording(false);
    setLevel(0);
    setTranscribing(true);
    try {
      return await s.stop();
    } catch (e) {
      const nothingHeard = e instanceof Error && e.name === 'NothingHeardError';
      if (nothingHeard) console.log('[useRecorder] nothing heard');
      else console.warn('[useRecorder] transcription failed:', e);
      if (alive.current) {
        setError(nothingHeard ? NOTHING_HEARD_MESSAGE : 'Something went wrong turning that into words. Try again?');
      }
      return null;
    } finally {
      if (alive.current) setTranscribing(false);
    }
  }, []);

  const discard = useCallback(() => {
    session.current?.discard();
    session.current = null;
    clearTimer();
    setRecording(false);
    setLevel(0);
    setTranscript('');
    setSeconds(0);
  }, []);

  return { recording, starting, transcribing, seconds, level, transcript, error, start, stop, discard };
}
