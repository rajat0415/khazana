// WASD / arrow-key movement vector, same [-1, 1] axes as the joystick
// (x = east, y = north). Kept separate from the joystick store so dragging
// the joystick and pressing keys never fight over the same state.
import { create } from 'zustand';

export interface KeyboardState {
  x: number;
  y: number;
  setKeyboard: (x: number, y: number) => void;
}

export const useKeyboardStore = create<KeyboardState>((set) => ({
  x: 0,
  y: 0,
  setKeyboard: (x, y) => set({ x, y }),
}));
