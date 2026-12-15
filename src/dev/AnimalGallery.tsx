/**
 * Development aid (`npm run dev`, then open `/?gallery`): every animal at
 * several fill levels, for tuning the artwork. Never included in production.
 */
import { useState } from 'react';
import { Animal } from '../animals/Animal';
import { ANIMALS, COLORS } from '../domain/catalog';
import type { AnimalKind, ColorId } from '../domain/types';

const LEVELS = [0, 0.34, 0.67, 0.84, 1];

export default function AnimalGallery() {
  const [live, setLive] = useState(0.5);
  const colors = Object.keys(COLORS) as ColorId[];
  return (
    <div style={{ padding: 16, display: 'grid', gap: 8 }}>
      <input type="range" min={0} max={1} step={0.01} value={live} onChange={(e) => setLive(Number(e.target.value))} />
      {(Object.keys(ANIMALS) as AnimalKind[]).map((kind, i) => (
        <div key={kind} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {LEVELS.map((p) => (
            <Animal key={p} kind={kind} color={colors[i % colors.length]!} progress={p} size={92} />
          ))}
          <Animal kind={kind} color={colors[(i + 3) % colors.length]!} progress={live} size={92} />
        </div>
      ))}
    </div>
  );
}
