// A vector-tile Polygon feature can hold a MultiPolygon: several separate
// outer rings, each possibly with its own hole rings, all flattened into one
// list of rings by loadGeometry(). classifyRings groups them back into
// polygons using the MVT winding-order convention (outer and hole rings wind
// opposite ways) — the standard algorithm from mapbox-gl-js. Skipping this
// and using only the first ring (as if every feature were one simple
// polygon) silently drops every other building/lake/park in a MultiPolygon.
export interface RingPoint {
  x: number;
  y: number;
}

export function signedRingArea(ring: readonly RingPoint[]): number {
  let sum = 0;
  for (let i = 0, len = ring.length, j = len - 1; i < len; j = i++) {
    sum += (ring[i].x - ring[j].x) * (ring[j].y + ring[i].y);
  }
  return sum;
}

/** Groups flat rings into polygons: each polygon is [outerRing, ...holeRings]. */
export function classifyRings<T extends RingPoint>(rings: readonly T[][]): T[][][] {
  if (rings.length <= 1) return rings.length === 1 ? [[rings[0]]] : [];

  const polygons: T[][][] = [];
  let polygon: T[][] | undefined;
  let outerIsCcw: boolean | undefined;

  for (const ring of rings) {
    const area = signedRingArea(ring);
    if (area === 0) continue;
    const isCcw = area < 0;
    if (outerIsCcw === undefined) outerIsCcw = isCcw;
    if (outerIsCcw === isCcw) {
      if (polygon) polygons.push(polygon);
      polygon = [ring];
    } else {
      polygon?.push(ring);
    }
  }
  if (polygon) polygons.push(polygon);
  return polygons;
}
