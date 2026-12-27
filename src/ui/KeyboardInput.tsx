// Listens for WASD and arrow keys app-wide and writes a movement vector
// into keyboardStore, for playing from a desktop browser without a touch
// joystick. Renders nothing.
import { useEffect } from 'react';
import { useKeyboardStore } from './keyboardStore';

const FORWARD = new Set(['KeyW', 'ArrowUp']);
const BACK = new Set(['KeyS', 'ArrowDown']);
const LEFT = new Set(['KeyA', 'ArrowLeft']);
const RIGHT = new Set(['KeyD', 'ArrowRight']);
const ALL_KEYS = new Set([...FORWARD, ...BACK, ...LEFT, ...RIGHT]);

export function KeyboardInput() {
  useEffect(() => {
    const held = new Set<string>();

    const recompute = () => {
      let x = 0;
      let y = 0;
      if ([...FORWARD].some((k) => held.has(k))) y += 1;
      if ([...BACK].some((k) => held.has(k))) y -= 1;
      if ([...RIGHT].some((k) => held.has(k))) x += 1;
      if ([...LEFT].some((k) => held.has(k))) x -= 1;
      const mag = Math.hypot(x, y);
      if (mag > 1) {
        x /= mag;
        y /= mag;
      }
      useKeyboardStore.getState().setKeyboard(x, y);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!ALL_KEYS.has(e.code)) return;
      e.preventDefault();
      if (!held.has(e.code)) {
        held.add(e.code);
        recompute();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (!ALL_KEYS.has(e.code)) return;
      held.delete(e.code);
      recompute();
    };
    const onBlur = () => {
      held.clear();
      recompute();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      useKeyboardStore.getState().setKeyboard(0, 0);
    };
  }, []);

  return null;
}
