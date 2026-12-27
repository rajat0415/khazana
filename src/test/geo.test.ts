import { describe, expect, it } from 'vitest';
import { toLocal, toLatLng, rebaseOrigin, distance } from '../world/geo';

describe('geo conversion', () => {
  const org = { lat: 12.976528, lng: 77.724763 };

  it('round-trips lat/lng -> local -> lat/lng', () => {
    const p = { lat: 12.9775, lng: 77.7255 };
    const local = toLocal(org, p);
    const back = toLatLng(org, local);
    expect(back.lat).toBeCloseTo(p.lat, 6);
    expect(back.lng).toBeCloseTo(p.lng, 6);
  });

  it('origin maps to (0, 0)', () => {
    const local = toLocal(org, org);
    expect(local.x).toBeCloseTo(0, 9);
    expect(local.y).toBeCloseTo(0, 9);
  });

  it('moving north increases y, moving east increases x', () => {
    const north = toLocal(org, { lat: org.lat + 0.001, lng: org.lng });
    const east = toLocal(org, { lat: org.lat, lng: org.lng + 0.001 });
    expect(north.y).toBeGreaterThan(0);
    expect(Math.abs(north.x)).toBeLessThan(1e-6);
    expect(east.x).toBeGreaterThan(0);
    expect(Math.abs(east.y)).toBeLessThan(1e-6);
  });

  it('rebaseOrigin preserves the real-world position', () => {
    const playerLocal = { x: 120, y: -40 };
    const realWorld = toLatLng(org, playerLocal);
    const newOrg = { lat: org.lat + 0.01, lng: org.lng + 0.01 };
    const rebased = rebaseOrigin(org, newOrg, playerLocal);
    const realWorldAfter = toLatLng(newOrg, rebased);
    expect(realWorldAfter.lat).toBeCloseTo(realWorld.lat, 6);
    expect(realWorldAfter.lng).toBeCloseTo(realWorld.lng, 6);
  });

  it('distance is symmetric euclidean distance', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBeCloseTo(5, 9);
  });
});
