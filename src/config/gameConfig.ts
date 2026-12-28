// Single place for the numbers and content that define how the game feels.
// Edit here, not scattered through world/hunt/items logic.

export const WORLD_CONFIG = {
  /** Size of one world chunk, in metres. */
  chunkSizeM: 100,
  /** Chunks are kept loaded within this radius of the player, in metres. */
  loadRadiusM: 300,
  /** Re-base the local-metre origin once the player strays this far from it. */
  rebaseDistanceM: 2000,
  /** Vector tile zoom read from OpenFreeMap (OpenMapTiles schema max zoom). */
  tileMaxZoom: 14,
  /** Default start location: Nallurhalli metro station, Bengaluru. */
  defaultHome: { lat: 12.976528, lng: 77.724763 },
} as const;

export const BUILDING_CONFIG = {
  floorHeightM: 3.2,
  minFloors: 2,
  maxFloors: 5,
} as const;

export const PLAYER_CONFIG = {
  heightM: 1.7,
  walkSpeedMS: 4.5,
  runSpeedMS: 3.2,
} as const;

export const CAMERA_CONFIG = {
  thirdPersonDistanceM: 4,
  overShoulderDistanceM: 1.5,
  firstPersonEyeHeightM: 1.6,
  birdsEyeHeightM: 40,
  /** Pinch-to-zoom range for the third-person view. */
  minZoomM: 1.8,
  maxZoomM: 9,
} as const;

/** One item definition: name, point value, rarity weight (used for
 * weighted random pick), and an SVG icon body (no outer <svg> tag). */
export interface ItemDef {
  name: string;
  points: number;
  weight: number;
  icon: string;
}

export const ITEMS: ItemDef[] = [
  {
    name: 'Old coin',
    points: 10,
    weight: 24,
    icon: '<circle cx="40" cy="42" r="28" fill="#a4571d"/><circle cx="40" cy="38" r="28" fill="#e08a35"/>',
  },
  {
    name: 'Glass marble',
    points: 10,
    weight: 22,
    icon: '<circle cx="40" cy="40" r="28" fill="#2f9fd6"/><path d="M20 46q20-34 42-8-14 32-42 8z" fill="#e4572e"/>',
  },
  {
    name: 'Spinning top',
    points: 20,
    weight: 18,
    icon: '<path d="M12 32q28-20 56 0-4 24-28 40-24-16-28-40z" fill="#d6336c"/>',
  },
  {
    name: 'Brass bell',
    points: 20,
    weight: 14,
    icon: '<path d="M20 58q6-10 6-22 2-16 14-16t14 16q0 12 6 22z" fill="#d99a1c"/>',
  },
  {
    name: 'Clay lamp',
    points: 30,
    weight: 9,
    icon: '<path d="M8 40h64q-4 26-32 28Q12 66 8 40z" fill="#b5482a"/>',
  },
  {
    name: 'Palace key',
    points: 40,
    weight: 7,
    icon: '<circle cx="40" cy="22" r="13" fill="none" stroke="#5b4bc4" stroke-width="7"/>',
  },
  {
    name: 'Royal conch',
    points: 60,
    weight: 4,
    icon: '<path d="M12 46Q14 14 50 12q22 4 18 24-6 30-40 32 6-12-16-22z" fill="#ffd9c7"/>',
  },
  {
    name: 'Lost crown',
    points: 100,
    weight: 2,
    icon: '<path d="M10 60L6 24l18 14L40 12l16 26 18-14-4 36z" fill="#e8a200"/>',
  },
];

export const HUNT_CONFIG = {
  /** Every Nth find (0-indexed count % N == N-1) is a golden chest. */
  goldenChestEvery: 4,
  goldenChestPointMultiplier: 2,
  /** Only the 4 rarest items (by array order) can come from a golden chest. */
  goldenChestPoolSize: 4,
  /** Treasure is buried this far from the player when playing on the joystick. */
  buryDistanceJoystickM: { min: 55, max: 120 },
  /** Treasure is buried this far from the player when walking for real. */
  buryDistanceWalkM: { min: 50, max: 130 },
  /** Dig starts once within this distance on the joystick. */
  digRadiusJoystickM: 4,
  /** Dig radius when walking for real: clamped between these, scaled by GPS accuracy. */
  digRadiusWalkM: { min: 8, max: 15 },
  /** Street coin pickup radius. */
  coinPickupJoystickM: 5,
  coinPickupWalkM: 9,
  coinPointValue: 1,
  /** Pause the hunt above this walking speed (km/h) — likely a vehicle, not a walk. */
  maxWalkSpeedKmh: 15,
} as const;
