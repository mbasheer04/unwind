import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { File } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import type { Plan } from '@/api/types';
import { planFromVoice } from '@/lib/plan';

import { Burn, FadeUp } from '@/components/unwind/anim';
import { Icon, Wave, type IconName } from '@/components/unwind/Icon';
import { LiveBars } from '@/components/unwind/LiveBars';
import { Chips, Grid, Row, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Bars, Btn, Card, Chip, ErrorText, Field, IconBox, NavIcon, Panel, Seg, Sheet, TextBtn } from '@/components/unwind/ui';
import { C, F } from '@/constants/unwind';
import { go, swap } from '@/lib/nav';
import { fmtClock, useRecorder } from '@/services/useRecorder';
import { useStore, useToast } from '@/state/unwind';

type Tab = 'talk' | 'let';

const BAR_COUNT = 30;

/** Squash the mic levels captured while recording (0..1, ~4/s) into BAR_COUNT bar heights. */
function toBars(levels: number[]): number[] {
  if (levels.length === 0) return Array(BAR_COUNT).fill(4);
  return Array.from({ length: BAR_COUNT }, (_, i) => {
    const from = Math.floor((i * levels.length) / BAR_COUNT);
    const to = Math.max(from + 1, Math.floor(((i + 1) * levels.length) / BAR_COUNT));
    const slice = levels.slice(from, to);
    const peak = slice.length ? Math.max(...slice) : 0;
    return Math.round(4 + peak * 30);
  });
}

/** Delete the local recording (burn / record again). Web blob URLs just get dropped. */
function deleteRecording(uri: string | null) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch (e) {
    console.warn('[Unsent] could not delete recording:', e);
  }
}

const OUTLETS: { id: string; t: string; d: string; icon: IconName }[] = [
  { id: 'scream', t: 'Scream jar', d: 'Shout into it. Watch it fill, then empty.', icon: 'jar' },
  { id: 'sing', t: 'Sing it out', d: 'Your words become a song to belt along to', icon: 'music' },
  { id: 'hum', t: 'Hum or breathe', d: 'Your breath slows the sound down', icon: 'pulse' },
];

