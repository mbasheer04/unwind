import { useEffect, useState } from 'react';
import { services } from './index';
import type { BodySnapshot } from './types';

/** Body snapshot from the health service. null while loading or if the service fails. */
export function useSnapshot(): BodySnapshot | null {
  const [snap, setSnap] = useState<BodySnapshot | null>(null);
  useEffect(() => {
    let live = true;
    services()
      .health.snapshot()
      .then((s) => live && setSnap(s))
      .catch(() => live && setSnap(null));
    return () => {
      live = false;
    };
  }, []);
  return snap;
}
