// Phase 1: third-person camera, smoothly following behind the player.
// Other views (over-the-shoulder, first-person, bird's-eye) arrive in Phase 2.
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '../player/playerStore';
import { CAMERA_CONFIG, PLAYER_CONFIG } from '../config/gameConfig';
import { toThreeXZ } from '../world/toThree';

const desired = new THREE.Vector3();
const lookAt = new THREE.Vector3();

export function CameraRig() {
  const { camera } = useThree();

  useFrame((_state, dt) => {
    const { local, heading } = usePlayerStore.getState();
    const [px, pz] = toThreeXZ(local.x, local.y);

    // Behind the player: offset opposite to their forward direction.
    const forwardX = -Math.sin(heading);
    const forwardZ = -Math.cos(heading);
    const dist = CAMERA_CONFIG.thirdPersonDistanceM;
    desired.set(
      px - forwardX * dist,
      PLAYER_CONFIG.heightM * 0.9,
      pz - forwardZ * dist,
    );

    const smoothing = 1 - Math.pow(0.001, dt);
    camera.position.lerp(desired, smoothing);

    lookAt.set(px, PLAYER_CONFIG.heightM * 0.8, pz);
    camera.lookAt(lookAt);
  });

  return null;
}
