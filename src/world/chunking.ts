// Chunk grid in local metres. Chunks are ~100m squares, keyed by integer
// grid coordinates. Pure logic, no rendering: decides which chunks should be
// loaded/unloaded for a given player position and load radius.
import { WORLD_CONFIG } from '../config/gameConfig';

export const CHUNK_SIZE_M = WORLD_CONFIG.chunkSizeM;
export const LOAD_RADIUS_M = WORLD_CONFIG.loadRadiusM;

export interface ChunkKey {
  cx: number;
  cy: number;
}

export function chunkKeyToId(k: ChunkKey): string {
  return `${k.cx},${k.cy}`;
}

export function worldToChunk(x: number, y: number): ChunkKey {
  return {
    cx: Math.floor(x / CHUNK_SIZE_M),
    cy: Math.floor(y / CHUNK_SIZE_M),
  };
}

export function chunkCenter(k: ChunkKey): { x: number; y: number } {
  return {
    x: (k.cx + 0.5) * CHUNK_SIZE_M,
    y: (k.cy + 0.5) * CHUNK_SIZE_M,
  };
}

/** Chunks that should be loaded around a player position, nearest first. */
export function chunksInRadius(
  playerX: number,
  playerY: number,
  radiusM: number = LOAD_RADIUS_M,
): ChunkKey[] {
  const center = worldToChunk(playerX, playerY);
  const reach = Math.ceil(radiusM / CHUNK_SIZE_M) + 1;
  const result: Array<ChunkKey & { d: number }> = [];
  for (let dx = -reach; dx <= reach; dx++) {
    for (let dy = -reach; dy <= reach; dy++) {
      const k = { cx: center.cx + dx, cy: center.cy + dy };
      const c = chunkCenter(k);
      const d = Math.hypot(c.x - playerX, c.y - playerY);
      if (d <= radiusM + CHUNK_SIZE_M * 0.75) {
        result.push({ ...k, d });
      }
    }
  }
  result.sort((a, b) => a.d - b.d);
  return result.map(({ cx, cy }) => ({ cx, cy }));
}

/**
 * Given currently loaded chunk ids and the set that should be loaded,
 * compute which to load and which to unload (free memory for).
 */
export function diffChunks(
  loadedIds: ReadonlySet<string>,
  wanted: ChunkKey[],
): { toLoad: ChunkKey[]; toUnload: string[] } {
  const wantedIds = new Set(wanted.map(chunkKeyToId));
  const toLoad = wanted.filter((k) => !loadedIds.has(chunkKeyToId(k)));
  const toUnload = [...loadedIds].filter((id) => !wantedIds.has(id));
  return { toLoad, toUnload };
}
