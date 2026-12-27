import type { SaveStore, SavedProgress } from './SaveStore';
import { EMPTY_PROGRESS } from './SaveStore';

const KEY = 'khazana-progress-v1';

export const localSaveStore: SaveStore = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...EMPTY_PROGRESS };
      return { ...EMPTY_PROGRESS, ...(JSON.parse(raw) as Partial<SavedProgress>) };
    } catch {
      return { ...EMPTY_PROGRESS };
    }
  },
  save(progress: SavedProgress) {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      // Storage unavailable (private browsing, quota) — progress just won't persist.
    }
  },
};
