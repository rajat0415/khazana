// Khazana game look: low 3D buildings and trees in funky colours, night and day.
// Use with khazanaMapStyle.json:
//   map.on('load', () => { const look = addGameLook(map, { theme: 'night' }); look.setTheme('day'); })
// THEMES[name].gold and .radar are the colours for collectibles and the detector.
import type { Map as MapLibreMap, GeoJSONSource } from 'maplibre-gl';

export interface ThemeDef {
  map: Record<string, string>;
  roof: string[];
  wall: string[];
  tree: string[];
  text: [string, string];
  gold: string;
  radar: string;
}

export type ThemeName = 'night' | 'day';

export const THEMES: Record<ThemeName, ThemeDef> = {
  night: {
    map: {
      land: '#1b1145',
      home: '#20154f',
      work: '#241a58',
      school: '#2c1c66',
      green: '#0f4a55',
      wood: '#0c5a57',
      park: '#0f6b5e',
      play: '#138067',
      water: '#0a7fc4',
      shore: '#29d3ff',
      stream: '#0a7fc4',
      foot: '#9a7bea',
      c1: '#0b0520',
      c2: '#0b0520',
      c3: '#7a1f5c',
      r1: '#7d6bd0',
      r2: '#a08af0',
      r3: '#ff5fa2',
      rail: '#3a1f8a',
      rail2: '#29d3ff',
    },
    roof: ['#ff4f8b', '#8b5cff', '#3d8bff', '#1fc8c8', '#6a45e8', '#c04be0', '#ff8a3d', '#2f6be0'],
    wall: ['#a02a6e', '#4d2fb0', '#2450b5', '#137a8c', '#3a249c', '#74289c', '#b04a3a', '#1d3f9c'],
    tree: ['#3b2470', '#0fa37e', '#3fe0ab'],
    text: ['#f1eaff', '#1b1145'],
    gold: '#ffd447',
    radar: '#ffffff',
  },
  day: {
    map: {
      land: '#ddd5fb',
      home: '#e6dffd',
      work: '#d3cbf3',
      school: '#f3dcf5',
      green: '#a6e6cb',
      wood: '#7fd8b4',
      park: '#8ee0bd',
      play: '#6fd3b0',
      water: '#3bb8f5',
      shore: '#1c8fd0',
      stream: '#3bb8f5',
      foot: '#8a6bd8',
      c1: '#a393e6',
      c2: '#8f7ce0',
      c3: '#c43a7c',
      r1: '#ffffff',
      r2: '#fff3c4',
      r3: '#ff8fbd',
      rail: '#5b36b8',
      rail2: '#b9a4ff',
    },
    roof: ['#ff4f8b', '#8b5cff', '#3d8bff', '#1fc8c8', '#6a45e8', '#c04be0', '#ff8a3d', '#2f6be0'],
    wall: ['#a02a6e', '#4d2fb0', '#2450b5', '#137a8c', '#3a249c', '#74289c', '#b04a3a', '#1d3f9c'],
    tree: ['#3b2470', '#0fa37e', '#3fe0ab'],
    text: ['#2a1766', '#ffffff'],
    gold: '#c98a00',
    radar: '#2a1766',
  },
};

export const CAMERA = { pitch: 42, zoom: 18 };

type Point = [number, number];
type Ring = Point[];
type BBox = [number, number, number, number];
interface RingBox { r: Ring; b: BBox }
type Segment = [number, number, number, number, number];
type Geometry =
  | { type: 'Polygon'; coordinates: Point[][] }
  | { type: 'MultiPolygon'; coordinates: Point[][][] }
  | { type: 'LineString'; coordinates: Point[] }
  | { type: 'MultiLineString'; coordinates: Point[][] }
  | { type: string; coordinates: unknown };
interface Feature {
  type: 'Feature';
  properties: Record<string, unknown>;
  geometry: Geometry;
}
interface FeatureCollection {
  type: 'FeatureCollection';
  features: Feature[];
}

export interface GameLook {
  setTheme: (name: ThemeName) => void;
}

