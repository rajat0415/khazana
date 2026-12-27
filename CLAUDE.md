# Khazana — project rules for Claude

Mobile-first 3D treasure hunt on real streets. Read `khazana-game-rules.html`
for the game rules (reference only — **never edit that file**, it does not run).

## Current phase

**Phase 1 — in progress.** Automatic world generation from any location,
true-scale streets and buildings, stand-in player, joystick movement,
third-person camera. Not yet built/verified: see "Phase checklist" below.

## Commands

- `npm run dev` — start the dev server
- `npm run build` — typecheck + production build
- `npm run typecheck` — `tsc -b --noEmit`
- `npm run lint` — ESLint
- `npm run format` — Prettier write
- `npm test` — Vitest unit tests
- `npm run test:e2e` — Playwright (starts its own dev server)

## Architecture rules (do not violate without updating this file)

- **1 unit = 1 metre**, everywhere. Player height 1.7m. Never scale the
  player up or buildings down to "make things visible."
- **Feature folders**: `world/`, `player/`, `camera/`, `hunt/`, `items/`,
  `ui/`, `device/`, `storage/`, `config/`. Pure/testable logic (geo math,
  seeded generation, chunking, movement math, scoring) must not import
  Three.js or React — keep it unit-testable without a browser.
- **`device/`** is the only code allowed to touch `navigator.geolocation`,
  `DeviceMotionEvent`, or `navigator.vibrate`. Game code imports `device`
  from `src/device/index.ts`. This is the seam for a future Capacitor
  implementation (native Android/iOS) — **do not add Capacitor yet**.
- **`storage/`** is the only code allowed to touch `localStorage`. Game code
  imports `saveStore` from `src/storage/index.ts`. This is the seam for a
  future Supabase-backed store (login, leaderboard) — **do not add
  Supabase yet**.
- **`src/config/gameConfig.ts`** is the single file for tunable numbers and
  content: items, points, dig/detector radii, chunk size, load radius,
  camera distances, default home location. Don't hardcode these elsewhere.
- **Tile URL is never hardcoded.** Always resolve it at runtime from
  `https://tiles.openfreemap.org/planet` (see `src/world/tiles.ts`).
- **Tile decoding happens in a Web Worker** (`src/world/worker/world.worker.ts`).
  Never decode vector tiles on the main thread.
- **Seeded generation only.** Anything derived from "no mapped data here"
  (building height fallback, tree fill, colours) must be a pure function of
  position (see `src/world/rng.ts`), so the same place looks the same on
  every visit and every phone.
- **Never invent buildings.** Sparse areas get trees/ground fill, never
  fabricated buildings, per the game rules.
- **Location privacy**: GPS position never leaves the device except as part
  of a map tile request. No analytics, no server of our own yet.
- Do not use Pokémon names, characters, artwork, or a copied interface.

## Phase checklist

1. Automatic world, true-scale streets/buildings, stand-in player, joystick,
   third-person camera. **(current)**
2. Animated rigged humans, all 4 camera views, camera collision, minimap.
3. Detector heat, coins, digging, items, points, sound.
4. Building detail (windows/shopfronts/roofs), street objects, pedestrians,
   lighting, quality tiers.
5. GPS walking, safety rules, installable PWA.
6. README with exact GitHub + Vercel deploy steps. **Never deploy or push
   without being asked.**

## Working agreement

Build one phase at a time. After each phase: run typecheck, tests and
build, open the app and check it, report what to look at, and wait for an
OK before continuing to the next phase.
