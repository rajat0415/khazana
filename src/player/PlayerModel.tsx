// Rigged, animated CC0 human (see CREDITS.md) replacing the Phase 1 stand-in
// primitives. Crossfades Idle/Walk smoothly based on movement, and parents a
// simple metal-detector mesh to the right-hand bone so it's held and moves
// with the walk animation.
//
// The source FBX bakes an odd ~69x scale onto its armature/mesh nodes (a
// units mismatch from the original export), so instead of trusting a single
// guessed constant we measure the model's own rendered bounding box once and
// scale+reposition a wrapper group so it stands exactly PLAYER_CONFIG.heightM
// tall with its feet at y = 0.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';
import { useCharacterStore } from './characterStore';
import { PLAYER_CONFIG } from '../config/gameConfig';

const MODEL_URL = '/models/human.glb';

const TINT: Record<string, string> = {
  man: '#cfe0f5',
  woman: '#f6cfe2',
};

const CLIP_IDLE = 'Human Armature|Idle';
const CLIP_WALK = 'Human Armature|Walk';

const DETECTOR_NAME = 'khazana-detector';

function attachDetector(scene: THREE.Object3D) {
  const hand = scene.getObjectByName('RightHand');
  if (!hand || hand.getObjectByName(DETECTOR_NAME)) return;

  // The hand bone's own local space already carries the model's native
  // (odd, ~69x) scale, so size the detector in that same local space by
  // measuring the bone's world scale and compensating.
  const worldScale = new THREE.Vector3();
  hand.getWorldScale(worldScale);
  const inv = 1 / (worldScale.x || 1);

  const detector = new THREE.Group();
  detector.name = DETECTOR_NAME;
  detector.scale.setScalar(inv);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8),
    new THREE.MeshStandardMaterial({ color: '#37474f' }),
  );
  shaft.position.set(0, 0.45, 0);
  detector.add(shaft);

  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: '#263238' }),
  );
  head.position.set(0, -0.02, 0);
  detector.add(head);

  detector.rotation.set(0, 0, Math.PI * 0.45);
  detector.position.set(0.02, 0.02, 0.02);
  hand.add(detector);
}

interface PlayerModelProps {
  moving: boolean;
}

export function PlayerModel({ moving }: PlayerModelProps) {
  const group = useRef<THREE.Group>(null);
  const walkWeight = useRef(0);
  const [scale, setScale] = useState(1);
  const [footOffset, setFootOffset] = useState(0);
  const character = useCharacterStore((s) => s.character);
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, group);

  // Measured once per loaded scene, never per character change: measuring
  // again after our own scale/footOffset are already applied would read back
  // an already-corrected world-space size and overwrite them with the wrong
  // scale a second time.
  useEffect(() => {
    attachDetector(scene);

    const box = new THREE.Box3().setFromObject(scene);
    const measuredHeight = box.max.y - box.min.y;
    if (measuredHeight > 0.001) {
      const nextScale = PLAYER_CONFIG.heightM / measuredHeight;
      setScale(nextScale);
      setFootOffset(-box.min.y * nextScale);
    }
  }, [scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of materials) {
        const standard = mat as THREE.MeshStandardMaterial;
        if (standard?.color) standard.color.set(TINT[character] ?? '#ffffff');
      }
    });
  }, [scene, character]);

  useEffect(() => {
    const idle = actions[CLIP_IDLE];
    const walk = actions[CLIP_WALK];
    idle?.reset().play();
    walk?.reset().play();
    walk?.setEffectiveWeight(0);
    return () => {
      idle?.stop();
      walk?.stop();
    };
  }, [actions]);

  useFrame((_state, dt) => {
    const target = moving ? 1 : 0;
    walkWeight.current += (target - walkWeight.current) * Math.min(1, dt * 6);
    actions[CLIP_WALK]?.setEffectiveWeight(walkWeight.current);
    actions[CLIP_IDLE]?.setEffectiveWeight(1 - walkWeight.current);
  });

  return (
    <group ref={group} position={[0, footOffset, 0]} scale={scale}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
