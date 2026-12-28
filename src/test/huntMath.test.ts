import { describe, expect, it } from 'vitest';
import {
  beepIntervalMs,
  detectorToneFrequencyHz,
  digRadiusForMode,
  farFromBuryDistance,
  heatFromDistance,
  heatWord,
  updateTrend,
} from '../hunt/huntMath';

describe('heatFromDistance / farFromBuryDistance', () => {
  it('starts low (not zero) heat right after burying, since far is 1.25x the bury distance', () => {
    const far = farFromBuryDistance(80);
    expect(heatFromDistance(80, far)).toBeCloseTo(0.2, 5);
  });

  it('reaches 1 once distance hits 0', () => {
    expect(heatFromDistance(0, 100)).toBe(1);
  });

  it('clamps to [0, 1]', () => {
    expect(heatFromDistance(200, 100)).toBe(0);
    expect(heatFromDistance(-10, 100)).toBe(1);
  });
});

describe('heatWord', () => {
  it('maps heat bands to words', () => {
    expect(heatWord(0)).toBe('Cold');
    expect(heatWord(0.4)).toBe('Cool');
    expect(heatWord(0.6)).toBe('Warm');
    expect(heatWord(0.8)).toBe('Hot');
    expect(heatWord(0.95)).toBe('Very hot!');
  });
});

describe('beepIntervalMs / detectorToneFrequencyHz', () => {
  it('speeds up and rises in pitch as heat increases', () => {
    expect(beepIntervalMs(0)).toBe(1100);
    expect(beepIntervalMs(1)).toBe(140);
    expect(detectorToneFrequencyHz(0)).toBe(420);
    expect(detectorToneFrequencyHz(1)).toBe(1040);
  });
});

describe('updateTrend', () => {
  it('does nothing before the interval elapses', () => {
    const prev = { trend: null, refDistanceM: 50, refAtMs: 1000 };
    const next = updateTrend(prev, 10, 1200);
    expect(next).toBe(prev);
  });

  it('flags "closer" once distance drops enough after the interval', () => {
    const prev = { trend: null, refDistanceM: 50, refAtMs: 1000 };
    const next = updateTrend(prev, 40, 1800);
    expect(next.trend).toBe('closer');
    expect(next.refDistanceM).toBe(40);
  });

  it('flags "away" once distance grows enough after the interval', () => {
    const prev = { trend: 'closer' as const, refDistanceM: 40, refAtMs: 1000 };
    const next = updateTrend(prev, 45, 1800);
    expect(next.trend).toBe('away');
  });

  it('keeps the previous trend when the change is within the threshold', () => {
    const prev = { trend: 'closer' as const, refDistanceM: 40, refAtMs: 1000 };
    const next = updateTrend(prev, 40.3, 1800);
    expect(next.trend).toBe('closer');
  });
});

describe('digRadiusForMode', () => {
  const config = { digRadiusJoystickM: 4, digRadiusWalkM: { min: 8, max: 15 } };

  it('uses the fixed joystick radius regardless of accuracy', () => {
    expect(digRadiusForMode('joystick', 50, config)).toBe(4);
  });

  it('clamps GPS accuracy into the walk range', () => {
    expect(digRadiusForMode('walk', 3, config)).toBe(8);
    expect(digRadiusForMode('walk', 30, config)).toBe(15);
    expect(digRadiusForMode('walk', 10, config)).toBe(10);
  });
});
