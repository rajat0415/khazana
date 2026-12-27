// Regression test against real, saved OpenFreeMap tiles: catches the
// MultiPolygon bug where only the first polygon of a feature was kept
// (building count was undercounted by ~10x before the classifyRings fix in
// decode.ts). If this regresses, building counts will silently crater again
// even though nothing throws.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { decodeTile } from '../world/decode';
import { toLocal } from '../world/geo';

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixtures = join(__dirname, 'fixtures');

function loadFixture(name: string): ArrayBuffer {
  const buf = readFileSync(join(fixtures, name));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

function countBuildingsWithin(
  buffer: ArrayBuffer,
  tile: { z: number; x: number; y: number },
  origin: { lat: number; lng: number },
  radiusM: number,
): number {
  const features = decodeTile(buffer, tile);
  let count = 0;
  for (const f of features) {
    if (f.layer !== 'building' || f.geomType !== 3) continue;
    const [lng, lat] = f.rings[0][0];
    const local = toLocal(origin, { lat, lng });
    if (Math.hypot(local.x, local.y) < radiusM) count++;
  }
  return count;
}

describe('decodeTile regression (real Nallurhalli / MG Road tiles)', () => {
  it('finds roughly the real building count near Nallurhalli, not ~10x fewer', () => {
    const buffer = loadFixture('nallurhalli-z14-11729-7596.pbf');
    const count = countBuildingsWithin(
      buffer,
      { z: 14, x: 11729, y: 7596 },
      { lat: 12.976528, lng: 77.724763 },
      375,
    );
    // Before the MultiPolygon fix this was 7. Real count is ~70-75.
    expect(count).toBeGreaterThan(50);
  });

  it('finds roughly the real building count near MG Road, not ~10x fewer', () => {
    const buffer = loadFixture('mgroad-z14-11723-7596.pbf');
    const count = countBuildingsWithin(
      buffer,
      { z: 14, x: 11723, y: 7596 },
      { lat: 12.9755, lng: 77.6068 },
      375,
    );
    // Before the MultiPolygon fix this was ~3-5. Real count is in the hundreds.
    expect(count).toBeGreaterThan(100);
  });
});
