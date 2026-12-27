// Human-scale (1.7m) player. Movement/heading math is camera-relative: the
// joystick/keyboard "forward" means "the way the camera is currently
// looking," like a typical third-person game.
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
import { useCameraStore } from '../camera/cameraStore';
import { effectiveYaw, rotateStickByYaw } from '../camera/cameraMath';
import { PlayerModel } from './PlayerModel';

export const PLAYER_GROUP_NAME = 'khazana-player';

export function Player() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, dt) => {
    const { stickX, stickY } = useInputStore.getState();
    const { x: keyX, y: keyY } = useKeyboardStore.getState();
    let sx = stickX + keyX;
    let sy = stickY + keyY;
    const smag = Math.hypot(sx, sy);
    if (smag > 1) {
      sx /= smag;
      sy /= smag;
    }

    const { origin, local, heading } = usePlayerStore.getState();
    const { orbitYaw } = useCameraStore.getState();
    const [vx, vy] = rotateStickByYaw(sx, sy, effectiveYaw(heading, orbitYaw));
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

  const moving = usePlayerStore((s) => s.moving);

  return (
    <group ref={groupRef} name={PLAYER_GROUP_NAME}>
      <PlayerModel moving={moving} />
    </group>
  );
}
