// Hunt state: the buried treasure, street coins, dig progress, and the
// player's points/finds/shelf. Points/finds/shelf are persisted through the
// storage seam (so a future Supabase-backed store can replace it without
// this file changing). Where to bury/drop things depends on world geometry
// (buildings/roads), which this store doesn't know about — HuntLoop.tsx
// gathers that from nearby chunks and calls buryTreasure/addCoins here.
import { create } from 'zustand';
import { saveStore } from '../storage';
import { ITEMS, HUNT_CONFIG } from '../config/gameConfig';
import { goldenPool, isGoldenChest, pickWeightedItem, pointsForItem } from '../items/itemLogic';
import type { Trend } from './huntMath';
import { rebaseOrigin, type LatLng, type LocalPos } from '../world/geo';

export type HuntMode = 'hunting' | 'digging' | 'win';

export interface Coin {
  id: string;
  x: number;
  y: number;
}

export interface Treasure {
  x: number;
  y: number;
  farM: number;
}

export interface FoundResult {
  name: string;
  icon: string;
  pointsAwarded: number;
  isNew: boolean;
  isGolden: boolean;
  timesHeld: number;
}

interface HuntState {
  mode: HuntMode;
  treasure: Treasure | null;
  trend: Trend;
  refDistanceM: number;
  refAtMs: number;
  heat: number;
  coins: Coin[];
  digs: number;
  points: number;
  finds: number;
  itemCounts: Record<number, number>;
  lastFound: FoundResult | null;
  buryRequested: boolean;

  requestBury: () => void;
  buryTreasure: (x: number, y: number, farM: number) => void;
  setCoins: (coins: Coin[]) => void;
  pickupCoin: (id: string) => void;
  setHeat: (heat: number) => void;
  setTrend: (trend: Trend, refDistanceM: number, refAtMs: number) => void;
  startDig: () => void;
  scoop: () => void;
  rebaseAll: (oldOrigin: LatLng, newOrigin: LatLng) => void;
}

const initial = saveStore.load();

export const useHuntStore = create<HuntState>((set) => ({
  mode: 'hunting',
  treasure: null,
  trend: null,
  refDistanceM: 0,
  refAtMs: 0,
  heat: 0,
  coins: [],
  digs: 0,
  points: initial.points,
  finds: initial.finds,
  itemCounts: initial.itemCounts,
  lastFound: null,
  buryRequested: true,

  requestBury: () => set({ buryRequested: true, mode: 'hunting' }),

  buryTreasure: (x, y, farM) =>
    set({
      treasure: { x, y, farM },
      mode: 'hunting',
      digs: 0,
      trend: null,
      refDistanceM: farM,
      refAtMs: 0,
      heat: 0,
      buryRequested: false,
    }),

  setCoins: (coins) => set({ coins }),

  pickupCoin: (id) =>
    set((s) => {
      if (!s.coins.some((c) => c.id === id)) return s;
      const points = s.points + HUNT_CONFIG.coinPointValue;
      saveStore.save({ ...saveStore.load(), points, finds: s.finds, itemCounts: s.itemCounts });
      return { coins: s.coins.filter((c) => c.id !== id), points };
    }),

  setHeat: (heat) => set({ heat }),
  setTrend: (trend, refDistanceM, refAtMs) => set({ trend, refDistanceM, refAtMs }),

  startDig: () => set({ mode: 'digging', digs: 0 }),

  scoop: () =>
    set((s) => {
      if (s.mode !== 'digging') return s;
      const digs = Math.min(8, s.digs + 1);
      if (digs < 8) return { digs };

      const golden = isGoldenChest(s.finds, HUNT_CONFIG.goldenChestEvery);
      const pool = golden ? goldenPool(ITEMS, HUNT_CONFIG.goldenChestPoolSize) : ITEMS;
      const item = pickWeightedItem(pool, Math.random());
      const index = ITEMS.indexOf(item);
      const pointsAwarded = pointsForItem(item, golden, HUNT_CONFIG.goldenChestPointMultiplier);
      const isNew = !s.itemCounts[index];
      const itemCounts = { ...s.itemCounts, [index]: (s.itemCounts[index] ?? 0) + 1 };
      const finds = s.finds + 1;
      const points = s.points + pointsAwarded;

      saveStore.save({ ...saveStore.load(), points, finds, itemCounts });

      return {
        digs,
        mode: 'win',
        itemCounts,
        finds,
        points,
        lastFound: {
          name: item.name,
          icon: item.icon,
          pointsAwarded,
          isNew,
          isGolden: golden,
          timesHeld: itemCounts[index],
        },
      };
    }),

  rebaseAll: (oldOrigin, newOrigin) =>
    set((s) => {
      const shift = (p: LocalPos) => rebaseOrigin(oldOrigin, newOrigin, p);
      return {
        treasure: s.treasure ? { ...s.treasure, ...shift(s.treasure) } : s.treasure,
        coins: s.coins.map((c) => ({ ...c, ...shift(c) })),
      };
    }),
}));
