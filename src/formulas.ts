/**
 * Surface formulae: z = f(x, y, t).
 * Domain is normalized: x, y ∈ [-1, 1]; t = seconds (animation clock).
 * (ADR-003: presets now; safe expression compiler later.)
 */

export type SurfaceFn = (x: number, y: number, t: number) => number;

export interface FormulaParams {
  /** Vertical amplitude multiplier. */
  amplitude: number;
  /** Spatial frequency multiplier. */
  frequency: number;
  /** Animation speed (radians/sec of phase). */
  speed: number;
}

export interface FormulaPreset {
  id: string;
  name: string;
  description: string;
  fn: (p: FormulaParams) => SurfaceFn;
}

const TAU = Math.PI * 2;

export const PRESETS: FormulaPreset[] = [
  {
    id: 'sine-wave',
    name: 'Sine wave',
    description: 'z = A·sin(f·x)·cos(f·y) rolling in time',
    fn: (p) => (x, y, t) =>
      p.amplitude * Math.sin(p.frequency * x * Math.PI + t * p.speed) *
      Math.cos(p.frequency * y * Math.PI),
  },
  {
    id: 'ripple',
    name: 'Radial ripple',
    description: 'Concentric rings from the origin',
    fn: (p) => (x, y, t) =>
      p.amplitude *
      Math.sin(p.frequency * Math.hypot(x, y) * Math.PI * 2 - t * p.speed),
  },
  {
    id: 'saddle',
    name: 'Saddle (hyperbolic)',
    description: 'z = A·(x² − y²) breathing with t',
    fn: (p) => (x, y, t) => {
      const w = 1 + 0.35 * Math.sin(t * p.speed);
      return p.amplitude * (x * x - y * y) * w;
    },
  },
  {
    id: 'phillips',
    name: 'Phillips wave',
    description: 'Classic sum of three sine waves',
    fn: (p) => (x, y, t) =>
      p.amplitude *
      (Math.sin(p.frequency * (x * Math.PI) + t * p.speed) +
        Math.sin(p.frequency * (y * Math.PI) + 1.3 * t * p.speed) +
        Math.sin(p.frequency * ((x + y) * Math.PI * 0.5) + 0.7 * t * p.speed)) /
      3,
  },
  {
    id: 'gaussian-bumps',
    name: 'Gaussian bumps',
    description: 'Two travelling bumps (exp(−r²))',
    fn: (p) => (x, y, t) => {
      const a = t * p.speed * 0.4;
      const b1 = Math.exp(-((x - Math.cos(a)) ** 2 + (y - Math.sin(a)) ** 2) * p.frequency * 6);
      const b2 = Math.exp(-((x + Math.cos(a)) ** 2 + (y + Math.sin(a)) ** 2) * p.frequency * 6);
      return p.amplitude * (b1 - b2);
    },
  },
  {
    id: 'spiral',
    name: 'Spiral',
    description: 'Angular + radial phase = spiral arms',
    fn: (p) => (x, y, t) =>
      p.amplitude *
      Math.sin(
        p.frequency * (Math.atan2(y, x) + 3 * Math.hypot(x, y) - t * p.speed),
      ),
  },
];

export function getPreset(id: string): FormulaPreset {
  const found = PRESETS.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown formula preset: ${id}`);
  return found;
}