export function addGameLook(map: MapLibreMap, opt: { radius?: number; theme?: ThemeName } = {}): GameLook {
  const SRC = 'omt';
  const R = opt.radius || 600;
  const COLOURS = 8;
  const rnd = (a: number, b: number, k: number) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  let o: Point | null = null;
  let last: Point | null = null;
  const mx = () => 111320 * Math.cos((o as Point)[1] * (Math.PI / 180));
  const xy = (p: Point): Point => [(p[0] - (o as Point)[0]) * mx(), ((o as Point)[1] - p[1]) * 110540];
  const ll = (x: number, y: number): Point => [(o as Point)[0] + x / mx(), (o as Point)[1] - y / 110540];
  const polys = (g: Geometry): Point[][][] =>
    g.type === 'Polygon' ? [g.coordinates as Point[][]] : g.type === 'MultiPolygon' ? (g.coordinates as Point[][][]) : [];
  const lines = (g: Geometry): Point[][] =>
    g.type === 'LineString' ? [g.coordinates as Point[]] : g.type === 'MultiLineString' ? (g.coordinates as Point[][]) : [];
  const hit = (r: Ring, x: number, y: number) => {
    let k = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [a, b] = r[i];
      const [u, v] = r[j];
      if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) k = !k;
    }
    return k;
  };
  const box = (r: Ring): BBox =>
    r.reduce<BBox>((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
  const inAny = (L: RingBox[], x: number, y: number) => L.some((q) => x > q.b[0] && x < q.b[2] && y > q.b[1] && y < q.b[3] && hit(q.r, x, y));
  const seg = (s: Segment, x: number, y: number) => {
    const u = s[2] - s[0];
    const v = s[3] - s[1];
    const t = Math.max(0, Math.min(1, ((x - s[0]) * u + (y - s[1]) * v) / (u * u + v * v || 1)));
    return Math.hypot(x - s[0] - u * t, y - s[1] - v * t);
  };
  const near = (b: BBox) => b[0] < R && b[2] > -R && b[1] < R && b[3] > -R;
  const get = (layer: string, ok?: (props: Record<string, unknown>) => boolean) =>
    map.querySourceFeatures(SRC, { sourceLayer: layer }).filter((f) => !ok || ok(f.properties as Record<string, unknown>));
  const FC = (features: Feature[]): FeatureCollection => ({ type: 'FeatureCollection', features });

  map.addSource('houses', { type: 'geojson', data: FC([]) });
  map.addSource('trees', { type: 'geojson', data: FC([]) });
  const low = ['*', 0.5, ['get', 'h']]; // half height keeps the streets visible
  const ex = (id: string, source: string, paint: Record<string, unknown>) =>
    map.addLayer({ id, type: 'fill-extrusion', source, paint } as never, 'street-names');
  ex('trees', 'trees', { 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'] });
  ex('b-wall', 'houses', { 'fill-extrusion-height': low });
  ex('b-roof', 'houses', { 'fill-extrusion-base': low, 'fill-extrusion-height': ['+', low, 0.5] });
  map.setLight({ anchor: 'viewport', position: [1.4, 210, 35], color: '#ffffff', intensity: 0.35 });
  const ring = (x: number, y: number, r: number): Point[][] => [
    Array.from({ length: 9 }, (_, i) => ll(x + Math.cos(i * (Math.PI / 4) + 0.39) * r, y + Math.sin(i * (Math.PI / 4) + 0.39) * r)),
  ];

  const build = () => {
    const c = map.getCenter();
    o = [c.lng, c.lat];
    const B: RingBox[] = [];
    const houses: Feature[] = [];
    const seen = new Set<string>();
    for (const f of get('building')) {
      const real = (f.properties.render_height as number) || 0;
      for (const p of polys(f.geometry)) {
        const r = p[0].map(xy);
        const b = box(r);
        if (!near(b)) continue;
        const cx = p[0].reduce((s, q) => s + q[0], 0) / p[0].length;
        const cy = p[0].reduce((s, q) => s + q[1], 0) / p[0].length;
        const A = Math.round(cx * 2e4);
        const Q = Math.round(cy * 2e4);
        const key = A + ',' + Q + ',' + p[0].length;
        if (seen.has(key)) continue;
        seen.add(key);
        const n = Math.floor(rnd(A, Q, 1) * COLOURS);
        B.push({ r, b });
        houses.push({
          type: 'Feature',
          properties: { n, h: real > 5 ? Math.min(real, 60) : 6.4 + Math.floor(rnd(A, Q, 2) * 4) * 3.2 },
          geometry: { type: 'Polygon', coordinates: p },
        });
      }
    }
    if (!houses.length) return;
    last = o;
    const green: RingBox[] = [...get('park'), ...get('landcover', (p) => p.class === 'wood' || p.class === 'grass')]
      .flatMap((f) => polys(f.geometry))
      .map((p) => {
        const r = p[0].map(xy);
        return { r, b: box(r) };
      })
      .filter((q) => near(q.b));
    const wet: RingBox[] = get('water')
      .flatMap((f) => polys(f.geometry))
      .map((p) => {
        const r = p[0].map(xy);
        return { r, b: box(r) };
      })
      .filter((q) => near(q.b));
    const road: Segment[] = [];
    for (const f of get('transportation')) {
      for (const l of lines(f.geometry)) {
        const q = l.map(xy);
        const cls = (f.properties.class as string) || '';
        const w = /primary|trunk|motorway/.test(cls) ? 13 : /secondary|tertiary/.test(cls) ? 10 : 7;
        for (let i = 1; i < q.length; i++) {
          const s: Segment = [q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], w];
          if (seg(s, 0, 0) < R) road.push(s);
        }
      }
    }
    const grid = new Map<string, Segment[]>();
    const G = 40;
    road.forEach((s) => {
      for (let i = Math.floor((Math.min(s[0], s[2]) - 14) / G); i <= (Math.max(s[0], s[2]) + 14) / G; i++) {
        for (let j = Math.floor((Math.min(s[1], s[3]) - 14) / G); j <= (Math.max(s[1], s[3]) + 14) / G; j++) {
          const k = i + ',' + j;
          const bucket = grid.get(k);
          if (bucket) bucket.push(s);
          else grid.set(k, [s]);
        }
      }
    });
    const trees: Feature[] = [];
    const C = 11;
    const ox = Math.round((o[0] * mx()) / C);
    const oy = Math.round((-o[1] * 110540) / C);
    const dx = ox * C - o[0] * mx();
    const dy = oy * C + o[1] * 110540;
    for (let i = -Math.floor(R / C); i < R / C; i++) {
      for (let j = -Math.floor(R / C); j < R / C; j++) {
        const a = ox + i;
        const b = oy + j;
        const x = (i + rnd(a, b, 1) * 0.8) * C + dx;
        const y = (j + rnd(a, b, 2) * 0.8) * C + dy;
        const e = rnd(a, b, 3);
        const park = inAny(green, x, y);
        if (
          e > (park ? 0.5 : 0.2) ||
          [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some((q) => inAny(B, x + q[0], y + q[1])) ||
          inAny(wet, x, y)
        )
          continue;
        if ((grid.get(Math.floor(x / G) + ',' + Math.floor(y / G)) || []).some((s) => seg(s, x, y) < s[4])) continue;
        const z = 0.8 + rnd(a, b, 4) * 0.5;
        for (const [r, lo, hi, n] of [
          [0.45, 0, 2, 0],
          [2.7, 1.8, 4.6, 1],
          [1.8, 4.6, 6.4, 2],
        ]) {
          trees.push({ type: 'Feature', properties: { n, b: lo * z, h: hi * z }, geometry: { type: 'Polygon', coordinates: ring(x, y, r * z) } });
        }
      }
    }
    (map.getSource('houses') as GeoJSONSource).setData(FC(houses));
    (map.getSource('trees') as GeoJSONSource).setData(FC(trees));
    for (const l of ['shadow', 'wall', 'roof']) if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', 'none');
  };
  map.on('idle', () => {
    const c = map.getCenter();
    if (!last || Math.hypot((c.lng - last[0]) * 108000, (c.lat - last[1]) * 110540) > R * 0.4) build();
  });
  const setTheme = (name: ThemeName) => {
    const t = THEMES[name];
    const set = (l: string, k: string, v: unknown) => {
      const layer = map.getLayer(l);
      if (layer) map.setPaintProperty(l, k as never, v as never);
    };
    for (const id in t.map) {
      const l = map.getLayer(id);
      if (l) set(id, l.type + '-color', t.map[id]);
    }
    const pick = (L: string[]) => ['match', ['get', 'n'], ...L.slice(0, -1).flatMap((c, i) => [i, c]), L[L.length - 1]];
    set('b-wall', 'fill-extrusion-color', pick(t.wall));
    set('b-roof', 'fill-extrusion-color', pick(t.roof));
    set('trees', 'fill-extrusion-color', pick(t.tree));
    set('roof', 'fill-color', t.wall[4]);
    for (const l of ['street-names', 'places', 'areas']) {
      set(l, 'text-color', t.text[0]);
      set(l, 'text-halo-color', t.text[1]);
    }
  };
  setTheme(opt.theme || 'night');
  return { setTheme };
}
