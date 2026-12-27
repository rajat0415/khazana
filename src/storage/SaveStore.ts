// Save/score/progress persistence behind one small interface. Today it's
// backed by localStorage (localSaveStore.ts). A Supabase-backed store can
// replace it later — login, leaderboards — without game code changing.
export interface SavedProgress {
  points: number;
  finds: number;
  itemCounts: Record<number, number>;
  cameraMode?: string;
  character?: string;
}

export interface SaveStore {
  load(): SavedProgress;
  save(progress: SavedProgress): void;
}

export const EMPTY_PROGRESS: SavedProgress = { points: 0, finds: 0, itemCounts: {} };
