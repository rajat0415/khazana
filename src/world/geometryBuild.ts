// Pure generation rules, independent of tile decoding, so they're easy to
// unit test: building heights, road widths, seeded tree fill for sparse
// chunks. Given the same seed these always produce the same result, so the
// same place looks the same on every visit and every phone.
import { seededInt, seededRandom } from './rng';
import { BUILDING_CONFIG } from '../config/gameConfig';
import type { RoadClass, TreeData } from './types';

export const FLOOR_HEIGHT_M = BUILDING_CONFIG.floorHeightM;
export const MIN_FLOORS = BUILDING_CONFIG.minFloors;
export const MAX_FLOORS = BUILDING_CONFIG.maxFloors;

/**
 * OpenMapTiles emits render_height = 5 as its own fallback when OSM has no
 * height/building:levels tag for a feature — it's not a real measurement.
 * Treat it the same as "missing" so we don't flatten every unmapped
 * building to exactly 5m.
 */
const DEFAULT_SENTINEL_HEIGHT_M = 5;
const SENTINEL_TOLERANCE_M = 0.05;

/**
 * Resolve a building's height in metres. Uses render_height from the tile
 * when present, plausible, and not OpenMapTiles' own unknown-height
 * default; otherwise falls back to a seeded 2-5 floor building so skylines
 * still vary realistically without mapped data.
 */
export function resolveBuildingHeight(
  renderHeightM: number | undefined,
  seedX: number,
  seedY: number,
): number {
  const isSentinelDefault =
    renderHeightM !== undefined && Math.abs(renderHeightM - DEFAULT_SENTINEL_HEIGHT_M) < SENTINEL_TOLERANCE_M;
  if (renderHeightM && renderHeightM > 1 && renderHeightM < 300 && !isSentinelDefault) {
    return renderHeightM;
  }
  const floors = seededInt(seedX, seedY, 11, MIN_FLOORS, MAX_FLOORS + 1);
  return floors * FLOOR_HEIGHT_M;
}

const ROAD_WIDTH_M: Record<RoadClass, number> = {
  major: 11,
  minor: 6,
};

/** Real-world-ish widths by OSM/OpenMapTiles road class, carriageway only. */
const ROAD_WIDTH_BY_RAW_CLASS: Record<string, number> = {
  motorway: 15,
  trunk: 13,
  primary: 11,
  secondary: 9,
  tertiary: 7,
  rail: 4,
  minor: 6,
  service: 4,
  path: 2.5,
  pedestrian: 3,
  track: 2.5,
};

export function resolveRoadWidth(cls: RoadClass, mapTagIsPathLike: boolean, rawClass?: string): number {
  if (rawClass && rawClass in ROAD_WIDTH_BY_RAW_CLASS) {
    return ROAD_WIDTH_BY_RAW_CLASS[rawClass];
  }
  const base = ROAD_WIDTH_M[cls];
  return mapTagIsPathLike ? base * 0.45 : base;
}

/**
 * Seeded fill of trees across a chunk's open ground (no mapped building,
 * road or water there) so empty areas with little map data still feel like
 * a place rather than a void. Never invents buildings — only trees/ground
 * dressing.
 */
export function seededTreeFillForChunk(
  chunkX0: number,
  chunkY0: number,
  chunkSizeM: number,
  spacingM: number,
  isBlocked: (x: number, y: number) => boolean,
): TreeData[] {
  const trees: TreeData[] = [];
  const cellsPerSide = Math.floor(chunkSizeM / spacingM);
  for (let i = 0; i < cellsPerSide; i++) {
    for (let j = 0; j < cellsPerSide; j++) {
      const gx = Math.floor(chunkX0 / spacingM) + i;
      const gy = Math.floor(chunkY0 / spacingM) + j;
      const jitterX = seededRandom(gx, gy, 21) - 0.5;
      const jitterY = seededRandom(gx, gy, 22) - 0.5;
      const x = (gx + 0.5 + jitterX) * spacingM;
      const y = (gy + 0.5 + jitterY) * spacingM;
      const chance = seededRandom(gx, gy, 23);
      if (chance < 0.4 && !isBlocked(x, y)) {
        trees.push({ x, y, scale: 0.7 + seededRandom(gx, gy, 24) * 0.8 });
      }
    }
  }
  return trees;
}

/** A building/tree's own colour seed, stable per position. */
export function colorSeed(x: number, y: number): number {
  return Math.floor(seededRandom(Math.round(x), Math.round(y), 31) * 1_000_000);
}
