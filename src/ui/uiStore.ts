import { create } from 'zustand';

export type Screen = 'start' | 'playing';

export interface UiState {
  screen: Screen;
  devPanelOpen: boolean;
  locationError: string | null;
  setScreen: (s: Screen) => void;
  toggleDevPanel: () => void;
  setLocationError: (msg: string | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  screen: 'start',
  devPanelOpen: false,
  locationError: null,
  setScreen: (screen) => set({ screen }),
  toggleDevPanel: () => set((s) => ({ devPanelOpen: !s.devPanelOpen })),
  setLocationError: (locationError) => set({ locationError }),
}));
