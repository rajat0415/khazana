import { describe, expect, it } from 'vitest';
import { computeJoystickMove } from '../player/movement';

describe('joystick movement', () => {
  it('does not move within the dead zone', () => {
    const r = computeJoystickMove(0.02, 0.01, 1.4, 0.1);
    expect(r.moving).toBe(false);
    expect(r.dx).toBe(0);
    expect(r.dy).toBe(0);
  });

  it('moves north (+y) when the stick is pushed fully up', () => {
    const r = computeJoystickMove(0, 1, 1.4, 1);
    expect(r.moving).toBe(true);
    expect(r.dy).toBeCloseTo(1.4, 5);
    expect(r.dx).toBeCloseTo(0, 5);
    expect(r.heading).toBeCloseTo(0, 5);
  });

  it('moves east (+x) when the stick is pushed fully right', () => {
    const r = computeJoystickMove(1, 0, 1.4, 1);
    expect(r.dx).toBeCloseTo(1.4, 5);
    expect(r.heading).toBeCloseTo(Math.PI / 2, 5);
  });

  it('clamps speed for a stick pushed beyond the unit circle', () => {
    const full = computeJoystickMove(0, 2, 1.4, 1);
    const unit = computeJoystickMove(0, 1, 1.4, 1);
    expect(full.dy).toBeCloseTo(unit.dy, 5);
  });

  it('scales distance by dt', () => {
    const r = computeJoystickMove(0, 1, 2, 0.5);
    expect(r.dy).toBeCloseTo(1, 5);
  });
});
