import type { CSSProperties } from 'react';
import s from './ProgressSegments.module.css';

interface ProgressSegmentsProps {
  done: number;
  total: number;
  hue: number;
  label?: string;
}

/** One segment per task, so children can count what is left. */
export function ProgressSegments({ done, total, hue, label }: ProgressSegmentsProps) {
  return (
    <div
      className={s.bar}
      style={{ '--hue': hue } as CSSProperties}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-label={label}
    >
      {Array.from({ length: Math.max(total, 1) }, (_, i) => (
        <span key={i} className={s.segment} data-done={i < done} style={{ transitionDelay: `${i * 40}ms` }} />
      ))}
    </div>
  );
}
