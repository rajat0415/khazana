// Deterministic seeded "random" from position so the same place looks the
// same for every player, every visit, every phone. Pure function of inputs —
// never mutates shared state.
export function seededRandom(i: number, j: number, k = 0): number {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453123;
  return v - Math.floor(v);
}

/** Seeded integer in [min, max). */
export function seededInt(i: number, j: number, k: number, min: number, max: number): number {
  const r = seededRandom(i, j, k);
  return min + Math.floor(r * (max - min));
}

/** Seeded pick from an array. */
export function seededPick<T>(arr: readonly T[], i: number, j: number, k: number): T {
  const idx = Math.min(arr.length - 1, Math.floor(seededRandom(i, j, k) * arr.length));
  return arr[idx];
}
