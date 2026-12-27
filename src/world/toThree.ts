// Local-metres (x east, y north) to Three.js scene axes (x east, z = -north)
// convention, used consistently by every renderer so geometry lines up.
export function toThreeXZ(x: number, y: number): [number, number] {
  return [x, -y];
}

/** Our heading (radians, 0 = north, clockwise) to a Three.js Object3D rotation.y. */
export function headingToThreeRotationY(heading: number): number {
  return -heading;
}
