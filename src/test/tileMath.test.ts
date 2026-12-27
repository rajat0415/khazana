import { describe, expect, it } from 'vitest';
import { lngLatToTile, tilePixelToLngLat, tilesForLngLatBBox } from '../world/tileMath';

describe('tile math', () => {
  it('round-trips lng/lat -> tile+pixel -> lng/lat', () => {
    const z = 14;
    const lng = 77.724763;
    const lat = 12.976528;
    const tile = lngLatToTile(lng, lat, z);
    // Find the pixel within the tile that corresponds to this lng/lat by
    // inverting the same math the worker uses.
    const n = 2 ** z;
    const xGlobal = ((lng + 180) / 360) * n;
    const extent = 4096;
    const px = (xGlobal - tile.x) * extent;
    const back = tilePixelToLngLat(tile, px, 0, extent);
    expect(back.lng).toBeCloseTo(lng, 2);
  });

  it('tilesForLngLatBBox includes the tile containing the centre point', () => {
    const z = 14;
    const centre = lngLatToTile(77.724763, 12.976528, z);
    const tiles = tilesForLngLatBBox(77.72, 12.97, 77.73, 12.98, z);
    expect(tiles.some((t) => t.x === centre.x && t.y === centre.y)).toBe(true);
  });
});
