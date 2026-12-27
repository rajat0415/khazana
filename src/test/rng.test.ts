import { describe, expect, it } from 'vitest';
import { seededRandom, seededInt } from '../world/rng';
import { resolveBuildingHeight, FLOOR_HEIGHT_M, MIN_FLOORS, MAX_FLOORS } from '../world/geometryBuild';

describe('seeded generation', () => {
  it('is deterministic for the same inputs', () => {
    expect(seededRandom(10, 20, 1)).toBe(seededRandom(10, 20, 1));
    expect(seededInt(5, 5, 2, 0, 10)).toBe(seededInt(5, 5, 2, 0, 10));
  });

  it('differs for different positions (same place looks the same, different places differ)', () => {
    expect(seededRandom(10, 20, 1)).not.toBe(seededRandom(11, 20, 1));
  });

  it('falls back to a seeded 2-5 floor height when render_height is missing', () => {
    const h1 = resolveBuildingHeight(undefined, 100, 200);
    const h2 = resolveBuildingHeight(undefined, 100, 200);
    expect(h1).toBe(h2);
    expect(h1).toBeGreaterThanOrEqual(MIN_FLOORS * FLOOR_HEIGHT_M);
    expect(h1).toBeLessThanOrEqual(MAX_FLOORS * FLOOR_HEIGHT_M);
  });

  it('uses render_height when present and plausible', () => {
    expect(resolveBuildingHeight(18.5, 1, 1)).toBe(18.5);
  });

  it('ignores an implausible render_height and falls back to seeded floors', () => {
    const h = resolveBuildingHeight(0, 1, 1);
    expect(h).toBeGreaterThanOrEqual(MIN_FLOORS * FLOOR_HEIGHT_M);
  });

  it('treats render_height exactly 5 as OpenMapTiles\' unknown-height default, not a real height', () => {
    const h = resolveBuildingHeight(5, 42, 42);
    expect(h).not.toBe(5);
    expect(h).toBeGreaterThanOrEqual(MIN_FLOORS * FLOOR_HEIGHT_M);
    expect(h).toBeLessThanOrEqual(MAX_FLOORS * FLOOR_HEIGHT_M);
  });

  it('still accepts a real height close to but not exactly 5', () => {
    expect(resolveBuildingHeight(5.8, 1, 1)).toBe(5.8);
  });
});
