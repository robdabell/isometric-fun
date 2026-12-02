import { project, rotateAroundZ, depthKey, DEFAULT_CAMERA, CAMERA_PRESETS } from '../src/plot/isometric';

describe('isometric projection', () => {
  it('projects the origin to the offset', () => {
    const p = project({ x: 0, y: 0, z: 0 }, 10, { x: 50, y: 60 });
    expect(p).toEqual({ x: 50, y: 60 });
  });

  it('moves +z up on screen by z·cos(elevation)·scale', () => {
    const a = project({ x: 1, y: 1, z: 0 }, 10, { x: 0, y: 0 });
    const b = project({ x: 1, y: 1, z: 2 }, 10, { x: 0, y: 0 });
    // Rigid rotation camera (ADR-006): +z lifts by z·cos(elevation)·scale.
    expect(b.y).toBeCloseTo(a.y - 2 * Math.cos((DEFAULT_CAMERA.elevation * Math.PI) / 180) * 10);
    expect(b.x).toBeCloseTo(a.x);
  });

  it('camera presets give distinct, sensible views of the same point', () => {
    const p = { x: 1, y: 0, z: 0.3 };
    const iso = project(p, 1, { x: 0, y: 0 }, CAMERA_PRESETS.iso.camera);
    const side = project(p, 1, { x: 0, y: 0 }, CAMERA_PRESETS.side.camera);
    const top = project(p, 1, { x: 0, y: 0 }, CAMERA_PRESETS.top.camera);
    // Top: elevation 90 → z drops out of the screen; azimuth 0 → x maps straight to screen x.
    expect(top.y).toBeCloseTo(0, 5);
    expect(top.x).toBeCloseTo(1);
    // Side: elevation 0 → screen y is exactly −z.
    expect(side.y).toBeCloseTo(-0.3, 5);
    expect(iso.x).not.toBeCloseTo(side.x, 3);
    expect(iso.y).not.toBeCloseTo(side.y, 3);
  });

  it('projects symmetric points symmetrically about the vertical axis', () => {
    const a = project({ x: 1, y: -1, z: 0 }, 10, { x: 0, y: 0 });
    const b = project({ x: -1, y: 1, z: 0 }, 10, { x: 0, y: 0 });
    expect(a.x).toBeCloseTo(-b.x);
    expect(a.y).toBeCloseTo(b.y);
  });

  it('rotateAroundZ(0) is identity and rotateAroundZ(π) flips x,y', () => {
    const p = { x: 1, y: 2, z: 3 };
    const r0 = rotateAroundZ(p, 0);
    expect(r0).toEqual(p);
    const rPi = rotateAroundZ(p, Math.PI);
    expect(rPi.x).toBeCloseTo(-1);
    expect(rPi.y).toBeCloseTo(-2);
    expect(rPi.z).toBe(3);
  });

  it('depthKey orders a farther grid point behind a nearer one', () => {
    // In this projection, larger (x+y) is deeper into the screen.
    const near = { x: -0.5, y: -0.5, z: 0 };
    const far = { x: 0.5, y: 0.5, z: 0 };
    expect(depthKey(far)).toBeGreaterThan(depthKey(near));
  });
});
