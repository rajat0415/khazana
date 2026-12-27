import { describe, expect, it } from 'vitest';
import {
  cameraOffsetFor,
  clampPitch,
  clampZoom,
  collideCameraAgainstBuildings,
  effectiveYaw,
  rotateStickByYaw,
} from '../camera/cameraMath';

const DISTANCES = { overShoulderDistanceM: 1.5, firstPersonEyeHeightM: 1.6, birdsEyeHeightM: 40 };

describe('effectiveYaw', () => {
  it('adds the orbit offset to the player heading', () => {
    expect(effectiveYaw(0.5, 0.2)).toBeCloseTo(0.7);
  });
});

describe('clampZoom / clampPitch', () => {
  it('keeps zoom within range', () => {
    expect(clampZoom(20, 1.8, 9)).toBe(9);
    expect(clampZoom(0.1, 1.8, 9)).toBe(1.8);
    expect(clampZoom(4, 1.8, 9)).toBe(4);
  });

  it('keeps pitch within its limit', () => {
    expect(clampPitch(5)).toBe(0.9);
    expect(clampPitch(-5)).toBe(-0.9);
    expect(clampPitch(0.3)).toBe(0.3);
  });
});

describe('cameraOffsetFor', () => {
  it('places the third-person camera behind the player, at the given zoom distance', () => {
    const offset = cameraOffsetFor('third', 0, 0, 1.7, DISTANCES, 4);
    // yaw 0 = facing north (+y); camera sits behind, i.e. south (-y).
    expect(offset.dx).toBeCloseTo(0);
    expect(offset.dy).toBeCloseTo(-4);
  });

  it('places the first-person camera at eye height, slightly ahead of the player', () => {
    const offset = cameraOffsetFor('first', 0, 0, 1.7, DISTANCES, 4);
    expect(offset.heightM).toBeCloseTo(1.6);
    expect(offset.dy).toBeGreaterThan(0);
  });

  it("places the bird's-eye camera high above the player", () => {
    const offset = cameraOffsetFor('birdsEye', 0, 0, 1.7, DISTANCES, 4);
    expect(offset.heightM).toBeCloseTo(40);
  });

  it('rotates the offset with yaw', () => {
    const facingEast = cameraOffsetFor('third', Math.PI / 2, 0, 1.7, DISTANCES, 4);
    expect(facingEast.dx).toBeCloseTo(-4, 5);
    expect(facingEast.dy).toBeCloseTo(0, 5);
  });
});

describe('rotateStickByYaw', () => {
  it('leaves input unrotated at yaw 0', () => {
    const [x, y] = rotateStickByYaw(0.3, 0.7, 0);
    expect(x).toBeCloseTo(0.3);
    expect(y).toBeCloseTo(0.7);
  });

  it('rotates "forward" to face east when yaw is a quarter turn', () => {
    const [x, y] = rotateStickByYaw(0, 1, Math.PI / 2);
    expect(x).toBeCloseTo(1, 5);
    expect(y).toBeCloseTo(0, 5);
  });
});

describe('collideCameraAgainstBuildings', () => {
  const building: [number, number][] = [
    [8, -5],
    [12, -5],
    [12, 5],
    [8, 5],
  ];

  it('pulls the camera back in front of a building it would land inside', () => {
    const result = collideCameraAgainstBuildings(0, 0, 20, 0, [building]);
    expect(result.x).toBeLessThan(8);
    expect(result.x).toBeGreaterThan(0);
  });

  it('leaves the camera untouched when nothing is in the way', () => {
    const result = collideCameraAgainstBuildings(0, 0, -4, 0, [building]);
    expect(result).toEqual({ x: -4, y: 0 });
  });

  it('ignores a footprint that already encloses the player (e.g. standing under a raised structure)', () => {
    const enclosing: [number, number][] = [
      [-50, -50],
      [50, -50],
      [50, 50],
      [-50, 50],
    ];
    const result = collideCameraAgainstBuildings(0, 0, 0, -4, [enclosing]);
    expect(result).toEqual({ x: 0, y: -4 });
  });
});
