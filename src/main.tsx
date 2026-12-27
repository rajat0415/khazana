import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { usePlayerStore } from './player/playerStore';
import { useWorldStore } from './world/worldStore';

if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__khazana = {
    player: usePlayerStore,
    world: useWorldStore,
  };
}

const container = document.getElementById('root');
if (!container) throw new Error('#root element missing');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
