import { describe, expect, it } from 'vitest';
import { buildChunkData } from '../world/buildChunkData';
import { toLatLng } from '../world/geo';
import type { DecodedFeature } from '../world/decode';

const origin = { lat: 12.976528, lng: 77.724763 };

function ring(points: [number, number][]): [number, number][] {
  return points.map(([x, y]) => {
    const { lat, lng } = toLatLng(origin, { x, y });
    return [lng, lat] as [number, number];
  });
}

describe('buildChunkData', () => {
  it('places a building footprint that starts inside the chunk, with a height', () => {
    const features: DecodedFeature[] = [
      {
        layer: 'building',
        geomType: 3,
        rings: [ring([[10, 10], [30, 10], [30, 30], [10, 30], [10, 10]])],
        properties: { render_height: 12 },
      },
    ];
    const chunk = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunk.buildings).toHaveLength(1);
    expect(chunk.buildings[0].heightM).toBe(12);
    expect(chunk.buildings[0].footprint).toHaveLength(5);
  });

  it('excludes a building whose first vertex starts in a different chunk', () => {
    const features: DecodedFeature[] = [
      {
        layer: 'building',
        geomType: 3,
        rings: [ring([[150, 10], [170, 10], [170, 30], [150, 30]])],
        properties: {},
      },
    ];
    const chunk = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunk.buildings).toHaveLength(0);
  });

  it('keeps a building with a hole, assigning the footprint and hole separately', () => {
    const features: DecodedFeature[] = [
      {
        layer: 'building',
        geomType: 3,
        rings: [
          ring([[10, 10], [50, 10], [50, 50], [10, 50]]),
          ring([[20, 20], [20, 30], [30, 30], [30, 20]]),
        ],
        properties: { render_height: 8 },
      },
    ];
    const chunk = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunk.buildings).toHaveLength(1);
    expect(chunk.buildings[0].holes).toHaveLength(1);
  });

  it('keeps every polygon of a MultiPolygon, each assigned by its own position (not the first polygon only)', () => {
    // decode.ts now emits one DecodedFeature per polygon after classifyRings,
    // so a MultiPolygon building shows up here as two separate features.
    const features: DecodedFeature[] = [
      {
        layer: 'building',
        geomType: 3,
        rings: [ring([[10, 10], [30, 10], [30, 30], [10, 30]])],
        properties: {},
      },
      {
        layer: 'building',
        geomType: 3,
        rings: [ring([[60, 60], [80, 60], [80, 80], [60, 80]])],
        properties: {},
      },
    ];
    const chunk = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunk.buildings).toHaveLength(2);
  });

  it('keeps a road line and classifies it as major or minor', () => {
    const features: DecodedFeature[] = [
      {
        layer: 'transportation',
        geomType: 2,
        rings: [ring([[5, 5], [95, 5]])],
        properties: { class: 'primary' },
      },
    ];
    const chunk = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunk.roads).toHaveLength(1);
    expect(chunk.roads[0].cls).toBe('major');
  });

  it('clips a huge landcover/park polygon to each chunk it overlaps, instead of rendering it full-size in one chunk', () => {
    // A "park" spanning 5 chunks wide (0..500m). Chunk (0,0) should get only
    // its own 0..100 slice, not the whole 500m-wide shape.
    const features: DecodedFeature[] = [
      {
        layer: 'park',
        geomType: 3,
        rings: [ring([[0, 0], [500, 0], [500, 100], [0, 100]])],
        properties: {},
      },
    ];
    const chunkNear = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunkNear.areas).toHaveLength(1);
    const xs = chunkNear.areas[0].ring.map(([x]) => x);
    expect(Math.max(...xs)).toBeLessThanOrEqual(100.0001);

    const chunkFar = buildChunkData(features, origin, { cx: 3, cy: 0 });
    expect(chunkFar.areas).toHaveLength(1);
    const xsFar = chunkFar.areas[0].ring.map(([x]) => x);
    expect(Math.min(...xsFar)).toBeGreaterThanOrEqual(299.9999);
  });

  it('excludes an area polygon that does not reach this chunk at all', () => {
    const features: DecodedFeature[] = [
      {
        layer: 'water',
        geomType: 3,
        rings: [ring([[1000, 1000], [1100, 1000], [1100, 1100], [1000, 1100]])],
        properties: {},
      },
    ];
    const chunk = buildChunkData(features, origin, { cx: 0, cy: 0 });
    expect(chunk.areas).toHaveLength(0);
  });

  it('is marked sparse and gets seeded trees when there is nothing mapped', () => {
    const chunk = buildChunkData([], origin, { cx: 5, cy: 5 });
    expect(chunk.sparse).toBe(true);
    expect(chunk.buildings).toHaveLength(0);
    expect(chunk.roads).toHaveLength(0);
  });

  it('never invents buildings for a sparse chunk, only trees', () => {
    const chunk = buildChunkData([], origin, { cx: 9, cy: 9 });
    expect(chunk.buildings).toHaveLength(0);
  });

  it('produces the same chunk twice for the same inputs (same place looks the same)', () => {
    const a = buildChunkData([], origin, { cx: 3, cy: 3 });
    const b = buildChunkData([], origin, { cx: 3, cy: 3 });
    expect(a.trees).toEqual(b.trees);
  });
});
