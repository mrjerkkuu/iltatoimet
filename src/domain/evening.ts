import type { DayKey } from './types';

/**
 * A new evening starts at 04:00, not at midnight: a child who finishes the
 * routine at 00:30 still gets the star for the evening that began the day before.
 */
export const NEW_EVENING_HOUR = 4;

const pad = (n: number) => String(n).padStart(2, '0');

/** Formats a local date as `YYYY-MM-DD`. */
export function toDayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parses a day key at local noon, which keeps day arithmetic safe across DST changes. */
export function fromDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y!, m! - 1, d!, 12);
}

export function addDays(key: DayKey, days: number): DayKey {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + days);
  return toDayKey(date);
}

/** The evening a moment belongs to. */
export function eveningOf(now: Date = new Date()): DayKey {
  const shifted = new Date(now);
  shifted.setHours(shifted.getHours() - NEW_EVENING_HOUR);
  return toDayKey(shifted);
}

/** Monday-first days of the week that contains `key`. */
export function weekOf(key: DayKey): DayKey[] {
  const date = fromDayKey(key);
  const mondayOffset = (date.getDay() + 6) % 7; // getDay(): 0 = Sunday
  const monday = addDays(key, -mondayOffset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/**
 * Consecutive finished evenings ending today – or yesterday, so that a streak
 * is not shown as broken while tonight's routine is still in progress.
 */
export function streakOf(stars: readonly DayKey[], today: DayKey): number {
  const earned = new Set(stars);
  let day = earned.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (earned.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

export const WEEKDAY_SHORT = ['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'] as const;

/** Finnish greeting for the current time of day. */
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h >= 4 && h < 10) return 'Hyvää huomenta';
  if (h >= 10 && h < 17) return 'Hyvää päivää';
  if (h >= 17 && h < 22) return 'Hyvää iltaa';
  return 'Hyvää yötä';
}

/** E.g. “tiistai 15.12.” – Finnish date format uses dots and a lowercase weekday. */
export function formatToday(now: Date = new Date()): string {
  const weekday = now.toLocaleDateString('fi-FI', { weekday: 'long' });
  return `${weekday} ${now.getDate()}.${now.getMonth() + 1}.`;
}
