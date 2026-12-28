# Khazana — project rules for Claude

Mobile-first 2D (MapLibre, low "faceted" fill-extrusion 3D look) treasure
hunt on real streets. Read `khazana-game-rules.html` for the game rules
(reference only — **never edit that file**, it does not run).

## Engine pivot (read this first)

The game was rebuilt from a Three.js / React Three Fiber 3D engine to a
**MapLibre GL JS** 2D map. **Three.js is gone — do not bring it back.**
The old `world/`, `camera/` folders, `Scene.tsx`, `Player.tsx`,
`PlayerModel.tsx`, `HuntLoop.tsx` (R3F), `CoinsRenderer.tsx` (R3F),
`spots.ts`, `Minimap.tsx`, `CameraViewButton.tsx`, `DevJumpPanel.tsx`, and
the `human.glb` model were all deleted along with the `three` /
`@react-three/*` dependencies. What survived because it was already pure,
engine-agnostic logic: `world/geo.ts` (lat/lng ⇄ local-metres math),
`player/playerStore.ts` + `movement.ts`, `hunt/huntMath.ts` + `itemLogic.ts`
+ `sound.ts` + `huntStore.ts`, `ui/Joystick.tsx` + `KeyboardInput.tsx` +
their stores, `config/gameConfig.ts`, `device/`, `storage/`.

The "funky low-3D city" look (faceted buildings/trees, night/day themes)
comes entirely from MapLibre `fill-extrusion` layers, not from any 3D
engine — see `src/map/khazanaMapLook.ts` (converted from a plain-JS
reference the user supplied) and `src/map/khazanaMapStyle.json`.
`addGameLook(map, { theme })` builds the houses/trees sources from the
map's own loaded vector-tile features (`map.querySourceFeatures`) — no
custom tile-decoding worker is needed anymore.

## Current phase (post-pivot)

**Rebuilding on MapLibre — in progress.** Done so far:
- `src/map/MapView.tsx`: mounts the styled MapLibre map, runs the
  per-frame movement loop (joystick/keyboard → heading-relative move →
  lat/lng, with the existing local-metres rebase-on-long-walk logic), and
  drives the player marker + "Follow" camera (map re-centers and rotates
  to the player's heading every frame).
- `src/map/PlayerMarker.ts`: the on-map player puck — dark dot, gold ring,
  arrow, flat ground-aligned radar rings and a continuously sweeping beam
  (`pitchAlignment/rotationAlignment: 'map'` on the MapLibre Marker).
- `StartScreen.tsx` restyled to the deep-purple/gold look (no emoji, no
  character picker — that was tied to the deleted 3D model).

**Not done yet** (do not assume these work):
- Collectibles are not rendered or spawned on the map (old gold-diamond
  look from the reference screenshot still to build).
- The hunt loop (detector heat/beep/vibrate, coin pickup, dig-radius
  trigger, safe-spot picking for bury/coins) is disconnected — `HuntLoop`
  and `spots.ts` were deleted with the R3F/world code they depended on.
  `huntStore.ts`/`huntMath.ts` still work in isolation (unit-tested) but
  nothing currently ticks them against the player's live map position.
  Safe-spot picking should likely reuse `map.querySourceFeatures` the same
  way `khazanaMapLook.ts` does, instead of rebuilding a tile-decode
  pipeline.
- View switching (Follow / North-up / Area view) — only Follow exists.
- Camera views, minimap, dev-jump teleport panel — removed with the 3D
  code, not yet rebuilt for the map.

## Commands

- `npm run dev` — start the dev server
- `npm run build` — typecheck + production build
- `npm run typecheck` — `tsc -b --noEmit`
- `npm run lint` — ESLint
- `npm run format` — Prettier write
- `npm test` — Vitest unit tests
- `npm run test:e2e` — Playwright (currently has no spec file; the old
  one drove the 3D joystick/dig flow and was deleted with it)

## Architecture rules (do not violate without updating this file)

- **MapLibre only for rendering/3D look.** The faceted building/tree look
  comes from `fill-extrusion` layers in `khazanaMapLook.ts`, driven by
  `khazanaMapStyle.json`. Do not add Three.js, React Three Fiber, or any
  other 3D engine back in.
- **Feature folders**: `map/`, `player/`, `hunt/`, `items/`, `ui/`,
  `device/`, `storage/`, `config/`, plus the surviving `world/geo.ts`.
  Pure/testable logic (geo math, movement math, scoring) must not import
  MapLibre or React — keep it unit-testable without a browser.
- **`device/`** is the only code allowed to touch `navigator.geolocation`,
  `DeviceMotionEvent`, or `navigator.vibrate`. Game code imports `device`
  from `src/device/index.ts`. This is the seam for a future Capacitor
  implementation (native Android/iOS) — **do not add Capacitor yet**.
- **`storage/`** is the only code allowed to touch `localStorage`. Game
  code imports `saveStore` from `src/storage/index.ts`. This is the seam
  for a future Supabase-backed store (login, leaderboard) — **do not add
  Supabase yet**.
- **`src/config/gameConfig.ts`** is the single file for tunable numbers and
  content: items, points, dig/detector radii, camera zoom/pitch, default
  home location. Don't hardcode these elsewhere.
- **Tile URL is never hardcoded.** Always resolve it at runtime from
  `https://tiles.openfreemap.org/planet` (see `khazanaMapStyle.json`'s
  `sources.omt.url`).
- **Never invent buildings/trees beyond what `khazanaMapLook.ts` already
  does** from real OSM data + its own seeded fill — no fabricated content
  on top of that.
- **Location privacy**: GPS position never leaves the device except as
  part of a map tile request. No analytics, no server of our own yet.
- Do not use Pokémon names, characters, artwork, or a copied interface.

## Phase checklist (pre-pivot numbering kept for history)

1. ~~Automatic 3D world, joystick+keyboard movement, third-person
   camera.~~ **Superseded by the MapLibre pivot.**
2. ~~Animated rigged humans, 4 camera views, camera collision,
   minimap.~~ **Superseded by the MapLibre pivot.**
3. Detector heat, coins, digging, items, points, sound — **logic was
   built and unit-tested in the 3D version; needs re-wiring onto the map
   (next step).**
4. Building detail, street objects, pedestrians, lighting, quality tiers
   — **largely replaced by `khazanaMapLook.ts`'s building/tree
   generation; revisit what's still missing once the hunt loop is back.**
5. GPS walking, safety rules, installable PWA.
6. README with exact GitHub + Vercel deploy steps. **Never deploy or push
   without being asked.**

## Working agreement

Build one step at a time. After each step: run typecheck, tests and
build, open the app and check it, report what to look at, and wait for an
OK before continuing to the next step.
