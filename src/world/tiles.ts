// Resolves the OpenFreeMap tile URL template at runtime (never hardcoded,
// since it changes) and fetches/caches individual vector tiles.
import type { TileXYZ } from './tileMath';
import { WORLD_CONFIG } from '../config/gameConfig';

const TILEJSON_URL = 'https://tiles.openfreemap.org/planet';
const CACHE_NAME = 'khazana-tiles-v1';

let tileUrlTemplatePromise: Promise<string> | null = null;

export async function resolveTileUrlTemplate(): Promise<string> {
  if (!tileUrlTemplatePromise) {
    tileUrlTemplatePromise = fetch(TILEJSON_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`TileJSON fetch failed: ${r.status}`);
        return r.json();
      })
      .then((json) => {
        const tiles: string[] | undefined = json?.tiles;
        if (!tiles || !tiles.length) throw new Error('TileJSON has no tiles[] entry');
        return tiles[0] as string;
      });
  }
  return tileUrlTemplatePromise;
}

export function tileUrl(template: string, t: TileXYZ): string {
  return template.replace('{z}', String(t.z)).replace('{x}', String(t.x)).replace('{y}', String(t.y));
}

/** Fetch a tile's raw protobuf bytes, using the Cache Storage API so a weak
 * connection doesn't break the game on repeat visits to the same area. */
export async function fetchTile(template: string, t: TileXYZ): Promise<ArrayBuffer> {
  const url = tileUrl(template, t);
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) return cached.arrayBuffer();
      const res = await fetch(url);
      if (res.ok) {
        cache.put(url, res.clone()).catch(() => {});
        return res.arrayBuffer();
      }
      throw new Error(`Tile fetch failed: ${res.status}`);
    } catch {
      // Cache Storage unavailable (e.g. some worker contexts) — fall through.
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Tile fetch failed: ${res.status}`);
  return res.arrayBuffer();
}

export const TILE_MAX_ZOOM = WORLD_CONFIG.tileMaxZoom;
