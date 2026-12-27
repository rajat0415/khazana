// Raw joystick stick vector, in [-1, 1] on each axis. Read every frame by
// the player's movement logic.
import { create } from 'zustand';

export interface InputState {
  stickX: number;
  stickY: number;
  setStick: (x: number, y: number) => void;
}

export const useInputStore = create<InputState>((set) => ({
  stickX: 0,
  stickY: 0,
  setStick: (stickX, stickY) => set({ stickX, stickY }),
}));
