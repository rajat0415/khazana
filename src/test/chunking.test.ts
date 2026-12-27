import { describe, expect, it } from 'vitest';
import {
  worldToChunk,
  chunkKeyToId,
  chunksInRadius,
  diffChunks,
  CHUNK_SIZE_M,
} from '../world/chunking';

describe('chunking', () => {
  it('maps world position to the right chunk grid cell', () => {
    expect(worldToChunk(0, 0)).toEqual({ cx: 0, cy: 0 });
    expect(worldToChunk(CHUNK_SIZE_M + 1, 0)).toEqual({ cx: 1, cy: 0 });
    expect(worldToChunk(-1, 0)).toEqual({ cx: -1, cy: 0 });
  });

  it('chunksInRadius returns the chunk the player is standing in', () => {
    const list = chunksInRadius(10, 10, 50);
    expect(list.some((k) => k.cx === 0 && k.cy === 0)).toBe(true);
  });

  it('chunksInRadius only returns chunks whose centre is within radius (+ margin)', () => {
    const radius = 150;
    const list = chunksInRadius(0, 0, radius);
    for (const k of list) {
      const cx = (k.cx + 0.5) * CHUNK_SIZE_M;
      const cy = (k.cy + 0.5) * CHUNK_SIZE_M;
      expect(Math.hypot(cx, cy)).toBeLessThanOrEqual(radius + CHUNK_SIZE_M);
    }
  });

  it('diffChunks computes load/unload sets correctly', () => {
    const loaded = new Set(['0,0', '1,0']);
    const wanted = [
      { cx: 0, cy: 0 },
      { cx: 0, cy: 1 },
    ];
    const { toLoad, toUnload } = diffChunks(loaded, wanted);
    expect(toLoad).toEqual([{ cx: 0, cy: 1 }]);
    expect(toUnload).toEqual(['1,0']);
  });

  it('chunkKeyToId is stable and unique per cell', () => {
    expect(chunkKeyToId({ cx: 2, cy: -3 })).toBe('2,-3');
  });
});
