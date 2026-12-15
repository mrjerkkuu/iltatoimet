import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import s from './HoldButton.module.css';
import { cx } from './cx';
import { springs } from './motion';

const HOLD_MS = 1200;
const RING = 2 * Math.PI * 21;

interface HoldButtonProps {
  label: string;
  onComplete: () => void;
  children: ReactNode;
}

/**
 * Child-proof gate: opens only after being held for a moment, while a ring
 * fills up. A quick tap explains what to do instead of doing anything.
 */
export function HoldButton({ label, onComplete, children }: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const hintTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(hintTimer.current);
    },
    [],
  );

  const start = () => {
    setHint(false);
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onComplete();
    }, HOLD_MS);
  };

  const cancel = () => {
    if (!holding) return;
    window.clearTimeout(timer.current);
    setHolding(false);
    setHint(true);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(false), 2400);
  };

  // Keyboard and switch-access users are adults – no need to hold.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onComplete();
    }
  };

  return (
    <div className={s.wrap}>
      <motion.button
        type="button"
        aria-label={`${label} (pidä pohjassa)`}
        className={cx(s.button, holding && s.holding)}
        animate={{ scale: holding ? 0.9 : 1 }}
        transition={springs.bouncy}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={onKeyDown}
      >
        <svg className={s.ring} viewBox="0 0 48 48" aria-hidden>
          <circle
            cx="24"
            cy="24"
            r="21"
            style={{
              strokeDasharray: RING,
              strokeDashoffset: holding ? 0 : RING,
              transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : 'stroke-dashoffset 250ms ease',
            }}
          />
        </svg>
        {children}
      </motion.button>
      <AnimatePresence>
        {hint && (
          <motion.span
            className={s.hint}
            role="status"
            initial={{ opacity: 0, y: -6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            transition={springs.snappy}
          >
            Aikuisille – pidä pohjassa
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
