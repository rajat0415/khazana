// Drag-to-look and pinch-to-zoom, attached directly to the canvas element
// (not a DOM sibling) so it never fights the joystick or other UI controls.
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useCameraStore } from './cameraStore';

const YAW_SENSITIVITY = 0.006;
const PITCH_SENSITIVITY = 0.004;

export function CameraControls() {
  const { gl } = useThree();
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStartDist = useRef(0);

  useEffect(() => {
    const el = gl.domElement;

    const pinchDistance = () => {
      const pts = Array.from(pointers.current.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      useCameraStore.getState().setDragging(true);
      if (pointers.current.size === 2) {
        pinchStartDist.current = pinchDistance();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const prev = pointers.current.get(e.pointerId);
      if (!prev) return;
      const next = { x: e.clientX, y: e.clientY };

      if (pointers.current.size >= 2) {
        pointers.current.set(e.pointerId, next);
        const dist = pinchDistance();
        if (pinchStartDist.current > 1 && dist > 1) {
          const factor = pinchStartDist.current / dist;
          useCameraStore.getState().zoomBy(factor);
          pinchStartDist.current = dist;
        }
        return;
      }

      pointers.current.set(e.pointerId, next);
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      useCameraStore.getState().addOrbit(dx * YAW_SENSITIVITY, -dy * PITCH_SENSITIVITY);
    };

    const onPointerUp = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      pinchStartDist.current = 0;
      if (pointers.current.size === 0) useCameraStore.getState().setDragging(false);
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    el.addEventListener('pointerleave', onPointerUp);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      el.removeEventListener('pointerleave', onPointerUp);
    };
  }, [gl]);

  return null;
}
