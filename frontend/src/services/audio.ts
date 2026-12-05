import {
  AudioModule,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  type RecordingOptions as ExpoRecordingOptions,
} from 'expo-audio';
import { Platform } from 'react-native';

import { engine, log } from '@/api/engine';
import type { AudioService, RecordingPurpose } from './types';

/**
 * Record but never upload:
 * - outlet: screaming / singing, the words don't matter
 * - unsent: the screen promises "Nothing leaves this screen unless you choose it"
 */
const NO_TRANSCRIPT: RecordingPurpose[] = ['outlet', 'unsent'];

const OPTIONS: ExpoRecordingOptions = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };

/** Same flattening expo-audio's useAudioRecorder does before constructing a recorder. */
function platformOptions(o: ExpoRecordingOptions) {
  const common = {
    extension: o.extension,
    sampleRate: o.sampleRate,
    numberOfChannels: o.numberOfChannels,
    bitRate: o.bitRate,
    isMeteringEnabled: o.isMeteringEnabled ?? false,
  };
  if (Platform.OS === 'ios') return { ...common, ...o.ios };
  if (Platform.OS === 'android') return { ...common, ...o.android };
  return { ...common, ...o.web };
}

/** The clip was transcribed fine but contained no speech. Not a failure: tell the person. */
export class NothingHeardError extends Error {
  constructor() {
    super('Nothing was heard in the recording');
    this.name = 'NothingHeardError';
  }
}

export const NOTHING_HEARD_MESSAGE = 'I didn’t hear anything that time. Try again, a little closer to the mic.';

/** Metering is dBFS (about -60 quiet .. 0 loud) -> 0..1 for the waveform. */
function toLevel(db: number | undefined): number {
  if (db === undefined || Number.isNaN(db)) return 0;
  return Math.min(1, Math.max(0, (db + 60) / 60));
}

/**
 * Real microphone. Records with expo-audio; on stop, sends the clip to the
 * backend's /voice (Gemini transcription) and returns what was actually said.
 * No live captions: the transcript arrives once, after stop.
 */
export const realAudio: AudioService = {
  async start({ purpose, onLevel, onTranscript }) {
    const { granted, status } = await requestRecordingPermissionsAsync();
    log('start', { purpose, platform: Platform.OS, permission: status });
    if (!granted) throw new Error('Microphone permission denied');
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });

    // Native exposes AudioRecorder; web exposes AudioRecorderWeb (same API). expo-audio's own hook does the same split.
    const Recorder: typeof AudioModule.AudioRecorder =
      Platform.OS === 'web'
        ? (AudioModule as unknown as { AudioRecorderWeb: typeof AudioModule.AudioRecorder }).AudioRecorderWeb
        : AudioModule.AudioRecorder;
    const recorder = new Recorder(platformOptions(OPTIONS));
    await recorder.prepareToRecordAsync();
    recorder.record();
    const startedAt = Date.now();
    log('recording', recorder.getStatus());

    const levelTimer = setInterval(() => {
      onLevel(toLevel(recorder.getStatus().metering));
    }, 100);

    let finished = false;
    const finish = async () => {
      if (finished) return;
      finished = true;
      clearInterval(levelTimer);
      onLevel(0);
      try {
        await recorder.stop();
      } finally {
        await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      }
    };

    return {
      async stop() {
        await finish();
        const uri = recorder.uri;
        recorder.release();
        const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        log('stopped', { purpose, uri, durationSec });
        if (!uri) throw new Error('No recording was saved');
        if (NO_TRANSCRIPT.includes(purpose)) {
          log('not uploading', purpose);
          return { durationSec, transcript: '', audioUrl: uri };
        }

        const { transcript } = await engine.voice(uri);
        log('transcript', JSON.stringify(transcript));
        if (!transcript.trim()) {
          log('nothing heard', { purpose, durationSec });
          throw new NothingHeardError();
        }
        onTranscript(transcript);
        return { durationSec, transcript, audioUrl: uri };
      },
      discard() {
        // Burn / cancel: stop and drop it. Nothing is uploaded.
        log('discarded', purpose);
        void finish().finally(() => recorder.release());
      },
    };
  },
};
