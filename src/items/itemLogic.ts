// Pure item-pool logic: which item a dig yields, whether it's a golden
// chest, and the points it's worth. No randomness is called internally —
// callers pass in a [0,1) value so this stays deterministic and testable.
import type { ItemDef } from '../config/gameConfig';

/** Every Nth find (1-indexed: the 4th, 8th, 12th...) is a golden chest. */
export function isGoldenChest(findCountBeforeThisOne: number, every: number): boolean {
  return findCountBeforeThisOne % every === every - 1;
}

/** The rarest `poolSize` items (by array order, lowest weight last) — what a golden chest can give. */
export function goldenPool(items: readonly ItemDef[], poolSize: number): ItemDef[] {
  return items.slice(Math.max(0, items.length - poolSize));
}

/**
 * Weighted-random pick from a pool, given a uniform random value in [0, 1).
 * Mirrors a standard "roulette wheel" selection over each item's weight.
 */
export function pickWeightedItem(pool: readonly ItemDef[], randomValue: number): ItemDef {
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let r = randomValue * total;
  for (const item of pool) {
    r -= item.weight;
    if (r < 0) return item;
  }
  return pool[pool.length - 1];
}

export function pointsForItem(item: ItemDef, isGolden: boolean, goldenMultiplier: number): number {
  return item.points * (isGolden ? goldenMultiplier : 1);
}
