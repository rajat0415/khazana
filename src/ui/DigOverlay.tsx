// The dig minigame: swipe up and down (or press Space) 8 times to open the
// chest. A full-screen pointer-drag target, like the reference prototype's
// #dig element, rebuilt as a React component.
import { useEffect, useRef } from 'react';
import { useHuntStore } from '../hunt/huntStore';
import { isGoldenChest } from '../items/itemLogic';
import { HUNT_CONFIG } from '../config/gameConfig';
import { overlayStyle } from './overlayStyles';
import { COLOR } from './theme';

const SWIPE_THRESHOLD_PX = 28;

export function DigOverlay() {
  const digs = useHuntStore((s) => s.digs);
  const finds = useHuntStore((s) => s.finds);
  const scoop = useHuntStore((s) => s.scoop);
  const dyRef = useRef<number | null>(null);
  const dirRef = useRef(0);

  const golden = isGoldenChest(finds, HUNT_CONFIG.goldenChestEvery);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        scoop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scoop]);

  const onPointerDown = (e: React.PointerEvent) => {
    dyRef.current = e.clientY;
    dirRef.current = 0;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dyRef.current == null) return;
    const delta = e.clientY - dyRef.current;
    if (Math.abs(delta) > SWIPE_THRESHOLD_PX) {
      const dir = Math.sign(delta);
      dyRef.current = e.clientY;
      if (dir !== dirRef.current) {
        dirRef.current = dir;
        scoop();
      }
    }
  };
  const onPointerEnd = () => {
    dyRef.current = null;
  };

  const holeDepth = Math.min(100, digs * 12);

  return (
    <div
      style={{ ...overlayStyle, touchAction: 'none', cursor: 'grab' }}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <h2 style={{ margin: 0, color: golden ? COLOR.gold : COLOR.text }}>Dig</h2>
      <div
        aria-hidden="true"
        style={{
          width: 'min(260px, 70vw)',
          height: 180,
          position: 'relative',
          background: 'rgba(0,0,0,0.3)',
          border: `1px solid ${COLOR.panelBorder}`,
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '20%',
            right: '20%',
            top: 0,
            height: `${holeDepth}%`,
            background: 'rgba(0,0,0,0.55)',
            borderRadius: '0 0 50% 50%',
            transition: 'height 0.15s',
          }}
        />
        {digs > 2 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: `${Math.max(0, 8 - digs) * 6}px`,
              transform: 'translateX(-50%)',
              width: 44,
              height: 34,
              borderRadius: 6,
              background: golden ? COLOR.gold : '#8b6f3a',
              boxShadow: golden ? `0 0 18px 4px ${COLOR.gold}` : 'none',
              transition: 'bottom 0.15s',
            }}
          />
        )}
      </div>
      <p id="digtip" style={{ margin: 0 }}>
        {golden ? 'Golden chest — ' : ''}Swipe up and down, or press space
      </p>
      <p style={{ margin: 0, fontSize: 13, color: COLOR.textMuted }}>{digs}/8</p>
    </div>
  );
}
