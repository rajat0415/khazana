import { describe, expect, it } from 'vitest';
import { goldenPool, isGoldenChest, pickWeightedItem, pointsForItem } from '../items/itemLogic';
import { ITEMS } from '../config/gameConfig';

describe('isGoldenChest', () => {
  it('is true on every 4th find (0-indexed count: 3, 7, 11...)', () => {
    expect(isGoldenChest(0, 4)).toBe(false);
    expect(isGoldenChest(1, 4)).toBe(false);
    expect(isGoldenChest(2, 4)).toBe(false);
    expect(isGoldenChest(3, 4)).toBe(true);
    expect(isGoldenChest(7, 4)).toBe(true);
    expect(isGoldenChest(11, 4)).toBe(true);
  });
});

describe('goldenPool', () => {
  it('takes the rarest N items (the end of the array)', () => {
    const pool = goldenPool(ITEMS, 4);
    expect(pool).toHaveLength(4);
    expect(pool.map((i) => i.name)).toEqual(['Clay lamp', 'Palace key', 'Royal conch', 'Lost crown']);
  });
});

describe('pickWeightedItem', () => {
  const pool = [
    { name: 'A', points: 1, weight: 1, icon: '' },
    { name: 'B', points: 1, weight: 3, icon: '' },
  ];

  it('picks the first item for a low random value', () => {
    expect(pickWeightedItem(pool, 0).name).toBe('A');
  });

  it('picks the second item once past the first weight share', () => {
    // total weight 4; A occupies [0, 0.25), B occupies [0.25, 1)
    expect(pickWeightedItem(pool, 0.5).name).toBe('B');
  });

  it('never goes out of bounds at randomValue close to 1', () => {
    expect(pickWeightedItem(pool, 0.9999).name).toBe('B');
  });
});

describe('pointsForItem', () => {
  it('doubles points for a golden chest', () => {
    const item = { name: 'X', points: 10, weight: 1, icon: '' };
    expect(pointsForItem(item, false, 2)).toBe(10);
    expect(pointsForItem(item, true, 2)).toBe(20);
  });
});
