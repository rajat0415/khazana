// Typed messages between the main thread and the tile-decoding worker.
import type { ChunkData } from './types';

export interface LoadChunkRequest {
  type: 'loadChunk';
  requestId: number;
  chunkId: string;
  cx: number;
  cy: number;
  origin: { lat: number; lng: number };
}

export interface CancelChunkRequest {
  type: 'cancelChunk';
  chunkId: string;
}

export type WorkerRequest = LoadChunkRequest | CancelChunkRequest;

export interface ChunkReadyResponse {
  type: 'chunkReady';
  requestId: number;
  chunk: ChunkData;
}

export interface ChunkErrorResponse {
  type: 'chunkError';
  requestId: number;
  chunkId: string;
  message: string;
}

export type WorkerResponse = ChunkReadyResponse | ChunkErrorResponse;
