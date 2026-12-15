import { DEFAULT_TASKS } from './catalog';
import type { PersistedState, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = { sound: true, haptics: true };

export function initialState(today: string): PersistedState {
  return {
    onboarded: false,
    children: [],
    tasks: DEFAULT_TASKS.map((t) => ({ ...t, hiddenFor: [] })),
    evening: { day: today, done: {} },
    stars: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}
