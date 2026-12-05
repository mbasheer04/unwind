import { useEffect, useState } from 'react';

import { engine } from '@/api/engine';
import { View } from 'react-native';

import { Chips, Screen, Spacer, TopBar } from '@/components/unwind/Screen';
import { T } from '@/components/unwind/Text';
import { Btn, Card, Chip, Field, NavIcon, Sheet, TextBtn } from '@/components/unwind/ui';
import { F } from '@/constants/unwind';
import { HELPS } from '@/data';
import { useStore } from '@/state/unwind';

type Editing = { kind: 'context' | 'friend'; index: number | null } | null;

/** 4 What I heard */
export function ContextCard() {
  const firstNote = useStore((s) => s.firstNote);
  const context = useStore((s) => s.context);
  const friends = useStore((s) => s.friends);
  const helps = useStore((s) => s.helps);
  const toggleIn = useStore((s) => s.toggleIn);
  const patch = useStore((s) => s.patch);
  const contextFor = useStore((s) => s.contextFor);
  const [editing, setEditing] = useState<Editing>(null);
  const [text, setText] = useState('');
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState(false);

  // Ask the engine to turn the first recording into chips, once per recording.
  const note = firstNote.trim();
  useEffect(() => {
    if (!note || contextFor === note) return;
    let cancelled = false;
    setReading(true);
    setReadError(false);
    engine
      .context({ transcript: note, help_options: HELPS })
      .then((card) => {
        if (cancelled) return;
        const st = useStore.getState();
        patch({
          context: card.context,
          friends: [...new Set([...st.friends, ...card.friends])],
          helps: [...new Set([...st.helps, ...card.helps])],
          contextFor: note,
        });
      })
      .catch((e) => {
        console.warn('[ContextCard] /context failed:', e);
        if (!cancelled) setReadError(true);
      })
      .finally(() => {
        if (!cancelled) setReading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [note, contextFor, patch]);

  const open = (e: Editing) => {
    setEditing(e);
    if (!e) return;
    const list = e.kind === 'context' ? context : friends;
    setText(e.index === null ? '' : list[e.index]);
  };
  const close = () => setEditing(null);

  const save = () => {
    if (!editing) return;
    const value = text.trim().slice(0, 40);
    if (!value) return;
    const list = (editing.kind === 'context' ? context : friends).slice();
    if (editing.index === null) {
      if (!list.includes(value)) list.push(value);
    } else {
      list[editing.index] = value;
    }
    patch(editing.kind === 'context' ? { context: list } : { friends: list });
    close();
  };

  const remove = () => {
    if (!editing || editing.index === null) return;
    const list = (editing.kind === 'context' ? context : friends).filter((_, i) => i !== editing.index);
    patch(editing.kind === 'context' ? { context: list } : { friends: list });
    close();
  };

  const isNew = editing?.index === null;
  const isFriend = editing?.kind === 'friend';
  const title = isFriend ? (isNew ? 'Add a friend' : 'Edit friend') : isNew ? 'Add something' : 'Edit this';

  return (
    <Screen>
      <TopBar left={<NavIcon to="/first-recording" />} right={<T v="label">3 of 3</T>} />

      <T v="xl" style={{ marginTop: 16 }}>Here’s what I heard</T>
      <T v="sub" style={{ marginTop: 8 }}>Tap anything to change it. Gaps are fine, we’ll fill them in as we go.</T>

      {firstNote.trim() ? (
        <Card style={{ marginTop: 24 }}>
          <T v="label">You said</T>
          <T v="main" style={{ marginTop: 6, fontFamily: F.serifItalic, fontSize: 16, lineHeight: 22 }}>“{firstNote}”</T>
        </Card>
      ) : null}

      <Card style={{ marginTop: firstNote.trim() ? 12 : 24 }}>
        <T v="label">What’s going on</T>
        {reading ? (
          <T v="main" style={{ marginTop: 4, fontSize: 13 }}>Pulling out what I heard…</T>
        ) : readError ? (
          <T v="main" style={{ marginTop: 4, fontSize: 13 }}>I couldn’t pull that together just now. Add a few words yourself.</T>
        ) : context.length === 0 ? (
          <T v="main" style={{ marginTop: 4, fontSize: 13 }}>
            {note ? 'Nothing specific stood out. Add a few words in your own terms.' : 'Add a few words in your own terms.'}
          </T>
        ) : null}
        <View style={{ marginTop: 10 }}>
          <Chips>
            {context.map((c, i) => (
              <Chip key={c + i} label={c} variant="static" onPress={() => open({ kind: 'context', index: i })} />
            ))}
            <Chip label="+ Add" variant="dashed" onPress={() => open({ kind: 'context', index: null })} />
          </Chips>
        </View>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <T v="label">Who’s in your corner?</T>
        {friends.length === 0 ? <T v="main" style={{ marginTop: 4, fontSize: 13 }}>I didn’t catch anyone yet.</T> : null}
        <View style={{ marginTop: 10 }}>
          <Chips>
            {friends.map((f, i) => (
              <Chip key={f + i} label={f} variant="static" onPress={() => open({ kind: 'friend', index: i })} />
            ))}
            <Chip label="+ Add a friend" variant="dashed" onPress={() => open({ kind: 'friend', index: null })} />
          </Chips>
        </View>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <T v="label">What usually helps, even a little?</T>
        <View style={{ marginTop: 10 }}>
          <Chips>
            {HELPS.map((h) => (
              <Chip key={h} label={h} on={helps.includes(h)} onPress={() => toggleIn('helps', h)} />
            ))}
          </Chips>
        </View>
      </Card>

      <T v="note" style={{ marginTop: 14 }}>I never store their name. In here they’re just “them”.</T>

      <Spacer />
      <View style={{ paddingTop: 16 }}>
        <Btn to="/health">Looks right</Btn>
      </View>

      <Sheet open={!!editing} onClose={close} title={title}>
        <T v="md" style={{ fontSize: 22, lineHeight: 26 }}>{title}</T>
        {isFriend ? <T v="note" style={{ marginTop: 6 }}>First name or nickname is plenty.</T> : null}
        <T v="label" style={{ marginTop: 14 }}>{isFriend ? 'Name' : 'In your words'}</T>
        <View style={{ marginTop: 8 }}>
          <Field
            accessibilityLabel={isFriend ? 'Name' : 'In your words'}
            value={text}
            onChangeText={setText}
            maxLength={40}
            autoFocus
            placeholder={isFriend ? 'Priya' : 'Nights are hardest'}
            returnKeyType="done"
            onSubmitEditing={save}
          />
        </View>
        <View style={{ gap: 8, marginTop: 16 }}>
          <Btn size="md" onPress={save} disabled={!text.trim()}>Save</Btn>
          {!isNew ? (
            <Btn size="md" variant="light" onPress={remove}>Remove</Btn>
          ) : null}
          <TextBtn onPress={close}>Cancel</TextBtn>
        </View>
      </Sheet>
    </Screen>
  );
}
