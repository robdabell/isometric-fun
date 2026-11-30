import { project, rotateAroundZ, depthKey } from '../src/plot/isometric';

describe('isometric projection', () => {
  it('projects the origin to the offset', () => {
    const p = project({ x: 0, y: 0, z: 0 }, 10, { x: 50, y: 60 });
    expect(p).toEqual({ x: 50, y: 60 });
  });

  it('moves +z straight up on screen (−sy)', () => {
    const a = project({ x: 1, y: 1, z: 0 }, 10, { x: 0, y: 0 });
    const b = project({ x: 1, y: 1, z: 2 }, 10, { x: 0, y: 0 });
    expect(b.y).toBeCloseTo(a.y - 20);
    expect(b.x).toBeCloseTo(a.x);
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
