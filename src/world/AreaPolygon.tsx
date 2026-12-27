// Flat water / green-space polygon from mapped landcover, park or water.
import { useMemo } from 'react';
import * as THREE from 'three';
import type { AreaData } from './types';

export function AreaPolygon({ area }: { area: AreaData }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    area.ring.forEach(([x, y], i) => {
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [area]);

  const color = area.kind === 'water' ? '#3cb4ee' : '#6dbd4b';
  const y = area.kind === 'water' ? 0.01 : 0.005;

  return (
    <mesh geometry={geometry} position={[0, y, 0]} receiveShadow>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}
