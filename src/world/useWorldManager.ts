// React glue: creates one WorldManager for the app's lifetime and drives it
// from the player's position on a throttled interval (not every frame —
// chunk requests are cheap but unnecessary).
import { useEffect, useRef } from 'react';
import { WorldManager } from './WorldManager';
import { usePlayerStore } from '../player/playerStore';

const CHECK_INTERVAL_MS = 500;

export function useWorldManager(): void {
  const managerRef = useRef<WorldManager | null>(null);

  useEffect(() => {
    const manager = new WorldManager();
    managerRef.current = manager;

    const tick = () => {
      const { origin, local } = usePlayerStore.getState();
      manager.update(origin, local.x, local.y);
    };
    tick();
    const interval = setInterval(tick, CHECK_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      manager.dispose();
      managerRef.current = null;
    };
  }, []);
}
