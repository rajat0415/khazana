// A large flat green plane under everything, following the player loosely,
// so there's always visible ground beyond mapped landcover/park polygons.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '../player/playerStore';
import { WORLD_CONFIG } from '../config/gameConfig';
import { toThreeXZ } from './toThree';

const SIZE = WORLD_CONFIG.loadRadiusM * 2 + 200;

export function GroundPlane() {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { local } = usePlayerStore.getState();
    const [x, z] = toThreeXZ(local.x, local.y);
    ref.current?.position.set(x, -0.02, z);
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[SIZE, SIZE]} />
      <meshStandardMaterial color="#86bf4e" />
    </mesh>
  );
}
