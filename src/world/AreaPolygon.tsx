// Flat water / green-space polygon from mapped landcover, park or water,
// with any mapped holes (e.g. an island in a lake) cut out.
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
    for (const hole of area.holes) {
      if (hole.length < 3) continue;
      const path = new THREE.Path();
      hole.forEach(([x, y], i) => {
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      });
      shape.holes.push(path);
    }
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
