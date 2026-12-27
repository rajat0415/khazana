// One building, extruded from its real footprint to its real height, with
// any mapped holes cut out. Geometry carries absolute local-metre
// coordinates (see the shape/rotate trick below), so the mesh itself stays
// at the origin. A building whose footprint sits above true ground
// (render_min_height > 0, e.g. a raised metro platform) keeps its real
// base height but gets support pillars down to the ground so it doesn't
// look like it's floating.
import { useMemo } from 'react';
import * as THREE from 'three';
import type { BuildingData } from './types';

function buildingColor(seed: number): string {
  const hue = (seed % 360) / 360;
  const color = new THREE.Color();
  color.setHSL(0.08 + hue * 0.08, 0.35, 0.55 + (seed % 100) / 500);
  return `#${color.getHexString()}`;
}

function footprintCentroid(points: readonly [number, number][]): [number, number] {
  let sx = 0;
  let sy = 0;
  for (const [x, y] of points) {
    sx += x;
    sy += y;
  }
  return [sx / points.length, sy / points.length];
}

const PILLAR_RADIUS_M = 0.35;

export function BuildingMesh({ building }: { building: BuildingData }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    building.footprint.forEach(([x, y], i) => {
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    for (const hole of building.holes) {
      if (hole.length < 3) continue;
      const path = new THREE.Path();
      hole.forEach(([x, y], i) => {
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      });
      shape.holes.push(path);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.1, building.heightM - building.baseM),
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, building.baseM, 0);
    return geo;
  }, [building]);

  const color = useMemo(() => buildingColor(building.seed), [building.seed]);

  const pillarPositions = useMemo(() => {
    if (building.baseM <= 0.05) return [];
    const [cx, cy] = footprintCentroid(building.footprint);
    const corners = building.footprint.filter((_, i) => i % Math.max(1, Math.floor(building.footprint.length / 4)) === 0);
    return [[cx, cy] as [number, number], ...corners.slice(0, 4)];
  }, [building.footprint, building.baseM]);

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {pillarPositions.map(([x, y], i) => (
        <mesh key={i} position={[x, building.baseM / 2, -y]} castShadow>
          <cylinderGeometry args={[PILLAR_RADIUS_M, PILLAR_RADIUS_M, building.baseM, 8]} />
          <meshStandardMaterial color="#8a8a82" />
        </mesh>
      ))}
    </group>
  );
}
