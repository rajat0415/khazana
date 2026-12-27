// Camera view, drag-to-look orbit, and pinch-zoom state. The chosen view is
// remembered via the storage seam (so a future Supabase-backed save swaps in
// without this file changing).
import { create } from 'zustand';
import { CAMERA_CONFIG } from '../config/gameConfig';
import { saveStore } from '../storage';
import { CAMERA_VIEWS, clampPitch, clampZoom, type CameraView } from './cameraMath';

function loadSavedView(): CameraView {
  const saved = saveStore.load().cameraMode;
  return (CAMERA_VIEWS as readonly string[]).includes(saved ?? '') ? (saved as CameraView) : 'third';
}

interface CameraState {
  view: CameraView;
  orbitYaw: number;
  orbitPitch: number;
  zoomDistanceM: number;
  dragging: boolean;
  cycleView: () => void;
  addOrbit: (dyaw: number, dpitch: number) => void;
  decayOrbit: (keepFactor: number) => void;
  zoomBy: (factor: number) => void;
  setDragging: (dragging: boolean) => void;
}

export const useCameraStore = create<CameraState>((set) => ({
  view: loadSavedView(),
  orbitYaw: 0,
  orbitPitch: 0,
  zoomDistanceM: CAMERA_CONFIG.thirdPersonDistanceM,
  dragging: false,
  cycleView: () =>
    set((s) => {
      const next = CAMERA_VIEWS[(CAMERA_VIEWS.indexOf(s.view) + 1) % CAMERA_VIEWS.length];
      saveStore.save({ ...saveStore.load(), cameraMode: next });
      return { view: next };
    }),
  addOrbit: (dyaw, dpitch) =>
    set((s) => ({
      orbitYaw: s.orbitYaw + dyaw,
      orbitPitch: clampPitch(s.orbitPitch + dpitch),
    })),
  decayOrbit: (keepFactor) =>
    set((s) => ({ orbitYaw: s.orbitYaw * keepFactor, orbitPitch: s.orbitPitch * keepFactor })),
  zoomBy: (factor) =>
    set((s) => ({
      zoomDistanceM: clampZoom(s.zoomDistanceM * factor, CAMERA_CONFIG.minZoomM, CAMERA_CONFIG.maxZoomM),
    })),
  setDragging: (dragging) => set({ dragging }),
}));
