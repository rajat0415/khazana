// The 2D game view: a MapLibre map styled by khazanaMapStyle + khazanaMapLook,
// the player's marker/radar, and the per-frame movement loop that drives them.
// Hunt mechanics (detector heat, coin pickup, digging, safe-spot picking)
// still need to move onto map coordinates — not done in this pass.
import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import style from './khazanaMapStyle.json';
import { addGameLook, CAMERA } from './khazanaMapLook';
import { createPlayerMarkerElement } from './PlayerMarker';
import { usePlayerStore } from '../player/playerStore';
import { useHuntStore } from '../hunt/huntStore';
import { useInputStore } from '../ui/inputStore';
import { useKeyboardStore } from '../ui/keyboardStore';
import { computeJoystickMove, lerpAngleDeg } from '../player/movement';
import { toLatLng, rebaseOrigin, distance } from '../world/geo';
import { WORLD_CONFIG, PLAYER_CONFIG } from '../config/gameConfig';

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const { origin } = usePlayerStore.getState();
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: style as unknown as maplibregl.StyleSpecification,
      center: [origin.lng, origin.lat],
      zoom: CAMERA.zoom,
      pitch: CAMERA.pitch,
      bearing: 0,
    });
    map.on('load', () => addGameLook(map, { theme: 'night' }));

    const markerEl = createPlayerMarkerElement();
    const marker = new maplibregl.Marker({ element: markerEl, pitchAlignment: 'map', rotationAlignment: 'map' })
      .setLngLat([origin.lng, origin.lat])
      .addTo(map);

    let lastT = performance.now();
    let rafId = 0;
    let smoothedBearingDeg = 0;
    const TURN_RATE_DEG_PER_S = 480;
    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - lastT) / 1000);
      lastT = t;

      const { stickX, stickY } = useInputStore.getState();
      const { x: kx, y: ky } = useKeyboardStore.getState();
      let sx = stickX + kx;
      let sy = stickY + ky;
      const smag = Math.hypot(sx, sy);
      if (smag > 1) {
        sx /= smag;
        sy /= smag;
      }

      // The stick is already world-relative (x = east, y = north; see
      // Joystick.tsx) — feed it straight in. Earlier this rotated the stick
      // by the player's *current* heading before computing the new heading,
      // which is a feedback loop: it re-derives heading from itself every
      // single frame, so any off-axis stick position spins the heading (and
      // the bearing-locked camera) by a fixed angle 60+ times a second.
      const { origin: curOrigin, local, heading } = usePlayerStore.getState();
      const move = computeJoystickMove(sx, sy, PLAYER_CONFIG.walkSpeedMS, dt);

      let nextLocal = local;
      let nextHeading = heading;
      if (move.moving) {
        nextLocal = { x: local.x + move.dx, y: local.y + move.dy };
        nextHeading = move.heading ?? heading;
      }

      let effectiveOrigin = curOrigin;
      if (distance(nextLocal, { x: 0, y: 0 }) > WORLD_CONFIG.rebaseDistanceM) {
        const newOrigin = toLatLng(curOrigin, nextLocal);
        nextLocal = rebaseOrigin(curOrigin, newOrigin, nextLocal);
        usePlayerStore.getState().setOrigin(newOrigin);
        useHuntStore.getState().rebaseAll(curOrigin, newOrigin);
        effectiveOrigin = newOrigin;
      }

      usePlayerStore.getState().setLocal(nextLocal);
      usePlayerStore.getState().setHeadingAndMoving(nextHeading, move.moving);

      const pos = toLatLng(effectiveOrigin, nextLocal);
      const headingDeg = (nextHeading * 180) / Math.PI;
      smoothedBearingDeg = lerpAngleDeg(smoothedBearingDeg, headingDeg, TURN_RATE_DEG_PER_S * dt);
      marker.setLngLat([pos.lng, pos.lat]);
      marker.setRotation(smoothedBearingDeg);
      // Only move the camera when the player actually moved (or on rebase).
      // Calling jumpTo every frame — even as a no-op — keeps MapLibre's
      // camera "moving" forever, so its 'idle' event never fires again and
      // addGameLook() never spawns houses/trees for a new area.
      if (move.moving || effectiveOrigin !== curOrigin) {
        map.jumpTo({ center: [pos.lng, pos.lat], bearing: smoothedBearingDeg, pitch: CAMERA.pitch, zoom: map.getZoom() });
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      marker.remove();
      map.remove();
    };
  }, []);

  return <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />;
}
