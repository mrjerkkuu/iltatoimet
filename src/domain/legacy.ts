/**
 * Migration from the first version of the app (storage keys `*_v5`).
 *
 * The old app kept children and tasks under separate keys and stored colours
 * as hex strings. Families should not need to set everything up again, so the
 * children and the routine are carried over. Old progress has no date, so it is
 * dropped – the next evening starts fresh anyway.
 */
import { ANIMAL_KINDS, type AnimalKind, type Child, type ColorId, type PersistedState, type Task } from './types';
import { defaultLook } from './catalog';
import { DEFAULT_SETTINGS } from './defaults';

export const LEGACY_KEYS = {
  children: 'iltatoimet_cfg_v5',
  tasks: 'iltatoimet_tasks_v5',
} as const;

/** Old palette → new palette. */
const LEGACY_COLORS: Record<string, ColorId> = {
  '#f9a8d4': 'rose',
  '#93c5fd': 'sky',
  '#86efac': 'mint',
  '#fde68a': 'sun',
  '#c4b5fd': 'lilac',
  '#fb923c': 'tangerine',
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isAnimal = (v: unknown): v is AnimalKind => ANIMAL_KINDS.includes(v as AnimalKind);
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

function migrateChild(raw: unknown, index: number): Child | null {
  if (!isRecord(raw)) return null;
  const name = text(raw.name);
  if (!name) return null;
  const fallback = defaultLook(index);
  return {
    id: String(raw.id ?? index + 1),
    name,
    animal: isAnimal(raw.animal) ? raw.animal : fallback.animal,
    color: LEGACY_COLORS[text(raw.color).toLowerCase()] ?? fallback.color,
  };
}

function migrateTask(raw: unknown): Task | null {
  if (!isRecord(raw)) return null;
  const label = text(raw.label);
  if (!label) return null;
  return {
    id: String(raw.id ?? crypto.randomUUID()),
    label,
    emoji: text(raw.emoji) || '⭐',
    hiddenFor: [],
  };
}

/**
 * Builds a fresh state from the old app's saved values, or returns null when
 * there is nothing worth migrating.
 */
export function migrateLegacy(
  rawChildren: unknown,
  rawTasks: unknown,
  today: string,
): PersistedState | null {
  const children = Array.isArray(rawChildren)
    ? rawChildren.map(migrateChild).filter((c): c is Child => c !== null)
    : [];
  if (children.length === 0) return null;

  const tasks = Array.isArray(rawTasks)
    ? rawTasks.map(migrateTask).filter((t): t is Task => t !== null)
    : [];

  return {
    onboarded: true,
    children,
    tasks,
    evening: { day: today, done: {} },
    stars: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}
