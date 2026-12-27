// Sutherland-Hodgman polygon clipping against an axis-aligned rectangle.
// Large real-world polygons (landcover/park/water features are often huge —
// OpenMapTiles draws one landcover shape for a whole region) must be cut
// down to the chunk that's rendering them, or a single chunk ends up
// rendering a shape many times its own size, dwarfing everything near the
// player. Pure geometry, no Three.js.
export function clipRingToRect(
  ring: readonly [number, number][],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): [number, number][] {
  let output = ring as [number, number][];
  output = clipEdge(output, (p) => p[0] >= x0, (a, b) => intersectX(a, b, x0));
  output = clipEdge(output, (p) => p[0] <= x1, (a, b) => intersectX(a, b, x1));
  output = clipEdge(output, (p) => p[1] >= y0, (a, b) => intersectY(a, b, y0));
  output = clipEdge(output, (p) => p[1] <= y1, (a, b) => intersectY(a, b, y1));
  return output;
}

function intersectX(a: [number, number], b: [number, number], x: number): [number, number] {
  const t = (x - a[0]) / (b[0] - a[0]);
  return [x, a[1] + t * (b[1] - a[1])];
}

function intersectY(a: [number, number], b: [number, number], y: number): [number, number] {
  const t = (y - a[1]) / (b[1] - a[1]);
  return [a[0] + t * (b[0] - a[0]), y];
}

function clipEdge(
  points: [number, number][],
  inside: (p: [number, number]) => boolean,
  intersect: (a: [number, number], b: [number, number]) => [number, number],
): [number, number][] {
  if (points.length === 0) return points;
  const out: [number, number][] = [];
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const prev = points[(i - 1 + points.length) % points.length];
    const currIn = inside(curr);
    const prevIn = inside(prev);
    if (currIn) {
      if (!prevIn) out.push(intersect(prev, curr));
      out.push(curr);
    } else if (prevIn) {
      out.push(intersect(prev, curr));
    }
  }
  return out;
}

/** Does this ring's bounding box touch the given rectangle at all? */
export function ringBBoxIntersectsRect(
  ring: readonly [number, number][],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): boolean {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of ring) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return minX <= x1 && maxX >= x0 && minY <= y1 && maxY >= y0;
}
