// Simple stand-in tree. Instancing arrives in Phase 4 alongside other
// street-object detail; Phase 1 just needs sparse areas to not feel empty.
import { toThreeXZ } from './toThree';
import type { TreeData } from './types';

export function TreeMesh({ tree }: { tree: TreeData }) {
  const [x, z] = toThreeXZ(tree.x, tree.y);
  const s = tree.scale;
  return (
    <group position={[x, 0, z]} scale={[s, s, s]}>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 2.6, 6]} />
        <meshStandardMaterial color="#8a5528" />
      </mesh>
      <mesh position={[0, 3.6, 0]} castShadow>
        <icosahedronGeometry args={[1.8, 1]} />
        <meshStandardMaterial color="#4cab44" />
      </mesh>
    </group>
  );
}
