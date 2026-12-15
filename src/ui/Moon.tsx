import { useId } from 'react';
import s from './Moon.module.css';

/** Glowing crescent moon that gently floats. Decorative. */
export function Moon({ size = 72 }: { size?: number }) {
  const id = useId().replace(/[^\w-]/g, '');
  return (
    <svg className={s.moon} viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.35" stopColor="oklch(0.9 0.12 92 / 0.55)" />
          <stop offset="1" stopColor="oklch(0.9 0.12 92 / 0)" />
        </radialGradient>
        <mask id={`${id}-crescent`}>
          <circle cx="50" cy="50" r="30" fill="white" />
          <circle cx="64" cy="40" r="25" fill="black" />
        </mask>
      </defs>
      <circle className={s.glow} cx="50" cy="50" r="50" fill={`url(#${id}-glow)`} />
      <g mask={`url(#${id}-crescent)`}>
        <circle cx="50" cy="50" r="30" fill="oklch(0.92 0.12 92)" />
        <circle cx="33" cy="58" r="4.5" fill="oklch(0.84 0.13 85)" />
        <circle cx="44" cy="72" r="3" fill="oklch(0.84 0.13 85)" />
        <circle cx="29" cy="44" r="2.2" fill="oklch(0.84 0.13 85)" />
      </g>
    </svg>
  );
}
