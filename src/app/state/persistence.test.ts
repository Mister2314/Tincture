import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, loadState } from './persistence';

describe('persistence — feedback settings', () => {
  it('defaults are on for haptics and wake lock, off for notifications', () => {
    expect(DEFAULT_SETTINGS.hapticsEnabled).toBe(true);
    expect(DEFAULT_SETTINGS.wakeLockEnabled).toBe(true);
    expect(DEFAULT_SETTINGS.notificationsEnabled).toBe(false);
  });

  it('reads the new fields back from storage', () => {
    localStorage.setItem(
      'tincture.v1',
      JSON.stringify({
        settings: { ...DEFAULT_SETTINGS, hapticsEnabled: false, wakeLockEnabled: false },
      }),
    );
    const loaded = loadState();
    expect(loaded.settings.hapticsEnabled).toBe(false);
    expect(loaded.settings.wakeLockEnabled).toBe(false);
  });

  it('falls back to defaults for a non-boolean stored value', () => {
    localStorage.setItem(
      'tincture.v1',
      JSON.stringify({ settings: { ...DEFAULT_SETTINGS, hapticsEnabled: 'yes' } }),
    );
    expect(loadState().settings.hapticsEnabled).toBe(true);
  });
});
