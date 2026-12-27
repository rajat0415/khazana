import { localSaveStore } from './localSaveStore';
import type { SaveStore } from './SaveStore';

export const saveStore: SaveStore = localSaveStore;
export type { SaveStore, SavedProgress } from './SaveStore';
