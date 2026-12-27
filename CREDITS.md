# Credits

## Map data

- **OpenStreetMap** contributors — map data. © OpenStreetMap contributors,
  https://www.openstreetmap.org/copyright (ODbL).
- **OpenMapTiles** — vector tile schema. https://openmaptiles.org/ (BSD-3-Clause schema).
- **OpenFreeMap** — tile hosting, https://openfreemap.org/ (tiles served free,
  no API key; URL resolved at runtime, never hardcoded).

## Phase 1 placeholder assets

The Phase 1 stand-in player and trees are plain Three.js primitives
(spheres/cylinders/capsules/icosahedra) generated in code — no external
assets, no licence to track.

## Phase 2 assets

- **Animated Human (low-poly, rigged)** by Quaternius —
  https://opengameart.org/content/animated-human-low-poly
  Licence: **CC0** (public domain, no attribution required; confirmed on
  the OpenGameArt page). Original download was FBX; converted to glTF
  binary (`public/models/human.glb`) with `assimpjs` (MIT-licensed
  WASM build of Assimp) since no GLB export was provided upstream.
  Includes a rigged skeleton with Idle / Walk / Run / Jump / Punch / Death /
  Working animation clips, and four built-in skin-tone texture variants.

### Known gap: a second, distinct body for "a man and a woman"

The game rules ask for at least one male- and one female-presenting
character. The Quaternius pack above is a single generic rigged body
(it only varies by skin-tone texture, not by body shape), so for now
Phase 2 offers **one shared mesh with two colour/outfit tints** as a
stand-in "character select," not two distinct body shapes. A real second
body (e.g. a CC0 female-presenting rigged character) can be dropped into
`public/models/` and wired into `PlayerModel.tsx`'s character list later
without touching any other game code — the model is loaded behind that
one component. Candidates not yet verified/downloaded: Kay Lousberg's
"KayKit — Character Pack: Adventurers" (CC0, itch.io) and other
Quaternius character packs on OpenGameArt.
