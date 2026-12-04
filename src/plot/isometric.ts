/**
 * Isometric / orthographic camera projection (ADR-002, extended by ADR-006).
 *
 * A world point (x, y, z) is transformed by an orbit camera:
 *   1. Rz(azimuth)   — spin around the vertical (z) axis
 *   2. Rx(elevation) — tilt up from a side view (0 deg) to a top view (90 deg)
 * then orthographically projected:
 *   screen x = x1
 *   screen y = -(y1*sin(phi) + z*cos(phi))   (SVG y grows downward, so we negate)
 *
 * Depth for the painter's algorithm = y1*cos(phi) - z*sin(phi)
 * (distance into the screen; larger means farther, drawn first).
 */

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Point {
  x: number;
  y: number;
}

/** v1 type names, kept as aliases so existing call sites compile unchanged. */
export type Vec3 = Point3D;
export type Vec2 = Point;

export interface Camera {
  /** Degrees. Rotation around the vertical (z) axis. */
  azimuth: number;
  /** Degrees. 0 = side view, 90 = looking straight down. */
  elevation: number;
}

export const DEG = Math.PI / 180;

export const CAMERA_PRESETS: Record<string, { label: string; camera: Camera }> = {
  iso: { label: 'Iso', camera: { azimuth: 45, elevation: 35.264 } },
  side: { label: 'Side', camera: { azimuth: 0, elevation: 0 } },
  top: { label: 'Top', camera: { azimuth: 0, elevation: 90 } },
};

/** Classic isometric view — the v1 default, kept as the default camera. */
export const DEFAULT_CAMERA: Camera = CAMERA_PRESETS.iso.camera;

interface Frame {
  ct: number;
  st: number;
  cp: number;
  sp: number;
}

function cameraFrame(cam: Camera): Frame {
  const th = cam.azimuth * DEG;
  const ph = cam.elevation * DEG;
  return {
    ct: Math.cos(th),
    st: Math.sin(th),
    cp: Math.cos(ph),
    sp: Math.sin(ph),
  };
}

/**
 * Project a world point to screen space.
 *
 * @param p      world point (x, y across the grid; z = height)
 * @param scale  pixels per world unit
 * @param offset screen-space translation (usually the canvas centre)
 * @param cam    orbit camera; defaults to the classic isometric view
 */
export function project(p: Point3D, scale: number, offset: Point, cam: Camera = DEFAULT_CAMERA): Point {
  const { ct, st, sp, cp } = cameraFrame(cam);
  const x1 = p.x * ct - p.y * st; // spin around z
  const y1 = p.x * st + p.y * ct;
  const vertical = y1 * sp + p.z * cp; // screen-up component
  return {
    x: offset.x + x1 * scale,
    y: offset.y - vertical * scale,
  };
}

/**
 * Depth key for painter's-algorithm sorting (ADR-005): larger = farther away.
 * Sort quads descending and draw back-to-front.
 */
export function depthKey(p: Point3D, cam: Camera = DEFAULT_CAMERA): number {
  const { st, ct, sp, cp } = cameraFrame(cam);
  const y1 = p.x * st + p.y * ct;
  return y1 * cp - p.z * sp;
}

/**
 * Rotate a point around the z-axis (pure math, no projection) — handy for tests
 * and for rotating a surface instead of the camera.
 */
export function rotateAroundZ(p: Point3D, angle: number): Point3D {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: p.x * c - p.y * s,
    y: p.x * s + p.y * c,
    z: p.z,
  };
}

// ---------------------------------------------------------------------------
// v1 dimetric projection — the exact original math from be6e3a8 (pre-ADR-0006).
// 2:1 isometric: x' = (x − y)·cos30, y' = (x + y)·sin30 − z. The `/` route
// samples with this so it stays the faithful original; `/v2` uses the camera.
// ---------------------------------------------------------------------------

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;

export function projectV1(
  p: Point3D,
  scale = 1,
  offset: Vec2 = { x: 0, y: 0 },
): Vec2 {
  return {
    x: offset.x + (p.x - p.y) * COS30 * scale,
    y: offset.y + (p.x + p.y) * SIN30 * scale - p.z * scale,
  };
}

export function depthKeyV1(p: Point3D): number {
  return p.x + p.y + p.z * 0.0001;
}
