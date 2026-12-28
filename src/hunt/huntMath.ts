// Pure detector/heat math — no Three.js, no timers, no randomness. Mirrors
// the reference prototype's cold-to-hot feel: heat rises as the buried
// treasure gets closer, driving the word shown, the beep cadence and the
// detector-ring colour/frequency.

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** "far" is 1.25x the distance the treasure was buried at, so heat starts near 0. */
export function farFromBuryDistance(initialDistanceM: number): number {
  return initialDistanceM * 1.25;
}

export function heatFromDistance(distanceM: number, farM: number): number {
  if (farM <= 0) return 1;
  return clamp01(1 - distanceM / farM);
}

export type HeatWord = 'Cold' | 'Cool' | 'Warm' | 'Hot' | 'Very hot!';

export function heatWord(heat: number): HeatWord {
  if (heat < 0.3) return 'Cold';
  if (heat < 0.5) return 'Cool';
  if (heat < 0.7) return 'Warm';
  if (heat < 0.85) return 'Hot';
  return 'Very hot!';
}

/** Beep cadence speeds up from ~1.1s cold to ~0.14s at heat 1. */
export function beepIntervalMs(heat: number): number {
  return 1100 - heat * 960;
}

/** Detector tone pitch rises with heat. */
export function detectorToneFrequencyHz(heat: number): number {
  return 420 + heat * 620;
}

export type Trend = 'closer' | 'away' | null;

export interface TrendState {
  trend: Trend;
  refDistanceM: number;
  refAtMs: number;
}

/**
 * Updates the "Getting closer" / "Going away" hint at most every `intervalMs`,
 * and only when the distance moved more than `thresholdM` since the last check.
 */
export function updateTrend(
  prev: TrendState,
  distanceM: number,
  nowMs: number,
  intervalMs = 700,
  thresholdM = 0.8,
): TrendState {
  if (nowMs - prev.refAtMs <= intervalMs) return prev;
  let trend = prev.trend;
  if (distanceM < prev.refDistanceM - thresholdM) trend = 'closer';
  else if (distanceM > prev.refDistanceM + thresholdM) trend = 'away';
  return { trend, refDistanceM: distanceM, refAtMs: nowMs };
}

export type PlayMode = 'joystick' | 'walk';

export interface DigRadiusConfig {
  digRadiusJoystickM: number;
  digRadiusWalkM: { min: number; max: number };
}

export function digRadiusForMode(mode: PlayMode, gpsAccuracyM: number, config: DigRadiusConfig): number {
  if (mode === 'joystick') return config.digRadiusJoystickM;
  return Math.min(config.digRadiusWalkM.max, Math.max(config.digRadiusWalkM.min, gpsAccuracyM));
}
