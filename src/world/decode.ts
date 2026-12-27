// Decodes a single vector tile's protobuf bytes into plain-data features in
// lng/lat (OpenMapTiles schema). Kept separate from the worker so it can be
// unit tested with a real small tile fixture if needed later.
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { tilePixelToLngLat, type TileXYZ } from './tileMath';

export interface DecodedFeature {
  layer: string;
  /** VectorTileFeature.types index: 1 = Point, 2 = LineString, 3 = Polygon. */
  geomType: 1 | 2 | 3;
  /** Rings/lines in lng/lat, outer ring first for polygons. */
  rings: [number, number][][];
  properties: Record<string, unknown>;
}

const LAYERS_OF_INTEREST = [
  'building',
  'transportation',
  'water',
  'landcover',
  'park',
  'landuse',
];

export function decodeTile(buffer: ArrayBuffer, tile: TileXYZ): DecodedFeature[] {
  const vt = new VectorTile(new Pbf(buffer));
  const out: DecodedFeature[] = [];
  for (const layerName of LAYERS_OF_INTEREST) {
    const layer = vt.layers[layerName];
    if (!layer) continue;
    for (let i = 0; i < layer.length; i++) {
      const feature = layer.feature(i);
      const extent = layer.extent;
      const geomRings = feature.loadGeometry();
      const rings: [number, number][][] = geomRings.map((ring) =>
        ring.map((pt) => {
          const { lng, lat } = tilePixelToLngLat(tile, pt.x, pt.y, extent);
          return [lng, lat] as [number, number];
        }),
      );
      out.push({
        layer: layerName,
        geomType: feature.type as 1 | 2 | 3,
        rings,
        properties: feature.properties,
      });
    }
  }
  return out;
}
