// Player state: position in local metres relative to the current world
// origin, facing direction, and whether they're moving. Rendering-agnostic.
import { create } from 'zustand';
import type { LatLng, LocalPos } from '../world/geo';
import { WORLD_CONFIG } from '../config/gameConfig';

export interface PlayerState {
  origin: LatLng;
  local: LocalPos;
  /** Facing angle in radians, 0 = north (+y), increasing clockwise. */
  heading: number;
  moving: boolean;
  setOrigin: (origin: LatLng) => void;
  setLocal: (local: LocalPos) => void;
  setHeadingAndMoving: (heading: number, moving: boolean) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  origin: WORLD_CONFIG.defaultHome,
  local: { x: 0, y: 0 },
  heading: 0,
  moving: false,
  setOrigin: (origin) => set({ origin }),
  setLocal: (local) => set({ local }),
  setHeadingAndMoving: (heading, moving) => set({ heading, moving }),
}));
