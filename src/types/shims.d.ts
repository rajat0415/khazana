// @mapbox/vector-tile and pbf ship no bundled/official types.
declare module '@mapbox/vector-tile' {
  export class VectorTileFeature {
    type: number;
    properties: Record<string, unknown>;
    extent: number;
    loadGeometry(): Array<Array<{ x: number; y: number }>>;
  }
  export class VectorTileLayer {
    extent: number;
    length: number;
    feature(i: number): VectorTileFeature;
  }
  export class VectorTile {
    layers: Record<string, VectorTileLayer>;
    constructor(pbf: unknown);
  }
}

declare module 'pbf' {
  export default class Pbf {
    constructor(buffer?: ArrayBuffer | Uint8Array);
  }
}
