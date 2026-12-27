// One building, extruded from its real footprint to its real height.
// Geometry carries absolute local-metre coordinates (see the shape/rotate
// trick below), so the mesh itself stays at the origin.
import { useMemo } from 'react';
import * as THREE from 'three';
import type { BuildingData } from './types';

function buildingColor(seed: number): string {
  const hue = (seed % 360) / 360;
  const color = new THREE.Color();
  color.setHSL(0.08 + hue * 0.08, 0.35, 0.55 + (seed % 100) / 500);
  return `#${color.getHexString()}`;
}

export function BuildingMesh({ building }: { building: BuildingData }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    building.footprint.forEach(([x, y], i) => {
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.1, building.heightM - building.baseM),
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, building.baseM, 0);
    return geo;
  }, [building]);

  const color = useMemo(() => buildingColor(building.seed), [building.seed]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
