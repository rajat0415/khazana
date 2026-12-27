// Owns the tile-decoding worker and keeps the world store in sync with the
// player's position: requests chunks coming into range, drops chunks that
// fall out of range and frees their memory. No rendering code here.
import { chunksInRadius, diffChunks, chunkKeyToId, type ChunkKey } from './chunking';
import type { LatLng } from './geo';
import type { WorkerRequest, WorkerResponse } from './protocol';
import { useWorldStore } from './worldStore';

export class WorldManager {
  private worker: Worker;
  private loadedIds = new Set<string>();
  private pendingChunkIdByRequestId = new Map<number, string>();
  private nextRequestId = 1;
  private lastOrigin: LatLng | null = null;

  constructor() {
    this.worker = new Worker(new URL('./worker/world.worker.ts', import.meta.url), {
      type: 'module',
    });
    this.worker.addEventListener('message', this.handleMessage);
  }

  private handleMessage = (ev: MessageEvent<WorkerResponse>) => {
    const res = ev.data;
    const chunkId = this.pendingChunkIdByRequestId.get(res.requestId);
    this.pendingChunkIdByRequestId.delete(res.requestId);
    if (!chunkId) return;
    // Stale response for a chunk we've since unloaded — drop it.
    if (!this.loadedIds.has(chunkId)) return;
    if (res.type === 'chunkReady') {
      useWorldStore.getState().upsertChunk(res.chunk);
    } else {
      // Decode/fetch failed; forget it so a later pass can retry.
      this.loadedIds.delete(chunkId);
    }
  };

  /** Call periodically (not every frame) with the player's current origin and local position. */
  update(origin: LatLng, localX: number, localY: number): void {
    if (this.lastOrigin && (this.lastOrigin.lat !== origin.lat || this.lastOrigin.lng !== origin.lng)) {
      this.resetForNewOrigin();
    }
    this.lastOrigin = origin;

    const wanted = chunksInRadius(localX, localY);
    const { toLoad, toUnload } = diffChunks(this.loadedIds, wanted);

    for (const id of toUnload) {
      this.loadedIds.delete(id);
      useWorldStore.getState().removeChunk(id);
    }

    for (const key of toLoad) {
      this.requestChunk(key, origin);
    }
  }

  private requestChunk(key: ChunkKey, origin: LatLng): void {
    const id = chunkKeyToId(key);
    this.loadedIds.add(id);
    const requestId = this.nextRequestId++;
    this.pendingChunkIdByRequestId.set(requestId, id);
    const req: WorkerRequest = {
      type: 'loadChunk',
      requestId,
      chunkId: id,
      cx: key.cx,
      cy: key.cy,
      origin,
    };
    this.worker.postMessage(req);
  }

  private resetForNewOrigin(): void {
    this.loadedIds.clear();
    this.pendingChunkIdByRequestId.clear();
    useWorldStore.setState({ chunks: {} });
  }

  dispose(): void {
    this.worker.removeEventListener('message', this.handleMessage);
    this.worker.terminate();
  }
}
