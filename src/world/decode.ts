// Decodes a single vector tile's protobuf bytes into plain-data features in
// lng/lat (OpenMapTiles schema). Kept separate from the worker so it can be
// unit tested with a real small tile fixture if needed later.
//
// A Polygon feature's loadGeometry() can hold a MultiPolygon (several
// separate buildings/lakes under one feature) plus holes, all as a flat
// list of rings. We split those into one DecodedFeature per polygon via
// classifyRings, keeping holes, so every building in a MultiPolygon survives
// and each polygon gets assigned to a chunk by its own position (not the
// first ring's position for the whole feature).
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { tilePixelToLngLat, type TileXYZ } from './tileMath';
import { classifyRings, type RingPoint } from './ringClassify';

export interface DecodedFeature {
  layer: string;
  /** VectorTileFeature.types index: 1 = Point, 2 = LineString, 3 = Polygon. */
  geomType: 1 | 2 | 3;
  /** For a polygon: [outerRing, ...holeRings] of ONE polygon, lng/lat.
   *  For a line: one entry per separate line part, lng/lat. */
  rings: [number, number][][];
  properties: Record<string, unknown>;
}

const LAYERS_OF_INTEREST = ['building', 'transportation', 'water', 'landcover', 'park', 'landuse'];

function ringToLngLat(ring: readonly RingPoint[], tile: TileXYZ, extent: number): [number, number][] {
  return ring.map((pt) => {
    const { lng, lat } = tilePixelToLngLat(tile, pt.x, pt.y, extent);
    return [lng, lat] as [number, number];
  });
}

export function decodeTile(buffer: ArrayBuffer, tile: TileXYZ): DecodedFeature[] {
  const vt = new VectorTile(new Pbf(buffer));
  const out: DecodedFeature[] = [];
  for (const layerName of LAYERS_OF_INTEREST) {
    const layer = vt.layers[layerName];
    if (!layer) continue;
    for (let i = 0; i < layer.length; i++) {
      const feature = layer.feature(i);
      const extent = layer.extent;
      const geomType = feature.type as 1 | 2 | 3;
      const rawRings = feature.loadGeometry();

      if (geomType === 3) {
        const polygons = classifyRings(rawRings);
        for (const polygon of polygons) {
          out.push({
            layer: layerName,
            geomType,
            rings: polygon.map((ring) => ringToLngLat(ring, tile, extent)),
            properties: feature.properties,
          });
        }
      } else {
        // Points and lines: each raw "ring" is a separate part (e.g. one
        // feature's MultiLineString), already handled correctly by treating
        // every part independently — no splitting needed.
        out.push({
          layer: layerName,
          geomType,
          rings: rawRings.map((ring) => ringToLngLat(ring, tile, extent)),
          properties: feature.properties,
        });
      }
    }
  }
  return out;
}
