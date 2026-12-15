import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { pushLayer } from '../platform/layers';
import { Button } from './Button';
import s from './Sheet.module.css';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

/**
 * Bottom sheet built on the native <dialog>: focus trapping, Esc and the
 * Android back gesture come from the browser for free.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Lets the Capacitor back button close the sheet (see platform/layers).
  useEffect(() => (open ? pushLayer(onClose) : undefined), [open, onClose]);

  /** A click whose target is the <dialog> itself landed on the backdrop. */
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <dialog ref={ref} className={s.sheet} onClose={onClose} onClick={closeOnBackdrop} aria-label={title}>
      <div className={s.panel}>
        <span className={s.handle} aria-hidden />
        {title && <h2 className={s.title}>{title}</h2>}
        {children}
      </div>
    </dialog>
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before something that cannot be undone. */
export function ConfirmSheet({ open, title, message, confirmLabel, danger, onConfirm, onClose }: ConfirmProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className={s.message}>{message}</p>
      <div className={s.buttons}>
        <Button
          block
          variant={danger ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
        <Button block variant="ghost" onClick={onClose}>
          Peruuta
        </Button>
      </div>
    </Sheet>
  );
}
