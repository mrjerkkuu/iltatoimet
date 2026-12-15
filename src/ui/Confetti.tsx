import { useEffect, useRef } from 'react';
import s from './Confetti.module.css';

interface ConfettiProps {
  /** Increment to fire a new burst. 0 = idle. */
  burst: number;
  /** Hues mixed with gold and white. */
  hues: readonly number[];
}

type Shape = 'star' | 'circle' | 'ribbon';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  spin: number;
  /** Flutter phase – ribbons flip as they fall. */
  phase: number;
  size: number;
  color: string;
  shape: Shape;
  age: number;
  life: number;
}

const GRAVITY = 1100; // px/s²
const DRAG = 1.6; // per second

function starPath(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  ctx.closePath();
}

function spawn(width: number, height: number, hues: readonly number[]): Particle[] {
  const palette = [...hues.map((h) => `oklch(0.84 0.14 ${h})`), 'oklch(0.92 0.13 92)', 'oklch(0.97 0.02 285)'];
  const shapes: Shape[] = ['star', 'star', 'circle', 'ribbon', 'ribbon'];
  // Two cannons in the bottom corners shoot up and inwards.
  return Array.from({ length: 150 }, (_, i) => {
    const fromLeft = i % 2 === 0;
    const angle = (fromLeft ? -62 : -118) + (Math.random() - 0.5) * 34;
    const speed = 900 + Math.random() * 700;
    return {
      x: fromLeft ? -10 : width + 10,
      y: height * 0.92,
      vx: Math.cos((angle * Math.PI) / 180) * speed,
      vy: Math.sin((angle * Math.PI) / 180) * speed,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 10,
      phase: Math.random() * Math.PI * 2,
      size: 5 + Math.random() * 7,
      color: palette[Math.floor(Math.random() * palette.length)]!,
      shape: shapes[Math.floor(Math.random() * shapes.length)]!,
      age: 0,
      life: 2.6 + Math.random() * 1.4,
    };
  });
}

/** Full-screen canvas confetti. Respects “reduce motion”. */
export function Confetti({ burst, hues }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // A primitive dependency: a new array with the same hues must not re-fire the burst.
  const hueKey = hues.join(',');

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!burst || !canvas || !ctx) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dpr = Math.min(devicePixelRatio, 2);
    const width = innerWidth;
    const height = innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    let particles = spawn(width, height, hueKey.split(',').map(Number));
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);

      particles = particles.filter((p) => (p.age += dt) < p.life && p.y < height + 40);
      for (const p of particles) {
        p.vx -= p.vx * DRAG * dt;
        p.vy += GRAVITY * dt - p.vy * DRAG * dt;
        p.x += p.vx * dt + Math.sin(p.phase + p.age * 6) * 0.6;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;

        ctx.save();
        ctx.globalAlpha = Math.min(1, (p.life - p.age) / 0.6);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          starPath(ctx, p.size);
          ctx.fill();
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(p.phase + p.age * 9)); // flips like paper
          ctx.fillRect(-p.size * 0.5, -p.size * 0.18, p.size, p.size * 0.36 + 2);
        }
        ctx.restore();
      }

      if (particles.length > 0) frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [burst, hueKey]);

  return <canvas ref={canvasRef} className={s.canvas} aria-hidden />;
}
