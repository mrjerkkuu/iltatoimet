import { useId, type CSSProperties } from 'react';
import { COLORS } from '../domain/catalog';
import type { AnimalKind, ColorId } from '../domain/types';
import s from './Animal.module.css';
import { ART } from './art';

interface AnimalProps {
  kind: AnimalKind;
  color: ColorId;
  /** 0…1 – how full of colour the animal is. */
  progress: number;
  /** Defaults to `progress >= 1`: the animal falls asleep once everything is done. */
  asleep?: boolean;
  size?: number;
  /** Any stable string (e.g. the child's id) – gives every animal its own blink rhythm. */
  seed?: string;
  /** Accessible description. Without it the drawing is treated as decorative. */
  label?: string;
  className?: string;
}

const WAVE_LENGTH = 30;
const WAVE_HEIGHT = 3.2;

/** A wide sine-like wave whose top edge sits at y = 0 and which extends far down. */
const WAVE_PATH = (() => {
  const half = WAVE_LENGTH / 2;
  let d = `M${-WAVE_LENGTH * 4} 0 q${half / 2} ${-WAVE_HEIGHT} ${half} 0`;
  for (let i = 0; i < 22; i++) d += ` t${half} 0`;
  return `${d} V200 H${-WAVE_LENGTH * 4} Z`;
})();

/** Small four-pointed sparkle centred on the origin. */
const SPARKLE = 'M0 -5 Q0.9 -0.9 5 0 Q0.9 0.9 0 5 Q-0.9 0.9 -5 0 Q-0.9 -0.9 0 -5 Z';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Deterministic 0…1 value from a string, so the result is stable between renders. */
function hashUnit(seed: string): number {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 1000) / 1000;
}

/**
 * A friendly animal that fills with colour like a glass of liquid as tonight's
 * tasks get done. It grows sleepier along the way and dozes off at 100 %.
 */
export function Animal({ kind, color, progress, asleep, size = 120, seed = kind, label, className }: AnimalProps) {
  const art = ART[kind];
  const id = useId().replace(/[^\w-]/g, '');
  const ratio = clamp01(progress);
  const sleeping = asleep ?? ratio >= 1;

  // The liquid starts just below the body and ends just above it, so 0 % and
  // 100 % look clean even with the wave's crests.
  const margin = WAVE_HEIGHT + 2;
  const level = art.bottom + margin - ratio * (art.bottom - art.top + margin * 2);
  // Eyes start to droop in the second half of the routine.
  const sleepiness = sleeping ? 1 : clamp01((ratio - 0.4) / 0.6) * 0.7;

  const ids = { body: `${id}-body`, level: `${id}-level`, gradient: `${id}-grad` };
  const style = {
    '--hue': COLORS[color].hue,
    '--lift': COLORS[color].lift ?? 0,
    '--blink-delay': `${-hashUnit(seed) * 5}s`,
  } as CSSProperties;

  const face = (
    <>
      {art.eyes.map(([x, y]) =>
        sleeping ? (
          <path key={x} className={s.closedEye} d={`M${x - 4.6} ${y} q4.6 4 9.2 0`} />
        ) : (
          <g key={x} className={s.eye} style={{ scale: `1 ${1 - sleepiness * 0.6}` }}>
            <ellipse className={s.solid} cx={x} cy={y} rx={4.2 * (art.eyeSize ?? 1)} ry={5.2 * (art.eyeSize ?? 1)} />
            <circle className={s.glint} cx={x + 1.5} cy={y - 2} r={1.5 * (art.eyeSize ?? 1)} />
          </g>
        ),
      )}
      {art.features}
    </>
  );

  return (
    <svg
      className={[s.animal, sleeping && s.asleep, className].filter(Boolean).join(' ')}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={ids.body}>{art.body}</clipPath>
        <clipPath id={ids.level}>
          <path className={s.wave} d={WAVE_PATH} style={{ translate: `0 ${level}px` }} />
        </clipPath>
        <linearGradient id={ids.gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--fill)" />
          <stop offset="1" stopColor="var(--fill-deep)" />
        </linearGradient>
      </defs>

      <g className={s.body}>
        <g className={s.outline}>{art.body}</g>
        <g className={s.base}>{art.body}</g>
        <g className={s.detailsDim}>{art.details}</g>

        {/* Liquid: a lighter back wave plus the main body of colour. */}
        <g clipPath={`url(#${ids.body})`}>
          {/* Level and sway live on separate elements: Chromium drops `translate`
              on SVG elements whose `transform` animation runs on the compositor. */}
          <g className={s.level} style={{ translate: `0 ${level - 2.5}px` }}>
            <path className={s.waveBack} d={WAVE_PATH} />
          </g>
          <rect clipPath={`url(#${ids.level})`} width="120" height="120" fill={`url(#${ids.gradient})`} />
        </g>
        <g clipPath={`url(#${ids.level})`}>{art.details}</g>

        {/* The face is drawn twice: light ink on the dark body, dark ink where the liquid is. */}
        <g className={s.inkLight}>{face}</g>
        <g className={s.inkDark} clipPath={`url(#${ids.level})`}>
          {face}
        </g>

        {art.cheeks.map(([x, y]) => (
          <ellipse key={x} className={s.cheek} cx={x} cy={y} rx="5.5" ry="3.4" opacity={0.12 + ratio * 0.5} />
        ))}
      </g>

      {sleeping && (
        <g>
          {[0, 1, 2].map((i) => (
            <text
              key={i}
              className={s.zzz}
              x={art.zzz[0] + i * 4}
              y={art.zzz[1] - i * 6}
              fontSize={11 + i * 4}
              style={{ animationDelay: `${i * 1.2}s` }}
            >
              z
            </text>
          ))}
          {[
            [12, 30, 0],
            [108, 70, 0.8],
            [16, 92, 1.6],
          ].map(([x, y, delay]) => (
            // Position on the wrapper: the CSS animation owns the path's own transform.
            <g key={x} transform={`translate(${x} ${y})`}>
              <path className={s.sparkle} d={SPARKLE} style={{ animationDelay: `${delay}s` }} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
