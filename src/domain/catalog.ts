import type { AnimalKind, ColorId, Task } from './types';

/** Display names for the animals, in the order they appear in pickers. */
export const ANIMALS: Record<AnimalKind, { label: string }> = {
  cat: { label: 'Kissa' },
  bear: { label: 'Karhu' },
  bunny: { label: 'Pupu' },
  fox: { label: 'Kettu' },
  penguin: { label: 'Pingviini' },
  owl: { label: 'Pöllö' },
  lion: { label: 'Leijona' },
  dog: { label: 'Koira' },
  frog: { label: 'Sammakko' },
  elephant: { label: 'Norsu' },
};

/**
 * Child colours are stored as palette ids and rendered with OKLCH from the hue.
 * OKLCH is perceptually uniform, so all colours look equally bright; `lift`
 * brightens hues the eye expects to be light (yellow looks olive otherwise).
 */
export const COLORS: Record<ColorId, { label: string; hue: number; lift?: number }> = {
  rose: { label: 'Ruusu', hue: 350 },
  sky: { label: 'Taivas', hue: 240 },
  mint: { label: 'Minttu', hue: 160 },
  sun: { label: 'Aurinko', hue: 95, lift: 0.07 },
  lilac: { label: 'Laventeli', hue: 300 },
  tangerine: { label: 'Mandariini', hue: 58, lift: 0.02 },
  teal: { label: 'Turkoosi', hue: 200 },
  berry: { label: 'Mansikka', hue: 20 },
};

export const DEFAULT_TASKS: readonly Task[] = [
  { id: 'toys', label: 'Korjaa lelut', emoji: '🧸', hiddenFor: [] },
  { id: 'snack', label: 'Syö iltapala', emoji: '🥪', hiddenFor: [] },
  { id: 'toilet', label: 'Käy vessassa', emoji: '🚽', hiddenFor: [] },
  { id: 'teeth', label: 'Pese hampaat', emoji: '🪥', hiddenFor: [] },
  { id: 'pajamas', label: 'Pue pyjama', emoji: '👕', hiddenFor: [] },
  { id: 'story', label: 'Valitse iltasatu', emoji: '📖', hiddenFor: [] },
];

/** One-tap ideas shown under the task editor. */
export const TASK_SUGGESTIONS: readonly { label: string; emoji: string }[] = [
  { label: 'Käy suihkussa', emoji: '🚿' },
  { label: 'Käy kylvyssä', emoji: '🛁' },
  { label: 'Juo vettä', emoji: '💧' },
  { label: 'Pakkaa reppu', emoji: '🎒' },
  { label: 'Laita huomisen vaatteet', emoji: '🧦' },
  { label: 'Rasvaa kädet', emoji: '🧴' },
  { label: 'Ota vitamiini', emoji: '💊' },
  { label: 'Halaa hyvää yötä', emoji: '🤗' },
  { label: 'Sammuta valot', emoji: '💡' },
  { label: 'Lue kirjaa', emoji: '📚' },
];

export const TASK_EMOJIS: readonly string[] = [
  '🧸', '🥪', '🍎', '🥛', '🚽', '🪥', '🦷', '👕',
  '🩳', '🧦', '🛁', '🚿', '🧼', '🫧', '🧴', '💧',
  '📖', '📚', '🎒', '🧹', '🗑️', '💊', '🐾', '🪴',
  '🎵', '🤗', '💡', '🌙', '⭐', '💤', '🛏️', '❤️',
];

/** Palette used when adding children, so siblings get different looks by default. */
export function defaultLook(index: number): { animal: AnimalKind; color: ColorId } {
  const animals = Object.keys(ANIMALS) as AnimalKind[];
  const colors = Object.keys(COLORS) as ColorId[];
  return {
    animal: animals[index % animals.length]!,
    color: colors[index % colors.length]!,
  };
}
