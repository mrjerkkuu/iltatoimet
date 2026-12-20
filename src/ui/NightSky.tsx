import s from './NightSky.module.css';

/** Small deterministic PRNG, so the sky looks the same on every render and launch. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stars are drawn as box-shadows of a single 1px element per layer: ~90 stars
 * cost three DOM nodes, and each layer twinkles on its own rhythm.
 */
function starLayer(seed: number, count: number): string {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const x = (rand() * 100).toFixed(2);
    const y = (rand() * 85).toFixed(2); // keep the treeline free of stars
    const alpha = (0.45 + rand() * 0.55).toFixed(2);
    return `${x}vw ${y}vh 0 0 oklch(0.97 0.03 ${(220 + rand() * 80).toFixed(0)} / ${alpha})`;
  }).join(',');
}

const LAYERS = [starLayer(7, 40), starLayer(21, 30), starLayer(42, 18)];

/** A treeline of spruces – a nod to Finnish summer nights and winter evenings alike. */
const TREELINE = (() => {
  const rand = mulberry32(99);
  let d = 'M0 120 L0 92';
  let x = 0;
  while (x < 1200) {
    const w = 26 + rand() * 30;
    const h = 30 + rand() * 62;
    d += ` L${(x + w / 2).toFixed(1)} ${(100 - h).toFixed(1)} L${(x + w).toFixed(1)} ${(92 + rand() * 6).toFixed(1)}`;
    x += w * 0.72;
  }
  return `${d} L1200 120 Z`;
})();

export function NightSky() {
  return (
    <div className={s.sky} aria-hidden>
      <div className={s.aurora}>
        <span />
        <span />
        <span />
      </div>
      {LAYERS.map((shadow, i) => (
        <i key={i} className={s.stars} style={{ boxShadow: shadow }} />
      ))}
      <i className={s.shootingStar} />
      <i className={s.shootingStar} />
      <svg className={s.trees} viewBox="0 0 1200 120" preserveAspectRatio="none">
        <path d={TREELINE} />
      </svg>
    </div>
  );
}
