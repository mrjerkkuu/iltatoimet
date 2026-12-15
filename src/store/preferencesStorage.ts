import { Preferences } from '@capacitor/preferences';
import type { StateStorage } from 'zustand/middleware';
import { eveningOf } from '../domain/evening';
import { LEGACY_KEYS, migrateLegacy } from '../domain/legacy';
import { STORE_VERSION } from './storeVersion';

/**
 * Zustand storage adapter backed by Capacitor Preferences
 * (SharedPreferences on Android, localStorage in the browser).
 */
export const preferencesStorage: StateStorage = {
  async getItem(name) {
    const { value } = await Preferences.get({ key: name });
    return value ?? (await readLegacyState());
  },
  async setItem(name, value) {
    await Preferences.set({ key: name, value });
  },
  async removeItem(name) {
    await Preferences.remove({ key: name });
  },
};

/** Returns the first app version's data in the new format, if any exists. */
async function readLegacyState(): Promise<string | null> {
  const [children, tasks] = await Promise.all([
    readJson(LEGACY_KEYS.children),
    readJson(LEGACY_KEYS.tasks),
  ]);
  const state = migrateLegacy(children, tasks, eveningOf());
  return state ? JSON.stringify({ state, version: STORE_VERSION }) : null;
}

async function readJson(key: string): Promise<unknown> {
  try {
    const { value } = await Preferences.get({ key });
    return value ? JSON.parse(value) : null;
  } catch {
    return null; // Corrupt legacy data is simply ignored.
  }
}
