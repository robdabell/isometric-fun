/**
 * Pure isometric (2:1 dimetric) projection math.
 * No dependencies — fully unit-testable.
 *
 * Coordinate convention:
 *   x, y — floor plane (grid axes)
 *   z    — height (up on screen)
 *
 * Screen convention (SVG): +sx right, +sy down.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;

/**
 * Rotate a point around the Z axis (for optional camera orbit, ADR-002).
 * angle in radians; positive = counter-clockwise viewed from +Z.
 */
export function rotateAroundZ(p: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: p.x * c - p.y * s,
    y: p.x * s + p.y * c,
    z: p.z,
  };
}

/**
 * Project a 3D point to 2D screen space with a fixed isometric camera.
 * `scale` is pixels-per-world-unit; `offset` is a screen-space translation.
 */
export function project(
  p: Vec3,
  scale = 1,
  offset: Vec2 = { x: 0, y: 0 },
): Vec2 {
  return {
    x: offset.x + (p.x - p.y) * COS30 * scale,
    y: offset.y + (p.x + p.y) * SIN30 * scale - p.z * scale,
  };
}

/**
 * Depth key for painter's-algorithm sorting (ADR-005).
 * Larger = further into the screen = drawn first.
 * For the fixed isometric view, (x + y) dominates; z refines.
 */
export function depthKey(p: Vec3): number {
  return p.x + p.y + p.z * 0.0001;
}
