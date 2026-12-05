import { useContext, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { StyleSheet, View } from 'react-native';

import { PortalHost } from './portal';
import { SheetBody, type SheetProps } from './SheetBody';

/**
 * Bottom sheet on web. Rendered into the phone frame (or the page body when unframed)
 * so it never spills outside the frame. Esc and the backdrop close it.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const host = useContext(PortalHost);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const target = (host as Element | null) ?? document.body;
  return createPortal(
    <View style={[StyleSheet.absoluteFill, { zIndex: 50 }]}>
      <SheetBody onClose={onClose} title={title}>
        {children}
      </SheetBody>
    </View>,
    target,
  );
}
