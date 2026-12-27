// Touch/mouse joystick. Pushing up = north (+y local), right = east (+x
// local) — matches the local-metres convention used everywhere else.
import { useRef } from 'react';
import { useInputStore } from './inputStore';

const RADIUS_PX = 42;

export function Joystick() {
  const stickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const applyFromEvent = (e: React.PointerEvent) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const mag = Math.hypot(dx, dy);
    const clampedMag = Math.min(RADIUS_PX, mag);
    const scale = mag > 0 ? clampedMag / mag : 0;
    const kx = dx * scale;
    const ky = dy * scale;
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${kx}px, ${ky}px)`;
    }
    const nx = kx / RADIUS_PX;
    const ny = -ky / RADIUS_PX; // screen up -> north (+y)
    useInputStore.getState().setStick(mag > 8 ? nx : 0, mag > 8 ? ny : 0);
  };

  const release = () => {
    draggingRef.current = false;
    useInputStore.getState().setStick(0, 0);
    if (knobRef.current) knobRef.current.style.transform = '';
  };

  return (
    <div
      ref={stickRef}
      role="application"
      aria-label="Walk"
      onPointerDown={(e) => {
        draggingRef.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        applyFromEvent(e);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) applyFromEvent(e);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      style={{
        position: 'absolute',
        left: 18,
        bottom: 34,
        width: 124,
        height: 124,
        borderRadius: '50%',
        background: 'rgba(255,246,220,0.69)',
        border: '4px solid #fff',
        touchAction: 'none',
        userSelect: 'none',
      }}
    >
      <div
        ref={knobRef}
        style={{
          position: 'absolute',
          left: 34,
          top: 34,
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: '#2b1a10',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
