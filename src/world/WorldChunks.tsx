// Renders every currently-loaded chunk's buildings, roads, areas and trees.
import { useWorldStore } from './worldStore';
import { BuildingMesh } from './BuildingMesh';
import { RoadSegment } from './RoadSegment';
import { AreaPolygon } from './AreaPolygon';
import { TreeMesh } from './TreeMesh';

export function WorldChunks() {
  const chunks = useWorldStore((s) => s.chunks);
  const list = Object.values(chunks);

  return (
    <>
      {list.map((chunk) => (
        <group key={chunk.id}>
          {chunk.areas.map((area, i) => (
            <AreaPolygon key={`${chunk.id}-area-${i}`} area={area} />
          ))}
          {chunk.roads.map((road, i) => (
            <RoadSegment key={`${chunk.id}-road-${i}`} road={road} />
          ))}
          {chunk.buildings.map((building, i) => (
            <BuildingMesh key={`${chunk.id}-bldg-${i}`} building={building} />
          ))}
          {chunk.trees.map((tree, i) => (
            <TreeMesh key={`${chunk.id}-tree-${i}`} tree={tree} />
          ))}
        </group>
      ))}
    </>
  );
}
