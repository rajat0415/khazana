import { describe, expect, it } from 'vitest';
import { classifyRings, signedRingArea } from '../world/ringClassify';

// Clockwise square (outer, per MVT convention: area > 0 in y-down pixel space
// means... we just need two rings with opposite winding to form outer+hole).
const outerA = [
  { x: 0, y: 0 },
  { x: 0, y: 10 },
  { x: 10, y: 10 },
  { x: 10, y: 0 },
];
// Same vertex order as outerA but winds the other way for this shape/formula.
const holeA = [
  { x: 2, y: 2 },
  { x: 6, y: 2 },
  { x: 6, y: 6 },
  { x: 2, y: 6 },
];

const outerB = [
  { x: 20, y: 0 },
  { x: 20, y: 5 },
  { x: 25, y: 5 },
  { x: 25, y: 0 },
];

describe('classifyRings', () => {
  it('keeps a single simple polygon as one group', () => {
    const polygons = classifyRings([outerA]);
    expect(polygons).toHaveLength(1);
    expect(polygons[0]).toHaveLength(1);
  });

  it('groups a hole with its outer ring', () => {
    // Ensure outerA and holeA actually wind oppositely for this test's setup.
    const a = signedRingArea(outerA);
    const h = signedRingArea(holeA);
    expect(Math.sign(a)).not.toBe(Math.sign(h));

    const polygons = classifyRings([outerA, holeA]);
    expect(polygons).toHaveLength(1);
    expect(polygons[0]).toHaveLength(2);
  });

  it('splits a MultiPolygon (two separate same-winding outer rings) into two polygons', () => {
    const polygons = classifyRings([outerA, outerB]);
    expect(polygons).toHaveLength(2);
    expect(polygons[0]).toHaveLength(1);
    expect(polygons[1]).toHaveLength(1);
  });

  it('splits a MultiPolygon where one part has a hole', () => {
    const polygons = classifyRings([outerA, holeA, outerB]);
    expect(polygons).toHaveLength(2);
    expect(polygons[0]).toHaveLength(2); // outerA + its hole
    expect(polygons[1]).toHaveLength(1); // outerB alone
  });

  it('returns nothing for an empty ring list', () => {
    expect(classifyRings([])).toHaveLength(0);
  });
});
