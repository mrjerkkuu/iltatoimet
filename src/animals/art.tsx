/**
 * Artwork for each animal, drawn on a 120 × 120 grid.
 *
 * `body` may contain only basic shapes (no <g>), because the same elements are
 * reused inside a <clipPath> that masks the liquid fill.
 */
import type { ReactElement } from 'react';
import type { AnimalKind } from '../domain/types';
import s from './Animal.module.css';

type Point = readonly [x: number, y: number];

export interface AnimalArt {
  body: ReactElement;
  /** Inner ears, muzzles, bellies, beaks – brighten as the liquid reaches them. */
  details: ReactElement;
  /** Nose, mouth and whiskers drawn in the current ink colour. */
  features?: ReactElement;
  eyes: readonly [Point, Point];
  /** Eye scale relative to the default size. */
  eyeSize?: number;
  cheeks: readonly [Point, Point];
  /** Vertical extent of `body`; the liquid rises from `bottom` to `top`. */
  top: number;
  bottom: number;
  /** Where the sleeping “z”s start floating from. */
  zzz: Point;
}

/** Mirrors an element around the vertical centre line. */
const MIRROR = 'matrix(-1 0 0 1 120 0)';

/** Lion's mane: overlapping circles around the head. */
const mane = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return (
    <circle
      key={i}
      cx={60 + Math.cos(angle) * 37}
      cy={64 + Math.sin(angle) * 37}
      r={11.5}
    />
  );
});

