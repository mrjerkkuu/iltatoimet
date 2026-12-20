/**
 * Core domain model. Everything the app persists is described here, so the
 * shape of saved data can be reasoned about in one place.
 */

export type ChildId = string;
export type TaskId = string;

/** Calendar date of an evening, formatted `YYYY-MM-DD` in local time. */
export type DayKey = string;

export const ANIMAL_KINDS = [
  'cat',
  'bear',
  'bunny',
  'fox',
  'penguin',
  'owl',
  'lion',
  'dog',
  'frog',
  'elephant',
] as const;
export type AnimalKind = (typeof ANIMAL_KINDS)[number];

export const COLOR_IDS = ['rose', 'sky', 'mint', 'sun', 'lilac', 'tangerine', 'teal', 'berry'] as const;
export type ColorId = (typeof COLOR_IDS)[number];

export interface Child {
  id: ChildId;
  name: string;
  animal: AnimalKind;
  color: ColorId;
}

export interface Task {
  id: TaskId;
  label: string;
  emoji: string;
  /** Children who skip this task. Empty = everyone does it, including children added later. */
  hiddenFor: ChildId[];
}

/** Progress of a single evening. Automatically discarded when the evening changes. */
export interface EveningProgress {
  day: DayKey;
  done: Record<ChildId, TaskId[]>;
}

export interface Settings {
  sound: boolean;
  haptics: boolean;
}

/** Everything that survives an app restart. */
export interface PersistedState {
  onboarded: boolean;
  children: Child[];
  tasks: Task[];
  evening: EveningProgress;
  /** Evenings on which each child finished every task – the child's star collection. */
  stars: Record<ChildId, DayKey[]>;
  settings: Settings;
}
