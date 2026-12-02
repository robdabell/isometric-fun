/**
 * Colour palettes for surface shading (ADR-006).
 * Each palette maps normalized height (0..1) to an HSL fill/stroke pair.
 */
export type PaletteKey = 'ocean' | 'fire' | 'emerald' | 'mono';

interface PaletteBase {
  hueLow: number;
  hueHigh: number;
  satLow: number;
  satHigh: number;
  lightLow: number;
  lightHigh: number;
}

export interface Palette extends PaletteBase {
  name: string;
}

export const PALETTES: Palette[] = [
  {
    name: 'Ocean',
    hueLow: 210, hueHigh: 150,
    satLow: 70, satHigh: 85,
    lightLow: 28, lightHigh: 62,
  },
  {
    name: 'Fire',
    hueLow: 0, hueHigh: 55,
    satLow: 85, satHigh: 100,
    lightLow: 35, lightHigh: 62,
  },
  {
    name: 'Emerald',
    hueLow: 90, hueHigh: 165,
    satLow: 45, satHigh: 75,
    lightLow: 25, lightHigh: 60,
  },
  {
    name: 'Mono',
    hueLow: 215, hueHigh: 215,
    satLow: 8, satHigh: 18,
    lightLow: 25, lightHigh: 88,
  },
];

export function getPalette(key: string): Palette {
  return PALETTES.find((p) => p.name === key) ?? PALETTES[0];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Normalized height → HSL fill + slightly darker stroke. */
export function colorFor(normZ: number, palette: Palette): { fill: string; stroke: string } {
  const t = Math.max(0, Math.min(1, normZ));
  const h = lerp(palette.hueLow, palette.hueHigh, t);
  const s = lerp(palette.satLow, palette.satHigh, t);
  const l = lerp(palette.lightLow, palette.lightHigh, t);
  return {
    fill: `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)`,
    stroke: `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${Math.max(10, l - 18).toFixed(1)}%)`,
  };
}
