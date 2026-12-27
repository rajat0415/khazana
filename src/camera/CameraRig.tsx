// Phase 2: all 4 camera views (third-person, over-the-shoulder, first-person,
// bird's-eye), drag-to-look + pinch-zoom (CameraControls), smooth transitions,
// and camera-vs-building collision so the camera never clips into a wall.
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '../player/playerStore';
import { useWorldStore } from '../world/worldStore';
import { chunksInRadius, chunkKeyToId } from '../world/chunking';
import { CAMERA_CONFIG, PLAYER_CONFIG } from '../config/gameConfig';
import { toThreeXZ } from '../world/toThree';
import { useCameraStore } from './cameraStore';
import { cameraOffsetFor, collideCameraAgainstBuildings, effectiveYaw } from './cameraMath';

const desired = new THREE.Vector3();
const lookAt = new THREE.Vector3();

const COLLISION_RADIUS_M = 20;

export function CameraRig() {
  const { camera } = useThree();

  useFrame((_state, dt) => {
    const { local, heading } = usePlayerStore.getState();
    const camState = useCameraStore.getState();
    const { view, orbitYaw, orbitPitch, zoomDistanceM, dragging } = camState;

    if (!dragging) {
      const keep = Math.pow(0.0003, dt);
      useCameraStore.getState().decayOrbit(keep);
    }

    const yaw = effectiveYaw(heading, orbitYaw);
    const offset = cameraOffsetFor(
      view,
      yaw,
      orbitPitch,
      PLAYER_CONFIG.heightM,
      CAMERA_CONFIG,
      zoomDistanceM,
    );

    let camX = local.x + offset.dx;
    let camY = local.y + offset.dy;

    if (view !== 'first') {
      const chunkKeys = chunksInRadius(local.x, local.y, COLLISION_RADIUS_M);
      const chunks = useWorldStore.getState().chunks;
      const footprints: [number, number][][] = [];
      for (const key of chunkKeys) {
        const chunk = chunks[chunkKeyToId(key)];
        if (!chunk) continue;
        for (const b of chunk.buildings) {
          // Raised structures (metro platforms etc.) stand on pillars — their
          // footprint is not a ground-level wall, so it must not block the camera.
          if (b.baseM <= 0.3) footprints.push(b.footprint);
        }
      }
      const collided = collideCameraAgainstBuildings(local.x, local.y, camX, camY, footprints);
      camX = collided.x;
      camY = collided.y;
    }

    const [px, pz] = toThreeXZ(camX, camY);
    desired.set(px, offset.heightM, pz);

    const smoothing = 1 - Math.pow(0.0005, dt);
    camera.position.lerp(desired, smoothing);

    if (view === 'first') {
      const [lx, lz] = toThreeXZ(camX + Math.sin(yaw) * 5, camY + Math.cos(yaw) * 5);
      lookAt.set(lx, offset.lookAtHeightM, lz);
    } else {
      const [lx, lz] = toThreeXZ(local.x, local.y);
      lookAt.set(lx, offset.lookAtHeightM, lz);
    }
    camera.lookAt(lookAt);
  });

  return null;
}