export const ART: Record<AnimalKind, AnimalArt> = {
  cat: {
    body: (
      <>
        <path d="M24 58 L27 22 Q28 12 37 18 L58 38 Z" />
        <path d="M24 58 L27 22 Q28 12 37 18 L58 38 Z" transform={MIRROR} />
        <ellipse cx="60" cy="68" rx="38" ry="34" />
      </>
    ),
    details: (
      <>
        <path className={s.pink} d="M31 46 L33 27 L48 39 Z" />
        <path className={s.pink} d="M31 46 L33 27 L48 39 Z" transform={MIRROR} />
        <ellipse className={s.light} cx="60" cy="82" rx="14" ry="10" />
      </>
    ),
    features: (
      <>
        <path className={s.solid} d="M56 76 Q60 74 64 76 L60 80.5 Z" />
        <path className={s.stroke} d="M60 80.5 Q59.5 85.5 54.5 85 M60 80.5 Q60.5 85.5 65.5 85" />
        <path className={s.whiskers} d="M40 78 L21 74 M40 82 L21 84 M80 78 L99 74 M80 82 L99 84" />
      </>
    ),
    eyes: [[46, 66], [74, 66]],
    cheeks: [[37, 77], [83, 77]],
    top: 14,
    bottom: 102,
    zzz: [94, 30],
  },

  bear: {
    body: (
      <>
        <circle cx="30" cy="38" r="14" />
        <circle cx="90" cy="38" r="14" />
        <circle cx="60" cy="68" r="36" />
      </>
    ),
    details: (
      <>
        <circle className={s.pink} cx="30" cy="38" r="7.5" />
        <circle className={s.pink} cx="90" cy="38" r="7.5" />
        <ellipse className={s.strong} cx="60" cy="81" rx="15" ry="11" />
      </>
    ),
    features: (
      <>
        <ellipse className={s.solid} cx="60" cy="76.5" rx="5.5" ry="4" />
        <path className={s.stroke} d="M60 80.5 Q60 86 55 86.5 M60 80.5 Q60 86 65 86.5" />
      </>
    ),
    eyes: [[46, 64], [74, 64]],
    cheeks: [[36, 76], [84, 76]],
    top: 24,
    bottom: 104,
    zzz: [96, 30],
  },

  bunny: {
    body: (
      <>
        <ellipse cx="44" cy="32" rx="10.5" ry="25" transform="rotate(-10 44 32)" />
        <ellipse cx="76" cy="32" rx="10.5" ry="25" transform="rotate(10 76 32)" />
        <circle cx="60" cy="76" r="31" />
      </>
    ),
    details: (
      <>
        <ellipse className={s.pink} cx="44" cy="33" rx="5" ry="17" transform="rotate(-10 44 33)" />
        <ellipse className={s.pink} cx="76" cy="33" rx="5" ry="17" transform="rotate(10 76 33)" />
        <rect className={s.white} x="57.3" y="87" width="5.4" height="5" rx="1.4" />
      </>
    ),
    features: (
      <>
        <path className={s.solid} d="M56.5 82 Q60 79.5 63.5 82 Q60 86.5 56.5 82 Z" />
        <path className={s.stroke} d="M60 85 Q58.5 89 55 88 M60 85 Q61.5 89 65 88" />
      </>
    ),
    eyes: [[48, 73], [72, 73]],
    cheeks: [[40, 84], [80, 84]],
    top: 7,
    bottom: 107,
    zzz: [94, 42],
  },

  fox: {
    body: (
      <>
        <path d="M24 56 L19 16 Q20 8 28 13 L54 36 Z" />
        <path d="M24 56 L19 16 Q20 8 28 13 L54 36 Z" transform={MIRROR} />
        <path d="M18 60 Q18 33 60 32 Q102 33 102 60 Q102 76 85 90 Q72 102 60 104 Q48 102 35 90 Q18 76 18 60 Z" />
      </>
    ),
    details: (
      <>
        <path className={s.dark} d="M28 45 L25 22 L45 36 Z" />
        <path className={s.dark} d="M28 45 L25 22 L45 36 Z" transform={MIRROR} />
        <path
          className={s.strong}
          d="M19 66 Q36 63 50 74 Q55 79 60 79 Q65 79 70 74 Q84 63 101 66 Q97 80 85 90 Q72 102 60 104 Q48 102 35 90 Q23 80 19 66 Z"
        />
      </>
    ),
    features: (
      <>
        <ellipse className={s.solid} cx="60" cy="87" rx="5" ry="3.6" />
        <path className={s.stroke} d="M60 90.5 Q60 94 56 95 M60 90.5 Q60 94 64 95" />
      </>
    ),
    eyes: [[45, 62], [75, 62]],
    cheeks: [[33, 75], [87, 75]],
    top: 9,
    bottom: 104,
    zzz: [98, 26],
  },

  penguin: {
    body: (
      <>
        <ellipse cx="24" cy="76" rx="7" ry="17" transform="rotate(18 24 76)" />
        <ellipse cx="96" cy="76" rx="7" ry="17" transform="rotate(-18 96 76)" />
        <ellipse cx="47" cy="105" rx="10" ry="4.5" />
        <ellipse cx="73" cy="105" rx="10" ry="4.5" />
        <ellipse cx="60" cy="64" rx="34" ry="40" />
      </>
    ),
    details: (
      <>
        <path
          className={s.strong}
          d="M60 42 Q46 31 37 44 Q30 56 35 74 Q42 100 60 101 Q78 100 85 74 Q90 56 83 44 Q74 31 60 42 Z"
        />
        <path className={s.orange} d="M52.5 66 Q60 60.5 67.5 66 Q60 75 52.5 66 Z" />
        <ellipse className={s.orange} cx="47" cy="105.5" rx="8" ry="3" />
        <ellipse className={s.orange} cx="73" cy="105.5" rx="8" ry="3" />
      </>
    ),
    eyes: [[48, 57], [72, 57]],
    cheeks: [[39, 69], [81, 69]],
    top: 24,
    bottom: 110,
    zzz: [92, 28],
  },

  owl: {
    body: (
      <>
        <path d="M28 48 L21 15 L49 36 Z" />
        <path d="M28 48 L21 15 L49 36 Z" transform={MIRROR} />
        <ellipse cx="60" cy="68" rx="36" ry="37" />
      </>
    ),
    details: (
      <>
        <circle className={s.light} cx="46" cy="60" r="13" />
        <circle className={s.light} cx="74" cy="60" r="13" />
        <path className={s.orange} d="M55 70 L65 70 L60 79 Z" />
        <path className={s.lines} d="M49 88 q5.5 4 11 0 q5.5 4 11 0 M43.5 96 q5.5 4 11 0 q5.5 4 11 0 q5.5 4 11 0" />
      </>
    ),
    eyes: [[46, 60], [74, 60]],
    eyeSize: 1.2,
    cheeks: [[32, 75], [88, 75]],
    top: 15,
    bottom: 105,
    zzz: [96, 24],
  },

  lion: {
    body: (
      <>
        {mane}
        <circle cx="60" cy="66" r="29" />
      </>
    ),
    details: (
      <>
        <circle className={s.light} cx="60" cy="66" r="29" />
        <ellipse className={s.strong} cx="60" cy="79" rx="12" ry="9" />
      </>
    ),
    features: (
      <>
        <path className={s.solid} d="M55 74 Q60 72 65 74 L60 79.5 Z" />
        <path className={s.stroke} d="M60 79.5 Q60 84 55 85 M60 79.5 Q60 84 65 85" />
      </>
    ),
    eyes: [[49, 63], [71, 63]],
    cheeks: [[42, 76], [78, 76]],
    top: 15,
    bottom: 113,
    zzz: [102, 20],
  },

  dog: {
    body: (
      <>
        <ellipse cx="28" cy="62" rx="11" ry="22" transform="rotate(18 28 62)" />
        <ellipse cx="92" cy="62" rx="11" ry="22" transform="rotate(-18 92 62)" />
        <circle cx="60" cy="62" r="33" />
      </>
    ),
    details: (
      <>
        <ellipse className={s.dark} cx="28" cy="62" rx="11" ry="22" transform="rotate(18 28 62)" />
        <ellipse className={s.dark} cx="92" cy="62" rx="11" ry="22" transform="rotate(-18 92 62)" />
        <circle className={s.dark} cx="75" cy="56" r="9.5" />
        <ellipse className={s.strong} cx="60" cy="76" rx="16" ry="12" />
      </>
    ),
    features: (
      <>
        <ellipse className={s.solid} cx="60" cy="71" rx="6" ry="4.5" />
        <path className={s.stroke} d="M60 75.5 Q60 81 54 81 M60 75.5 Q60 81 66 81" />
      </>
    ),
    eyes: [[47, 58], [73, 58]],
    cheeks: [[38, 72], [82, 72]],
    top: 29,
    bottom: 95,
    zzz: [94, 28],
  },

  frog: {
    body: (
      <>
        <circle cx="38" cy="46" r="15" />
        <circle cx="82" cy="46" r="15" />
        <ellipse cx="60" cy="74" rx="42" ry="29" />
      </>
    ),
    details: (
      <>
        <circle className={s.light} cx="38" cy="46" r="9.5" />
        <circle className={s.light} cx="82" cy="46" r="9.5" />
        <ellipse className={s.strong} cx="60" cy="91" rx="25" ry="10" />
      </>
    ),
    features: (
      <>
        <circle className={s.solid} cx="55" cy="66" r="1.7" />
        <circle className={s.solid} cx="65" cy="66" r="1.7" />
        <path className={s.stroke} d="M33 77 Q60 95 87 77" />
      </>
    ),
    eyes: [[38, 46], [82, 46]],
    eyeSize: 1.15,
    cheeks: [[28, 83], [92, 83]],
    top: 31,
    bottom: 103,
    zzz: [100, 30],
  },

  elephant: {
    body: (
      <>
        <circle cx="26" cy="60" r="22" />
        <circle cx="94" cy="60" r="22" />
        <circle cx="60" cy="58" r="31" />
        <path d="M50 76 C49 90 52 101 60 106 C66 109.5 74 106.5 73.5 100 C73 96 69 95 66 97 C62 98.5 61 92 65 78 Z" />
      </>
    ),
    details: (
      <>
        <circle className={s.pink} cx="26" cy="60" r="13" />
        <circle className={s.pink} cx="94" cy="60" r="13" />
        <path className={s.lines} d="M53 86 h9 M54.5 93 h8" />
      </>
    ),
    eyes: [[47, 54], [73, 54]],
    cheeks: [[39, 67], [81, 67]],
    top: 27,
    bottom: 109,
    zzz: [100, 26],
  },
};
