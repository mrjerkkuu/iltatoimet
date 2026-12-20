import { describe, expect, it } from 'vitest';
import { migrateLegacy } from './legacy';

const today = '2026-12-15';

describe('migrateLegacy', () => {
  it('carries children and tasks over from the first app version', () => {
    const state = migrateLegacy(
      [
        { id: 1, name: ' Aino ', animal: 'fox', color: '#93c5fd', accent: '#3b82f6' },
        { id: 2, name: 'Eetu', animal: 'bear', color: '#86efac', accent: '#22c55e' },
      ],
      [{ id: 'teeth', label: 'Pese hampaat', emoji: '🦷' }],
      today,
    );

    expect(state).toMatchObject({
      onboarded: true,
      children: [
        { id: '1', name: 'Aino', animal: 'fox', color: 'sky' },
        { id: '2', name: 'Eetu', animal: 'bear', color: 'mint' },
      ],
      tasks: [{ id: 'teeth', label: 'Pese hampaat', emoji: '🦷', hiddenFor: [] }],
      evening: { day: today, done: {} },
    });
  });

  it('returns null when the old app was never set up', () => {
    expect(migrateLegacy(null, null, today)).toBeNull();
    expect(migrateLegacy([], [], today)).toBeNull();
  });

  it('repairs unknown animals and colours instead of failing', () => {
    const state = migrateLegacy([{ id: 7, name: 'Leo', animal: 'dragon', color: '#123456' }], [], today);
    expect(state?.children[0]).toMatchObject({ id: '7', name: 'Leo', animal: 'cat', color: 'rose' });
  });

  it('skips malformed entries', () => {
    const state = migrateLegacy([{ name: '' }, 'junk', { id: 3, name: 'Ella', animal: 'owl' }], [{}, 5], today);
    expect(state?.children.map((c) => c.name)).toEqual(['Ella']);
    expect(state?.tasks).toEqual([]);
  });
});
