// Slippy-map tile math (OpenMapTiles schema). Pure functions, testable.
export interface TileXYZ {
  z: number;
  x: number;
  y: number;
}

export function lngLatToTile(lng: number, lat: number, z: number): TileXYZ {
  const latRad = (lat * Math.PI) / 180;
  const n = 2 ** z;
  const x = Math.floor(((lng + 180) / 360) * n);
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n,
  );
  return { z, x: clampTile(x, n), y: clampTile(y, n) };
}

function clampTile(v: number, n: number): number {
  return Math.max(0, Math.min(n - 1, v));
}

/** Longitude for a fractional global tile-x at zoom z (continuous, not just tile edges). */
export function lonAtGlobalX(xGlobal: number, z: number): number {
  const n = 2 ** z;
  return (xGlobal / n) * 360 - 180;
}

/** Latitude for a fractional global tile-y at zoom z (inverse Web Mercator). */
export function latAtGlobalY(yGlobal: number, z: number): number {
  const n = 2 ** z;
  const yy = Math.PI - (2 * Math.PI * yGlobal) / n;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(yy) - Math.exp(-yy)));
}

export function tileToLngLatBounds(t: TileXYZ): { west: number; east: number; north: number; south: number } {
  return {
    west: lonAtGlobalX(t.x, t.z),
    east: lonAtGlobalX(t.x + 1, t.z),
    north: latAtGlobalY(t.y, t.z),
    south: latAtGlobalY(t.y + 1, t.z),
  };
}

/** Convert a tile-local pixel (0..extent) to lng/lat, accounting for Mercator curvature. */
export function tilePixelToLngLat(
  t: TileXYZ,
  px: number,
  py: number,
  extent: number,
): { lng: number; lat: number } {
  const xGlobal = t.x + px / extent;
  const yGlobal = t.y + py / extent;
  return { lng: lonAtGlobalX(xGlobal, t.z), lat: latAtGlobalY(yGlobal, t.z) };
}

/** All tiles at zoom z whose bounds overlap the given lng/lat bbox. */
export function tilesForLngLatBBox(
  west: number,
  south: number,
  east: number,
  north: number,
  z: number,
): TileXYZ[] {
  const nw = lngLatToTile(west, north, z);
  const se = lngLatToTile(east, south, z);
  const tiles: TileXYZ[] = [];
  for (let x = nw.x; x <= se.x; x++) {
    for (let y = nw.y; y <= se.y; y++) {
      tiles.push({ z, x, y });
    }
  }
  return tiles;
}

/** Tiles covering a lat/lng point plus a metre radius, at a given zoom. */
export function tilesAroundPoint(lng: number, lat: number, z: number, radiusM: number): TileXYZ[] {
  const mPerDeg = 111_320 * Math.cos((lat * Math.PI) / 180);
  const degRadius = radiusM / mPerDeg;
  const tiles = new Map<string, TileXYZ>();
  const corners: Array<[number, number]> = [
    [lng - degRadius, lat - degRadius],
    [lng - degRadius, lat + degRadius],
    [lng + degRadius, lat - degRadius],
    [lng + degRadius, lat + degRadius],
  ];
  const tileCorners = corners.map(([lo, la]) => lngLatToTile(lo, la, z));
  const minX = Math.min(...tileCorners.map((t) => t.x));
  const maxX = Math.max(...tileCorners.map((t) => t.x));
  const minY = Math.min(...tileCorners.map((t) => t.y));
  const maxY = Math.max(...tileCorners.map((t) => t.y));
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      tiles.set(`${x},${y}`, { z, x, y });
    }
  }
  return [...tiles.values()];
}
