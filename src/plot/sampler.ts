/**
 * Samples a surface fn over an N×N grid and produces depth-sorted quads
 * ready for SVG rendering (ADR-005).
 */
import {
  depthKey,
  depthKeyV1,
  DEFAULT_CAMERA,
  project,
  projectV1,
  type Camera,
  type Vec2,
  type Vec3,
} from './isometric';
import type { SurfaceFn } from '../formulas';

export interface PlotQuad {
  /** Projected corners in screen space, order: (x,y), (x+dx,y), (x+dx,y+dy), (x,y+dy). */
  pts: [Vec2, Vec2, Vec2, Vec2];
  /** Mean height — drives shading. */
  z: number;
  /** Normalized depth for sorting (larger = further back). */
  depth: number;
}

export interface SampledSurface {
  quads: PlotQuad[];
  /** All projected grid points (i from 0..n, j from 0..n) for wireframe. */
  points: Vec2[];
  /** Height of each lattice point, same index order as `points` — for dot shading. */
  pointZs: number[];
  n: number;
  /** [minZ, maxZ] of the surface — for shading normalization. */
  zRange: [number, number];
}

export interface SamplerOptions {
  n: number;
  scale: number;
  offset: Vec2;
  /** Orbit camera; defaults to the classic isometric view (ADR-006). */
  camera?: Camera;
  /** 'v1' = original dimetric (be6e3a8) · 'camera' = ADR-0006 orbit camera. */
  projection?: 'v1' | 'camera';
}

/**
 * Evaluate f over an (n+1)×(n+1) lattice spanning [-1,1]² and build quads.
 * Result is sorted back-to-front (draw order = array order).
 */
export function sampleSurface(
  f: SurfaceFn,
  t: number,
  { n, scale, offset, camera = DEFAULT_CAMERA, projection = 'camera' }: SamplerOptions,
): SampledSurface {
  const step = 2 / n;
  const lattice: Vec3[] = [];
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) {
      const x = -1 + i * step;
      const y = -1 + j * step;
      const z = f(x, y, t);
      lattice.push({ x, y, z });
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  }
  if (!isFinite(minZ)) { minZ = 0; maxZ = 1; }

  const projectIdx = (i: number, j: number): Vec2 =>
    projection === 'v1'
      ? projectV1(lattice[i * (n + 1) + j], scale, offset)
      : project(lattice[i * (n + 1) + j], scale, offset, camera);

  const quads: PlotQuad[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const a = lattice[i * (n + 1) + j];
      const b = lattice[i * (n + 1) + (j + 1)];
      const c = lattice[(i + 1) * (n + 1) + (j + 1)];
      const d = lattice[(i + 1) * (n + 1) + j];
      quads.push({
        pts: [projectIdx(i, j), projectIdx(i, j + 1), projectIdx(i + 1, j + 1), projectIdx(i + 1, j)],
        z: (a.z + b.z + c.z + d.z) / 4,
        depth:
          projection === 'v1'
            ? (depthKeyV1(a) + depthKeyV1(b) + depthKeyV1(c) + depthKeyV1(d)) / 4
            : (depthKey(a, camera) + depthKey(b, camera) + depthKey(c, camera) + depthKey(d, camera)) / 4,
      });
    }
  }
  quads.sort((q1, q2) => q1.depth - q2.depth);

  const points: Vec2[] = new Array((n + 1) * (n + 1));
  const pointZs: number[] = new Array((n + 1) * (n + 1));
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) {
      const k = i * (n + 1) + j;
      points[k] = projectIdx(i, j);
      pointZs[k] = lattice[k].z;
    }
  }

  return { quads, points, pointZs, n, zRange: [minZ, maxZ] };
}
