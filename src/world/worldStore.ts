// Holds currently-loaded chunk geometry, keyed by chunk id. The WorldManager
// is the only writer; rendering reads from here.
import { create } from 'zustand';
import type { ChunkData } from './types';

export interface WorldState {
  chunks: Record<string, ChunkData>;
  upsertChunk: (chunk: ChunkData) => void;
  removeChunk: (id: string) => void;
}

export const useWorldStore = create<WorldState>((set) => ({
  chunks: {},
  upsertChunk: (chunk) =>
    set((s) => ({ chunks: { ...s.chunks, [chunk.id]: chunk } })),
  removeChunk: (id) =>
    set((s) => {
      if (!(id in s.chunks)) return s;
      const next = { ...s.chunks };
      delete next[id];
      return { chunks: next };
    }),
}));
