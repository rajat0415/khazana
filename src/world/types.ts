// Plain-data world types shared between the worker and the renderer.
// No Three.js / React types here, so this stays usable if rendering changes.

export interface BuildingData {
  /** Outer footprint ring, local metres, closed or open (first != last ok). */
  footprint: [number, number][];
  /** Hole rings (courtyards etc.), local metres. */
  holes: [number, number][][];
  heightM: number;
  /** True ground level. baseM is where the footprint sits, which can be
   * above ground for a raised structure (render_min_height > 0). */
  baseM: number;
  /** Stable seed for this building's facade colour/windows. */
  seed: number;
}

export type RoadClass = 'major' | 'minor';

export interface RoadSegmentData {
  points: [number, number][];
  cls: RoadClass;
  widthM: number;
}

export interface AreaData {
  /** Outer ring, local metres. */
  ring: [number, number][];
  /** Hole rings, local metres. */
  holes: [number, number][][];
  kind: 'water' | 'green';
}

export interface TreeData {
  x: number;
  y: number;
  scale: number;
}

export interface ChunkData {
  id: string;
  cx: number;
  cy: number;
  buildings: BuildingData[];
  roads: RoadSegmentData[];
  areas: AreaData[];
  trees: TreeData[];
  /** True if the source tiles had almost no mapped features here. */
  sparse: boolean;
}
