// Pure joystick-to-movement math. Stick vector is world-space-relative
// (x = east, y = north), independent of any rendering. Testable without
// React or Three.
export interface MoveResult {
  dx: number;
  dy: number;
  moving: boolean;
  /** Radians, 0 = north, increasing clockwise. Present only while moving. */
  heading?: number;
}

const DEAD_ZONE = 0.08;

export function computeJoystickMove(
  stickX: number,
  stickY: number,
  speedMS: number,
  dtSeconds: number,
): MoveResult {
  const magnitude = Math.hypot(stickX, stickY);
  if (magnitude < DEAD_ZONE) {
    return { dx: 0, dy: 0, moving: false };
  }
  const clamped = Math.min(1, magnitude);
  const nx = stickX / magnitude;
  const ny = stickY / magnitude;
  const dist = speedMS * dtSeconds * clamped;
  return {
    dx: nx * dist,
    dy: ny * dist,
    moving: true,
    heading: Math.atan2(nx, ny),
  };
}
