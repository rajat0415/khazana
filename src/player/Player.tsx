// Stand-in human-scale player (1.7m) for Phase 1. Replaced by a rigged,
// animated GLB in Phase 2 — movement/heading logic here stays the same.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from './playerStore';
import { useInputStore } from '../ui/inputStore';
import { useKeyboardStore } from '../ui/keyboardStore';
import { computeJoystickMove } from './movement';
import { rebaseOrigin, toLatLng, distance } from '../world/geo';
import { WORLD_CONFIG, PLAYER_CONFIG } from '../config/gameConfig';
import { toThreeXZ, headingToThreeRotationY } from '../world/toThree';

export const PLAYER_GROUP_NAME = 'khazana-player';

export function Player() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, dt) => {
    const { stickX, stickY } = useInputStore.getState();
    const { x: keyX, y: keyY } = useKeyboardStore.getState();
    let vx = stickX + keyX;
    let vy = stickY + keyY;
    const vmag = Math.hypot(vx, vy);
    if (vmag > 1) {
      vx /= vmag;
      vy /= vmag;
    }
    const { origin, local, heading } = usePlayerStore.getState();
    const move = computeJoystickMove(vx, vy, PLAYER_CONFIG.walkSpeedMS, dt);

    let nextLocal = local;
    let nextHeading = heading;
    if (move.moving) {
      nextLocal = { x: local.x + move.dx, y: local.y + move.dy };
      nextHeading = move.heading ?? heading;
    }

    if (distance(nextLocal, { x: 0, y: 0 }) > WORLD_CONFIG.rebaseDistanceM) {
      const newOrigin = toLatLng(origin, nextLocal);
      nextLocal = rebaseOrigin(origin, newOrigin, nextLocal);
      usePlayerStore.getState().setOrigin(newOrigin);
    }

    usePlayerStore.getState().setLocal(nextLocal);
    usePlayerStore.getState().setHeadingAndMoving(nextHeading, move.moving);

    if (groupRef.current) {
      const [x, z] = toThreeXZ(nextLocal.x, nextLocal.y);
      groupRef.current.position.set(x, 0, z);
      groupRef.current.rotation.y = headingToThreeRotationY(nextHeading);
    }
  });

  return (
    <group ref={groupRef} name={PLAYER_GROUP_NAME}>
      {/* Legs */}
      <mesh position={[0, PLAYER_CONFIG.heightM * 0.27, 0]}>
        <cylinderGeometry args={[0.16, 0.14, PLAYER_CONFIG.heightM * 0.5, 10]} />
        <meshStandardMaterial color="#2b4a7a" />
      </mesh>
      {/* Torso */}
      <mesh position={[0, PLAYER_CONFIG.heightM * 0.62, 0]}>
        <capsuleGeometry args={[0.24, PLAYER_CONFIG.heightM * 0.35, 4, 12]} />
        <meshStandardMaterial color="#e4572e" />
      </mesh>
      {/* Head */}
      <mesh position={[0, PLAYER_CONFIG.heightM * 0.94, 0]}>
        <sphereGeometry args={[0.13, 16, 14]} />
        <meshStandardMaterial color="#a8683c" />
      </mesh>
      {/* Metal detector stand-in */}
      <mesh position={[0.35, 0.45, 0.45]} rotation={[-0.9, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
        <meshStandardMaterial color="#37474f" />
      </mesh>
    </group>
  );
}
