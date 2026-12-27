// Pure camera-view math, local metres, no Three.js. CameraRig.tsx converts
// the results of these functions to Three.js scene axes via toThreeXZ.
import { pointInPolygon } from '../world/collision';

export type CameraView = 'third' | 'overShoulder' | 'first' | 'birdsEye';

export const CAMERA_VIEWS: readonly CameraView[] = ['third', 'overShoulder', 'first', 'birdsEye'];

export interface CameraOffset {
  /** Offset from the player's local (x, y), in local metres. */
  dx: number;
  dy: number;
  /** Camera height above ground, metres. */
  heightM: number;
  /** Look-at height above ground, metres (ignored for 'first', which looks along a direction). */
  lookAtHeightM: number;
}

/** The camera orbits at the player's facing heading plus a user-dragged offset. */
export function effectiveYaw(heading: number, orbitYaw: number): number {
  return heading + orbitYaw;
}

export function clampZoom(distanceM: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, distanceM));
}

export function clampPitch(pitch: number, limit = 0.9): number {
  return Math.min(limit, Math.max(-limit, pitch));
}

export interface CameraDistances {
  overShoulderDistanceM: number;
  firstPersonEyeHeightM: number;
  birdsEyeHeightM: number;
}

export function cameraOffsetFor(
  view: CameraView,
  yaw: number,
  pitch: number,
  playerHeightM: number,
  distances: CameraDistances,
  thirdPersonZoomM: number,
): CameraOffset {
  const forwardX = Math.sin(yaw);
  const forwardY = Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightY = -Math.sin(yaw);
  const pitchLift = Math.sin(pitch);

  switch (view) {
    case 'third':
      return {
        dx: -forwardX * thirdPersonZoomM,
        dy: -forwardY * thirdPersonZoomM,
        heightM: playerHeightM * 0.9 + pitchLift * thirdPersonZoomM,
        lookAtHeightM: playerHeightM * 0.8,
      };
    case 'overShoulder': {
      const d = distances.overShoulderDistanceM;
      return {
        dx: -forwardX * d + rightX * 0.32,
        dy: -forwardY * d + rightY * 0.32,
        heightM: playerHeightM * 1.02 + pitchLift * d,
        lookAtHeightM: playerHeightM * 0.95,
      };
    }
    case 'first':
      return {
        dx: forwardX * 0.18,
        dy: forwardY * 0.18,
        heightM: distances.firstPersonEyeHeightM,
        lookAtHeightM: distances.firstPersonEyeHeightM + pitchLift * 5,
      };
    case 'birdsEye':
      return {
        dx: -forwardX * 7,
        dy: -forwardY * 7,
        heightM: distances.birdsEyeHeightM,
        lookAtHeightM: playerHeightM * 0.4,
      };
  }
}

/**
 * Pulls a desired camera point back toward the player along the segment
 * between them if it would land inside a building footprint, so the camera
 * never clips through a wall.
 */
export function collideCameraAgainstBuildings(
  playerX: number,
  playerY: number,
  camX: number,
  camY: number,
  footprints: readonly (readonly (readonly [number, number])[])[],
  samples = 24,
): { x: number; y: number } {
  // A footprint that already encloses the player (data imprecision, an open
  // entrance/courtyard, a building the player is legitimately standing in)
  // isn't a wall relative to them — skip it, or every direction looks blocked.
  const blocking = footprints.filter(
    (fp) => !pointInPolygon(fp as [number, number][], playerX, playerY),
  );

  for (let i = 1; i <= samples; i++) {
    const t = i / samples;
    const x = playerX + (camX - playerX) * t;
    const y = playerY + (camY - playerY) * t;
    for (const fp of blocking) {
      if (pointInPolygon(fp as [number, number][], x, y)) {
        const back = Math.max(0, t - 1 / samples);
        return { x: playerX + (camX - playerX) * back, y: playerY + (camY - playerY) * back };
      }
    }
  }
  return { x: camX, y: camY };
}

/**
 * Rotates a device-space stick input (sx = right, sy = forward) by a yaw so
 * movement follows the camera instead of a fixed world direction.
 */
export function rotateStickByYaw(sx: number, sy: number, yaw: number): [number, number] {
  const worldX = sx * Math.cos(yaw) + sy * Math.sin(yaw);
  const worldY = -sx * Math.sin(yaw) + sy * Math.cos(yaw);
  return [worldX, worldY];
}
