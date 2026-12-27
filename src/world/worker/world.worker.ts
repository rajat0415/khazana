// Web Worker: resolves the OpenFreeMap tile URL, fetches + decodes vector
// tiles, and builds chunk geometry data off the main thread so walking never
// causes a visible freeze.
/// <reference lib="webworker" />
import { resolveTileUrlTemplate, fetchTile, TILE_MAX_ZOOM } from '../tiles';
import { lngLatToTile } from '../tileMath';
import { decodeTile, type DecodedFeature } from '../decode';
import { buildChunkData } from '../buildChunkData';
import { toLatLng } from '../geo';
import { CHUNK_SIZE_M } from '../chunking';
import type { WorkerRequest, WorkerResponse } from '../protocol';

const ctx = self as unknown as DedicatedWorkerGlobalScope;

const tileFeatureCache = new Map<string, Promise<DecodedFeature[]>>();

async function getTileFeatures(template: string, tile: { z: number; x: number; y: number }) {
  const key = `${tile.z}/${tile.x}/${tile.y}`;
  let cached = tileFeatureCache.get(key);
  if (!cached) {
    cached = fetchTile(template, tile).then((buf) => decodeTile(buf, tile));
    tileFeatureCache.set(key, cached);
  }
  return cached;
}

async function handleLoadChunk(req: Extract<WorkerRequest, { type: 'loadChunk' }>) {
  const template = await resolveTileUrlTemplate();

  // Use exactly one tile — the one containing the chunk's centre — rather
  // than every tile the chunk's bbox touches. A chunk (100m) is tiny next
  // to a z14 tile (~1-2km), so this only loses the rare sliver of a chunk
  // that straddles a tile seam, and in exchange avoids ever decoding the
  // same real-world feature twice from two overlapping tiles (which showed
  // up as duplicate/flickering buildings and roads).
  const x0 = (req.cx + 0.5) * CHUNK_SIZE_M;
  const y0 = (req.cy + 0.5) * CHUNK_SIZE_M;
  const center = toLatLng(req.origin, { x: x0, y: y0 });
  const tile = lngLatToTile(center.lng, center.lat, TILE_MAX_ZOOM);

  const features = await getTileFeatures(template, tile);

  const chunk = buildChunkData(features, req.origin, { cx: req.cx, cy: req.cy });
  const response: WorkerResponse = { type: 'chunkReady', requestId: req.requestId, chunk };
  ctx.postMessage(response);
}

ctx.addEventListener('message', (ev: MessageEvent<WorkerRequest>) => {
  const req = ev.data;
  if (req.type === 'loadChunk') {
    handleLoadChunk(req).catch((err: unknown) => {
      const response: WorkerResponse = {
        type: 'chunkError',
        requestId: req.requestId,
        chunkId: req.chunkId,
        message: err instanceof Error ? err.message : String(err),
      };
      ctx.postMessage(response);
    });
  }
  // 'cancelChunk' has nothing to cancel yet in Phase 1 (requests are cheap);
  // the main thread simply ignores late responses for unloaded chunks.
});

export {};
