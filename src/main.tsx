import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { usePlayerStore } from './player/playerStore';
import { useHuntStore } from './hunt/huntStore';
import { useInputStore } from './ui/inputStore';
import { useKeyboardStore } from './ui/keyboardStore';

if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__khazana = {
    player: usePlayerStore,
    hunt: useHuntStore,
    input: useInputStore,
    keyboard: useKeyboardStore,
  };
}

const container = document.getElementById('root');
if (!container) throw new Error('#root element missing');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
