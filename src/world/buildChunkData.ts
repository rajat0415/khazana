// Turns decoded tile features (lng/lat) into a chunk's local-metre game
// geometry. Pure function — easy to unit test with synthetic features,
// no network or worker involved.
import type { DecodedFeature } from './decode';
import { toLocal, type LatLng } from './geo';
import { CHUNK_SIZE_M, type ChunkKey, chunkKeyToId } from './chunking';
import { resolveBuildingHeight, resolveRoadWidth, colorSeed, seededTreeFillForChunk } from './geometryBuild';
import { pointInPolygon, distanceToPolyline } from './collision';
import { clipRingToRect, ringBBoxIntersectsRect } from './polygonClip';
import type { AreaData, BuildingData, ChunkData, RoadClass, RoadSegmentData, TreeData } from './types';

const MAJOR_CLASSES = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'rail']);
const PATH_LIKE_CLASSES = new Set(['path', 'pedestrian', 'track']);
const GREEN_LANDCOVER_CLASSES = new Set(['wood', 'grass']);

function roadClassOf(cls: string): RoadClass | null {
  if (MAJOR_CLASSES.has(cls)) return 'major';
  if (['minor', 'service', 'path', 'pedestrian', 'track'].includes(cls)) return 'minor';
  return null;
}

function toLocalRing(origin: LatLng, ring: [number, number][]): [number, number][] {
  return ring.map(([lng, lat]) => {
    const p = toLocal(origin, { lat, lng });
    return [p.x, p.y] as [number, number];
  });
}

function withinChunk(k: ChunkKey, x: number, y: number): boolean {
  const x0 = k.cx * CHUNK_SIZE_M;
  const y0 = k.cy * CHUNK_SIZE_M;
  return x >= x0 && x < x0 + CHUNK_SIZE_M && y >= y0 && y < y0 + CHUNK_SIZE_M;
}

/**
 * Area features (water/park/landcover) are often huge in real OSM data —
 * OpenMapTiles commonly draws one landcover shape for a whole region. If we
 * owned the whole feature by whichever chunk holds its first vertex (like
 * buildings/roads do), that one chunk would render a shape many times its
 * own size, dwarfing everything near the player. Instead: every chunk whose
 * area the ring actually overlaps gets its own clipped slice, so a big park
 * shows up correctly-sized in each chunk it really covers, without
 * duplicating geometry (each chunk only gets the sliver that's its own).
 */
function clipAreaToChunk(
  key: ChunkKey,
  ring: readonly [number, number][],
  holes: readonly [number, number][][],
): { ring: [number, number][]; holes: [number, number][][] } | null {
  const x0 = key.cx * CHUNK_SIZE_M;
  const y0 = key.cy * CHUNK_SIZE_M;
  const x1 = x0 + CHUNK_SIZE_M;
  const y1 = y0 + CHUNK_SIZE_M;
  if (!ringBBoxIntersectsRect(ring, x0, y0, x1, y1)) return null;

  const clippedRing = clipRingToRect(ring, x0, y0, x1, y1);
  if (clippedRing.length < 3) return null;

  const clippedHoles = holes
    .filter((h) => ringBBoxIntersectsRect(h, x0, y0, x1, y1))
    .map((h) => clipRingToRect(h, x0, y0, x1, y1))
    .filter((h) => h.length >= 3);

  return { ring: clippedRing, holes: clippedHoles };
}

export function buildChunkData(features: DecodedFeature[], origin: LatLng, key: ChunkKey): ChunkData {
  const buildings: BuildingData[] = [];
  const roads: RoadSegmentData[] = [];
  const areas: AreaData[] = [];

  for (const f of features) {
    if (f.rings.length === 0 || f.rings[0].length === 0) continue;
    const localRings = f.rings.map((r) => toLocalRing(origin, r));

    const isArea =
      f.geomType === 3 &&
      (f.layer === 'water' ||
        f.layer === 'park' ||
        (f.layer === 'landcover' && GREEN_LANDCOVER_CLASSES.has(String(f.properties.class ?? ''))));

    if (isArea) {
      const clipped = clipAreaToChunk(key, localRings[0], localRings.slice(1));
      if (!clipped) continue;
      areas.push({
        ring: clipped.ring,
        holes: clipped.holes,
        kind: f.layer === 'water' ? 'water' : 'green',
      });
      continue;
    }

    // Buildings and roads are normally small next to a 100m chunk, so
    // simple first-vertex ownership (no clipping) is fine for them.
    const [firstX, firstY] = localRings[0][0];
    if (!withinChunk(key, firstX, firstY)) continue;

    if (f.layer === 'building' && f.geomType === 3) {
      const footprint = localRings[0];
      const holes = localRings.slice(1);
      const renderHeight = Number(f.properties.render_height) || undefined;
      const heightM = resolveBuildingHeight(renderHeight, firstX, firstY);
      const renderMinHeight = Number(f.properties.render_min_height) || 0;
      buildings.push({
        footprint,
        holes,
        heightM,
        baseM: renderMinHeight,
        seed: colorSeed(firstX, firstY),
      });
    } else if (f.layer === 'transportation' && f.geomType === 2) {
      const cls = String(f.properties.class ?? '');
      const roadClass = roadClassOf(cls);
      if (!roadClass) continue;
      for (const line of localRings) {
        roads.push({
          points: line,
          cls: roadClass,
          widthM: resolveRoadWidth(roadClass, PATH_LIKE_CLASSES.has(cls), cls),
        });
      }
    }
  }

  const sparse = buildings.length === 0 && roads.length === 0;
  const trees = buildTreesForChunk(key, buildings, roads, areas, sparse);

  return { id: chunkKeyToId(key), cx: key.cx, cy: key.cy, buildings, roads, areas, trees, sparse };
}

function buildTreesForChunk(
  key: ChunkKey,
  buildings: BuildingData[],
  roads: RoadSegmentData[],
  areas: AreaData[],
  sparse: boolean,
): TreeData[] {
  const x0 = key.cx * CHUNK_SIZE_M;
  const y0 = key.cy * CHUNK_SIZE_M;
  const greenAreas = areas.filter((a) => a.kind === 'green');
  const waterAreas = areas.filter((a) => a.kind === 'water');

  const isBlocked = (x: number, y: number): boolean => {
    if (buildings.some((b) => pointInPolygon(b.footprint, x, y))) return true;
    if (waterAreas.some((a) => pointInPolygon(a.ring, x, y))) return true;
    if (roads.some((r) => distanceToPolyline(r.points, x, y) < r.widthM / 2 + 1)) return true;
    return false;
  };

  if (greenAreas.length > 0) {
    return seededTreeFillForChunk(x0, y0, CHUNK_SIZE_M, 9, (x, y) => {
      const inGreen = greenAreas.some((a) => pointInPolygon(a.ring, x, y));
      return !inGreen || isBlocked(x, y);
    });
  }

  if (sparse) {
    return seededTreeFillForChunk(x0, y0, CHUNK_SIZE_M, 14, isBlocked);
  }

  return [];
}
