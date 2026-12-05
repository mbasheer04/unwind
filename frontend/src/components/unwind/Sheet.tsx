import { Modal } from 'react-native';

import { SheetBody, type SheetProps } from './SheetBody';

/** Bottom sheet on iOS and Android: a transparent Modal. The Android back button closes it. */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <SheetBody onClose={onClose} title={title}>
        {children}
      </SheetBody>
    </Modal>
  );
}
