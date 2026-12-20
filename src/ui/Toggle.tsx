import { motion } from 'motion/react';
import s from './Toggle.module.css';
import { springs } from './motion';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/** Accessible on/off switch. */
export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={s.track}
      data-on={checked}
      onClick={() => onChange(!checked)}
    >
      <motion.span className={s.knob} layout transition={springs.bouncy} />
    </button>
  );
}
