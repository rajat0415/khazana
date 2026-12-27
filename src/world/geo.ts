// Local metres coordinate system: x is east, y is north, measured from an
// origin lat/lng ("org"). 1 unit = 1 metre. The origin is re-based when the
// player wanders far from it, so float precision stays accurate on long walks.
import { WORLD_CONFIG } from '../config/gameConfig';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface LocalPos {
  x: number;
  y: number;
}

const METRES_PER_DEG_LAT = 110_540;

function metresPerDegLng(latDeg: number): number {
  return 111_320 * Math.cos((latDeg * Math.PI) / 180);
}

/** Convert a lat/lng to local metres relative to origin. */
export function toLocal(org: LatLng, p: LatLng): LocalPos {
  const mPerLng = metresPerDegLng(org.lat);
  return {
    x: (p.lng - org.lng) * mPerLng,
    y: (p.lat - org.lat) * METRES_PER_DEG_LAT,
  };
}

/** Convert local metres relative to origin back to lat/lng. */
export function toLatLng(org: LatLng, p: LocalPos): LatLng {
  const mPerLng = metresPerDegLng(org.lat);
  return {
    lat: org.lat + p.y / METRES_PER_DEG_LAT,
    lng: org.lng + p.x / mPerLng,
  };
}

/**
 * Re-base the origin to a new lat/lng, returning the player's local position
 * adjusted so their world-space position is unchanged (within rounding).
 */
export function rebaseOrigin(
  oldOrg: LatLng,
  newOrg: LatLng,
  playerLocal: LocalPos,
): LocalPos {
  const playerLatLng = toLatLng(oldOrg, playerLocal);
  return toLocal(newOrg, playerLatLng);
}

export const REBASE_DISTANCE_M = WORLD_CONFIG.rebaseDistanceM;

export function distance(a: LocalPos, b: LocalPos): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
