// One road polyline rendered as a flat ribbon of the right real-world width.
import { useMemo } from 'react';
import * as THREE from 'three';
import { toThreeXZ } from './toThree';
import type { RoadSegmentData } from './types';

export function RoadSegment({ road }: { road: RoadSegmentData }) {
  const geometry = useMemo(() => buildRibbon(road.points, road.widthM), [road.points, road.widthM]);
  const color = road.cls === 'major' ? '#d9b45f' : '#e8d49a';

  return (
    <mesh geometry={geometry} position={[0, 0.02, 0]} receiveShadow>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

function buildRibbon(points: readonly [number, number][], widthM: number): THREE.BufferGeometry {
  const half = widthM / 2;
  const verts: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * half;
    const ny = (dx / len) * half;

    const [ax, az] = toThreeXZ(x1 + nx, y1 + ny);
    const [bx, bz] = toThreeXZ(x1 - nx, y1 - ny);
    const [cx, cz] = toThreeXZ(x2 + nx, y2 + ny);
    const [dxp, dz] = toThreeXZ(x2 - nx, y2 - ny);

    verts.push(ax, 0, az, bx, 0, bz, cx, 0, cz);
    verts.push(bx, 0, bz, dxp, 0, dz, cx, 0, cz);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}
