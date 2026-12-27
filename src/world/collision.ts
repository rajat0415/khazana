// Pure 2D geometry helpers (local metres) used for tree placement, treasure
// placement rules and later player/camera collision.
export function pointInPolygon(ring: readonly [number, number][], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function distanceToSegment(
  x: number,
  y: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lenSq)) : 0;
  const px = x1 + dx * t;
  const py = y1 + dy * t;
  return Math.hypot(x - px, y - py);
}

export function distanceToPolyline(
  points: readonly [number, number][],
  x: number,
  y: number,
): number {
  let min = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    min = Math.min(min, distanceToSegment(x, y, x1, y1, x2, y2));
  }
  return min;
}
