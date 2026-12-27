// Turns decoded tile features (lng/lat) into a chunk's local-metre game
// geometry. Pure function — easy to unit test with synthetic features,
// no network or worker involved.
import type { DecodedFeature } from './decode';
import { toLocal, type LatLng } from './geo';
import { CHUNK_SIZE_M, type ChunkKey, chunkKeyToId } from './chunking';
import { resolveBuildingHeight, resolveRoadWidth, colorSeed, seededTreeFillForChunk } from './geometryBuild';
import { pointInPolygon, distanceToPolyline } from './collision';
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

export function buildChunkData(
  features: DecodedFeature[],
  origin: LatLng,
  key: ChunkKey,
): ChunkData {
  const buildings: BuildingData[] = [];
  const roads: RoadSegmentData[] = [];
  const areas: AreaData[] = [];

  for (const f of features) {
    if (f.rings.length === 0 || f.rings[0].length === 0) continue;
    const localRings = f.rings.map((r) => toLocalRing(origin, r));
    const [firstX, firstY] = localRings[0][0];
    if (!withinChunk(key, firstX, firstY)) continue;

    if (f.layer === 'building' && f.geomType === 3) {
      const footprint = localRings[0];
      const renderHeight = Number(f.properties.render_height) || undefined;
      const heightM = resolveBuildingHeight(renderHeight, firstX, firstY);
      const renderMinHeight = Number(f.properties.render_min_height) || 0;
      buildings.push({
        footprint,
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
          widthM: resolveRoadWidth(roadClass, PATH_LIKE_CLASSES.has(cls)),
        });
      }
    } else if (f.layer === 'water' && f.geomType === 3) {
      areas.push({ ring: localRings[0], kind: 'water' });
    } else if (f.layer === 'park' && f.geomType === 3) {
      areas.push({ ring: localRings[0], kind: 'green' });
    } else if (
      f.layer === 'landcover' &&
      f.geomType === 3 &&
      GREEN_LANDCOVER_CLASSES.has(String(f.properties.class ?? ''))
    ) {
      areas.push({ ring: localRings[0], kind: 'green' });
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
