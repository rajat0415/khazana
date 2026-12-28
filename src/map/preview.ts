// Standalone MapLibre preview for the new 2D game look — not part of the app yet.
// Verifies khazanaMapStyle.json + khazanaMapLook.ts render both themes before
// the rest of the game is wired onto MapLibre.
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import style from './khazanaMapStyle.json';
import { addGameLook, CAMERA, type GameLook, type ThemeName } from './khazanaMapLook';
import { WORLD_CONFIG } from '../config/gameConfig';

const params = new URLSearchParams(location.search);
const lat = params.has('lat') ? Number(params.get('lat')) : WORLD_CONFIG.defaultHome.lat;
const lng = params.has('lng') ? Number(params.get('lng')) : WORLD_CONFIG.defaultHome.lng;

const map = new maplibregl.Map({
  container: 'map',
  style: style as unknown as maplibregl.StyleSpecification,
  center: [lng, lat],
  zoom: CAMERA.zoom,
  pitch: CAMERA.pitch,
  bearing: 0,
});

let look: GameLook | null = null;
map.on('load', () => {
  look = addGameLook(map, { theme: 'night' });
  (window as unknown as { setPreviewTheme: (t: ThemeName) => void }).setPreviewTheme = (t: ThemeName) => look?.setTheme(t);
  (window as unknown as { previewReady: boolean }).previewReady = true;
  (window as unknown as { previewMap: maplibregl.Map }).previewMap = map;
});
