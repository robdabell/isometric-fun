import { sampleSurface } from '../src/plot/sampler';
import { getPreset } from '../src/formulas';
import { DEFAULT_CAMERA } from '../src/plot/isometric';

describe('sampleSurface', () => {
  const opts = { n: 10, scale: 10, offset: { x: 0, y: 0 } };

  it('produces n² quads', () => {
    const fn = getPreset('sine-wave').fn({ amplitude: 1, frequency: 2, speed: 1 });
    const s = sampleSurface(fn, 0, opts);
    expect(s.quads).toHaveLength(100);
    expect(s.points).toHaveLength(121); // (n+1)² lattice
  });

  it('sorts quads back-to-front (non-decreasing depth)', () => {
    const fn = getPreset('ripple').fn({ amplitude: 1, frequency: 3, speed: 1 });
    const s = sampleSurface(fn, 0.7, opts);
    for (let i = 1; i < s.quads.length; i++) {
      expect(s.quads[i].depth).toBeGreaterThanOrEqual(s.quads[i - 1].depth);
    }
  });

  it('covers the full projected area of the base grid', () => {
    const fn = getPreset('sine-wave').fn({ amplitude: 0, frequency: 2, speed: 1 });
    const s = sampleSurface(fn, 0, opts);
    // amplitude 0 → flat plane; corners should match a plain isometric square.
    expect(s.zRange).toEqual([0, 0]);
    const xs = s.points.map((p) => p.x);
    const ys = s.points.map((p) => p.y);
    // Grid spans x,y ∈ [-1,1]; under the default 45° azimuth (ADR-006) the
    // screen-x span is √8 world units (2√2) and screen-y is that × sin(elevation).
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(2 * Math.SQRT2 * 10);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(2 * Math.SQRT2 * Math.sin((DEFAULT_CAMERA.elevation * Math.PI) / 180) * 10);
  });

  it('animation changes the surface at different t', () => {
    const fn = getPreset('sine-wave').fn({ amplitude: 1, frequency: 2, speed: 1 });
    const a = sampleSurface(fn, 0, opts);
    const b = sampleSurface(fn, Math.PI / 2, opts);
    const zA = a.quads.reduce((s, q) => s + Math.abs(q.z), 0);
    const zB = b.quads.reduce((s, q) => s + Math.abs(q.z), 0);
    expect(zA).not.toBeCloseTo(zB, 3);
  });
});
