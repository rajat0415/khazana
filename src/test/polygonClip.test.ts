import { describe, expect, it } from 'vitest';
import { clipRingToRect, ringBBoxIntersectsRect } from '../world/polygonClip';

describe('polygonClip', () => {
  it('leaves a ring already inside the rect unchanged', () => {
    const ring: [number, number][] = [[10, 10], [20, 10], [20, 20], [10, 20]];
    const clipped = clipRingToRect(ring, 0, 0, 100, 100);
    expect(clipped).toHaveLength(4);
  });

  it('clips a ring that extends past one edge of the rect', () => {
    const ring: [number, number][] = [[-50, 10], [50, 10], [50, 50], [-50, 50]];
    const clipped = clipRingToRect(ring, 0, 0, 100, 100);
    const xs = clipped.map(([x]) => x);
    expect(Math.min(...xs)).toBeCloseTo(0, 6);
    expect(Math.max(...xs)).toBeCloseTo(50, 6);
  });

  it('clips a ring far larger than the rect down to just the rect', () => {
    const ring: [number, number][] = [[-1000, -1000], [1000, -1000], [1000, 1000], [-1000, 1000]];
    const clipped = clipRingToRect(ring, 0, 0, 100, 100);
    const xs = clipped.map(([x]) => x);
    const ys = clipped.map(([, y]) => y);
    expect(Math.min(...xs)).toBeCloseTo(0, 6);
    expect(Math.max(...xs)).toBeCloseTo(100, 6);
    expect(Math.min(...ys)).toBeCloseTo(0, 6);
    expect(Math.max(...ys)).toBeCloseTo(100, 6);
  });

  it('clips a ring entirely outside the rect down to nothing', () => {
    const ring: [number, number][] = [[200, 200], [300, 200], [300, 300], [200, 300]];
    const clipped = clipRingToRect(ring, 0, 0, 100, 100);
    expect(clipped.length).toBeLessThan(3);
  });

  it('ringBBoxIntersectsRect is true when the ring reaches the rect', () => {
    expect(ringBBoxIntersectsRect([[50, 50], [150, 150]], 0, 0, 100, 100)).toBe(true);
  });

  it('ringBBoxIntersectsRect is false when the ring is nowhere near the rect', () => {
    expect(ringBBoxIntersectsRect([[500, 500], [600, 600]], 0, 0, 100, 100)).toBe(false);
  });
});
