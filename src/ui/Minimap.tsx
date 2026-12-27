// Small north-up minimap: nearby roads/buildings as context, the player as
// an arrow that rotates with heading. Never draws treasure, by design — it
// only reads roads/buildings/areas, never hunt/item data.
import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../player/playerStore';
import { useWorldStore } from '../world/worldStore';
import { chunksInRadius, chunkKeyToId } from '../world/chunking';

const SIZE_PX = 120;
const RADIUS_M = 70;
const SCALE = SIZE_PX / 2 / RADIUS_M;

export function Minimap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const { local, heading } = usePlayerStore.getState();
      const chunks = useWorldStore.getState().chunks;
      const cx = SIZE_PX / 2;
      const cy = SIZE_PX / 2;

      ctx.clearRect(0, 0, SIZE_PX, SIZE_PX);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, SIZE_PX / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#a9d68c';
      ctx.fillRect(0, 0, SIZE_PX, SIZE_PX);

      const toPx = (x: number, y: number): [number, number] => [
        cx + (x - local.x) * SCALE,
        cy - (y - local.y) * SCALE,
      ];

      const keys = chunksInRadius(local.x, local.y, RADIUS_M);
      for (const key of keys) {
        const chunk = chunks[chunkKeyToId(key)];
        if (!chunk) continue;

        ctx.strokeStyle = '#8a8f98';
        for (const road of chunk.roads) {
          ctx.lineWidth = road.cls === 'major' ? 3 : 1.5;
          ctx.beginPath();
          road.points.forEach(([x, y], i) => {
            const [px, py] = toPx(x, y);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }

        ctx.fillStyle = '#6b5a4a';
        for (const building of chunk.buildings) {
          ctx.beginPath();
          building.footprint.forEach(([x, y], i) => {
            const [px, py] = toPx(x, y);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      // Border ring.
      ctx.strokeStyle = '#fff6dc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, SIZE_PX / 2 - 1.5, 0, Math.PI * 2);
      ctx.stroke();

      // Player arrow, rotated by heading (0 = pointing up / north).
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(heading);
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 7);
      ctx.lineTo(0, 3);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={SIZE_PX}
      height={SIZE_PX}
      aria-hidden="true"
      style={{
        position: 'absolute',
        right: 16,
        top: 16,
        borderRadius: '50%',
        boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
      }}
    />
  );
}
