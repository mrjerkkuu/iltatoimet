import { describe, expect, it } from 'vitest';
import { addDays, eveningOf, streakOf, weekOf } from './evening';

describe('eveningOf', () => {
  it('keeps the small hours in the previous evening', () => {
    expect(eveningOf(new Date(2026, 11, 15, 20, 30))).toBe('2026-12-15');
    expect(eveningOf(new Date(2026, 11, 16, 0, 30))).toBe('2026-12-15');
    expect(eveningOf(new Date(2026, 11, 16, 3, 59))).toBe('2026-12-15');
  });

  it('starts a new evening at 04:00', () => {
    expect(eveningOf(new Date(2026, 11, 16, 4, 0))).toBe('2026-12-16');
  });

  it('handles month and year boundaries', () => {
    expect(eveningOf(new Date(2027, 0, 1, 1, 0))).toBe('2026-12-31');
  });
});

describe('addDays', () => {
  it('crosses the spring DST change without skipping a day', () => {
    // Finland moves clocks forward on the last Sunday of March.
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
  });
});

describe('weekOf', () => {
  it('returns Monday-first days of the week', () => {
    // 15.12.2026 is a Tuesday.
    expect(weekOf('2026-12-15')).toEqual([
      '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
      '2026-12-18', '2026-12-19', '2026-12-20',
    ]);
  });

  it('treats Sunday as the last day of the week', () => {
    expect(weekOf('2026-12-20')[0]).toBe('2026-12-14');
  });
});

describe('streakOf', () => {
  const today = '2026-12-15';

  it('counts consecutive evenings ending tonight', () => {
    expect(streakOf(['2026-12-13', '2026-12-14', '2026-12-15'], today)).toBe(3);
  });

  it('keeps yesterday’s streak alive while tonight is still in progress', () => {
    expect(streakOf(['2026-12-13', '2026-12-14'], today)).toBe(2);
  });

  it('stops at the first missed evening', () => {
    expect(streakOf(['2026-12-11', '2026-12-13', '2026-12-14'], today)).toBe(2);
    expect(streakOf(['2026-12-12'], today)).toBe(0);
  });
});
