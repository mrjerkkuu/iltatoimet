import { Preferences } from '@capacitor/preferences';
import { describe, expect, it } from 'vitest';
import { preferencesStorage } from './preferencesStorage';
import { STORE_KEY } from './storeVersion';

describe('preferencesStorage', () => {
  it('falls back to the first app version’s data when nothing new is saved', async () => {
    await Preferences.set({
      key: 'iltatoimet_cfg_v5',
      value: JSON.stringify([{ id: 1, name: 'Aino', animal: 'owl', color: '#c4b5fd' }]),
    });
    await Preferences.set({
      key: 'iltatoimet_tasks_v5',
      value: JSON.stringify([{ id: 'toys', label: 'Korjaa lelut', emoji: '🧸' }]),
    });

    const raw = await preferencesStorage.getItem(STORE_KEY);
    const { state, version } = JSON.parse(String(raw));

    expect(version).toBe(1);
    expect(state.children).toEqual([{ id: '1', name: 'Aino', animal: 'owl', color: 'lilac' }]);
    expect(state.tasks[0].label).toBe('Korjaa lelut');
  });

  it('prefers the new data once it exists', async () => {
    await Preferences.set({ key: 'iltatoimet_cfg_v5', value: JSON.stringify([{ id: 1, name: 'Vanha' }]) });
    await preferencesStorage.setItem(STORE_KEY, '{"state":{"children":[]},"version":1}');
    expect(await preferencesStorage.getItem(STORE_KEY)).toBe('{"state":{"children":[]},"version":1}');
  });

  it('returns null on a brand-new install', async () => {
    expect(await preferencesStorage.getItem(STORE_KEY)).toBeNull();
  });
});