/** 9 Let it out */
export function Unsent() {
  const friends = useStore((s) => s.friends);
  const patch = useStore((s) => s.patch);
  const toast = useToast((s) => s.show);
  const rec = useRecorder('unsent');

  const [tab, setTab] = useState<Tab>('talk');
  const [phase, setPhase] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [duration, setDuration] = useState(0);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [bars, setBars] = useState<number[]>(() => toBars([]));
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState<Plan | null>(null);
  const [thinking, setThinking] = useState(false);
  const [burning, setBurning] = useState(false);
  const [pingOpen, setPingOpen] = useState(false);
  const [who, setWho] = useState('');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const levels = useRef<number[]>([]);

  // Real playback of the recording.
  const player = useAudioPlayer(audioUri);
  const status = useAudioPlayerStatus(player);
  const playing = status.playing;

  useEffect(() => () => timers.current.forEach((id) => clearTimeout(id)), []);

  // Capture the live mic level while recording, for the saved waveform.
  useEffect(() => {
    if (rec.recording) levels.current.push(rec.level);
  }, [rec.recording, rec.level]);

  const togglePlay = () => {
    if (playing) {
      player.pause();
      return;
    }
    if (status.duration > 0 && status.currentTime >= status.duration - 0.1) void player.seekTo(0);
    player.play();
  };

  const startRec = async () => {
    levels.current = [];
    await rec.start();
    setPhase('recording');
  };
  const stopRec = async () => {
    const r = await rec.stop();
    if (!r) {
      setPhase('idle'); // nothing heard / failed: the message shows on the idle card
      return;
    }
    setDuration(Math.max(1, r.durationSec));
    setAudioUri(r.audioUrl ?? null);
    setBars(toBars(levels.current));
    setHeard(r.transcript);
    setReply(null);
    patch({ lastVent: r.transcript });
    setPhase('recorded');
    setThinking(true);
    try {
      setReply(await planFromVoice(r.transcript));
    } catch (e) {
      // Engine unreachable: show their words back, never an invented reflection.
      console.warn('[Unsent] /plan failed:', e);
    } finally {
      setThinking(false);
    }
  };
  const again = () => {
    rec.discard();
    player.pause();
    deleteRecording(audioUri);
    setAudioUri(null);
    setHeard('');
    setReply(null);
    setPhase('idle');
  };

  const burn = () => {
    if (burning) return;
    setBurning(true);
    rec.discard();
    player.pause();
    deleteRecording(audioUri);
    patch({ lastVent: '' });
    timers.current.push(
      setTimeout(() => {
        toast('Gone for good. Nothing was saved.');
        swap('/cue');
      }, 1300),
    );
  };

  const sendPing = () => {
    const name = who.trim();
    if (!name) return;
    setPingOpen(false);
    toast(`Sent a gentle ping to ${name}`);
    swap('/cue');
  };

  // The recorder failed to start (e.g. mic denied): go back to idle so the error shows.
  const showError = phase === 'recording' && !rec.recording && !rec.starting && !!rec.error;
  const current = showError ? 'idle' : phase;

  return (
    <Screen>
      <TopBar
        left={<NavIcon to="/today" />}
        center={<Text style={{ fontFamily: F.serif, fontSize: 16, color: C.ink }}>Let it out</Text>}
        right={<View style={{ width: 30 }} />}
      />

      <View style={{ marginTop: 14 }}>
        <Seg<Tab> value={tab} onChange={setTab} items={[['talk', 'Talk it out'], ['let', 'Let it out']]} />
      </View>

      {tab === 'talk' ? (
        <View>
          <T v="md" style={{ marginTop: 20 }}>Say it to them. It never sends.</T>

          {current === 'idle' && (
            <Card style={{ marginTop: 14, alignItems: 'center', paddingVertical: 22 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Start recording"
                disabled={rec.starting}
                onPress={startRec}
                style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Wave size={48} />
              </Pressable>
              <T v="body" style={{ marginTop: 12, fontFamily: F.sansSb }}>Tap and say it to them</T>
              <T v="note" style={{ marginTop: 4 }}>It never goes to them. I listen so I can reflect it back.</T>
              {rec.error ? <ErrorText>{rec.error}</ErrorText> : null}
            </Card>
          )}

          {current === 'recording' && (
            <Card style={{ marginTop: 14, paddingVertical: 14 }}>
              <Row>
                <T v="label" style={{ minWidth: 34 }}>{fmtClock(rec.seconds)}</T>
                <LiveBars level={rec.level} active />
                <Btn size="sm" onPress={stopRec} label="Stop recording" style={{ width: 'auto', paddingHorizontal: 16 }}>Stop</Btn>
              </Row>
              <T v="note" style={{ marginTop: 8 }}>Recording, unsent</T>
            </Card>
          )}

          {current === 'recorded' && (
            <Burn active={burning}>
              <FadeUp>
                <Card style={{ marginTop: 14, paddingVertical: 14 }}>
                  <Row>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={playing ? 'Pause' : 'Play your voice note'}
                      onPress={togglePlay}
                      disabled={!audioUri}
                      style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={playing ? 'pause' : 'play'} size={16} color={C.ink} />
                    </Pressable>
                    <T v="label" style={{ minWidth: 34 }}>{fmtClock(playing ? Math.floor(status.currentTime) : Math.round(status.duration || duration))}</T>
                    <Bars heights={bars} color={playing ? C.primary : C.lilac3} />
                  </Row>
                  <T v="note" style={{ marginTop: 8 }}>Voice note to them, unsent</T>
                </Card>
                <Panel style={{ marginTop: 14, borderRadius: 18 }}>
                  <T v="label" color={C.primaryDeep}>What I heard</T>
                  <Text style={{ marginTop: 6, fontFamily: F.serifItalic, fontSize: 15, lineHeight: 22, color: C.primaryInk }} numberOfLines={4}>
                    “{heard}”
                  </Text>
                  {thinking ? (
                    <T v="note" style={{ marginTop: 10 }}>Thinking about what you said…</T>
                  ) : reply ? (
                    <Text style={{ marginTop: 10, fontFamily: F.serifRegular, fontSize: 18, lineHeight: 25, color: C.ink }}>{reply.message}</Text>
                  ) : null}
                </Panel>
                <T v="label" style={{ marginTop: 18 }}>What do you want to do with it?</T>
                <View style={{ gap: 8, marginTop: 10 }}>
                  <Btn size="md" onPress={burn} disabled={burning}>Burn it, gone for good</Btn>
                  <Grid cols={2}>
                    <Btn variant="outline" size="sm" to="/outlet/song">Turn into a song</Btn>
                    <Btn
                      variant="outline"
                      size="sm"
                      onPress={() => {
                        setWho(friends[0] ?? '');
                        setPingOpen(true);
                      }}>
                      Ping a friend
                    </Btn>
                  </Grid>
                  <TextBtn onPress={again}>Record it again</TextBtn>
                </View>
              </FadeUp>
            </Burn>
          )}
        </View>
      ) : (
        <View>
          <T v="md" style={{ marginTop: 20 }}>No words needed.</T>
          <View style={{ gap: 10, marginTop: 14 }}>
            {OUTLETS.map((o) => (
              <Pressable key={o.id} accessibilityRole="button" onPress={() => go(`/outlet/${o.id}`)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <IconBox name={o.icon} />
                  <View style={{ flex: 1 }}>
                    <T v="body" style={{ fontFamily: F.sansSb, fontSize: 16, lineHeight: 21 }}>{o.t}</T>
                    <T v="small" style={{ fontSize: 13 }}>{o.d}</T>
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Spacer />
      <T v="note" style={{ paddingTop: 16 }}>Never sent to them, or anyone you know, unless you choose it.</T>

      <Sheet open={pingOpen} onClose={() => setPingOpen(false)} title="Ping a friend">
        <T v="md" style={{ fontSize: 22, lineHeight: 26 }}>Ping a friend</T>
        <T v="note" style={{ marginTop: 6 }}>I’ll send a short heads-up. Never the recording, never your words.</T>
        {friends.length > 0 ? (
          <View style={{ marginTop: 14 }}>
            <Chips>
              {friends.map((f) => (
                <Chip key={f} label={f} on={who === f} onPress={() => setWho(f)} />
              ))}
            </Chips>
          </View>
        ) : null}
        <T v="label" style={{ marginTop: 14 }}>{friends.length ? 'Or someone else' : 'Who?'}</T>
        <View style={{ marginTop: 8 }}>
          <Field accessibilityLabel="Who to ping" value={who} onChangeText={setWho} maxLength={40} placeholder="Priya" returnKeyType="send" onSubmitEditing={sendPing} />
        </View>
        <Panel style={{ marginTop: 14, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 }}>
          <T v="main" style={{ fontFamily: F.sansMd, lineHeight: 21 }}>“Hey, it’s a rough moment. Could you check in on me when you can?”</T>
        </Panel>
        <View style={{ gap: 8, marginTop: 16 }}>
          <Btn size="md" onPress={sendPing} disabled={!who.trim()}>Send ping</Btn>
          <TextBtn onPress={() => setPingOpen(false)}>Cancel</TextBtn>
        </View>
      </Sheet>
    </Screen>
  );
}
