import { useState } from 'react';

import { Bars } from './ui';

/** Rolling waveform: pushes each new 0..1 level while active, flat when idle. */
export function LiveBars({ level, active, count = 30, height = 34, color }: { level: number; active: boolean; count?: number; height?: number; color?: string }) {
  const [hist, setHist] = useState<number[]>(() => Array(count).fill(0.08));
  const [prev, setPrev] = useState({ level, active });
  // Adjust state while rendering (no effect): React re-renders straight away with the new history.
  if (prev.level !== level || prev.active !== active) {
    setPrev({ level, active });
    setHist((h) => (active ? [...h.slice(1), Math.max(0.08, level)] : Array(count).fill(0.08)));
  }
  return <Bars color={color} height={height} heights={hist.map((v) => Math.max(3, Math.round(v * height)))} />;
}
