/**
 * Renders a sampled surface as depth-sorted SVG quads (ADR-001/005).
 * v2: palette-driven colour (ADR-006) + x-ray mode (fills see-through,
 * unsorted grid lines on top so lines underneath are visible).
 * `classic` prop: exact v1 shading for compare mode (ADR-0007).
 */
import React, { useMemo } from 'react';
import { Svg, Polygon, Polyline, Circle } from 'react-native-svg';
import type { SampledSurface } from './sampler';
import { colorFor, PALETTES, type Palette } from './palettes';

interface Props {
  surface: SampledSurface;
  width: number;
  height: number;
  wireframe: boolean;
  /** 0..1 — fill opacity of the quads. */
  fillOpacity: number;
  /** Palette key from PALETTES (ADR-006). Optional — v1 path uses classic shading. */
  paletteKey?: string;
  /** X-ray: dim fills, draw the full grid on top regardless of depth. */
  xray?: boolean;
  /** Force the original v1 shading (compare mode, ADR-0007). */
  classic?: boolean;
  /** Points mode: render only the animated sample-lattice dots (ADR-0009). */
  points?: boolean;
}

// Exact v1 height-based shading (pre-ADR-0006).
function colorForClassic(normZ: number): { fill: string; stroke: string } {
  const hue = 210 + (normZ - 0.5) * 90;
  const light = 28 + normZ * 34;
  return {
    fill: `hsl(${hue.toFixed(0)}, 85%, ${light.toFixed(0)}%)`,
    stroke: `hsl(${hue.toFixed(0)}, 70%, ${Math.max(12, light - 18).toFixed(0)}%)`,
  };
}

export function PlotSurface({ surface, width, height, wireframe, fillOpacity, paletteKey, xray, classic, points }: Props) {
  const palette: Palette = PALETTES.find((p) => p.name === paletteKey) ?? PALETTES[0];
  const { zRange } = surface;
  const [minZ, maxZ] = zRange;
  const span = Math.max(maxZ - minZ, 1e-6);

  // Pass 1 — depth-sorted filled quads. In x-ray we dim fills and drop
  // per-quad strokes (the grid pass below carries the line work).
  const quads = useMemo(
    () =>
      surface.quads.map((q) => {
        const nz = (q.z - minZ) / span;
        const { fill, stroke } = classic ? colorForClassic(nz) : colorFor(nz, palette);
        const points = q.pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        return (
          <Polygon
            key={`${q.pts[0].x}-${q.pts[0].y}`}
            points={points}
            fill={fill}
            fillOpacity={xray ? fillOpacity * 0.55 : fillOpacity}
            stroke={xray ? 'none' : stroke}
            strokeWidth={xray || !wireframe ? 0 : 0.6}
            strokeLinejoin="round"
          />
        );
      }),
    [surface, minZ, span, wireframe, fillOpacity, palette, xray, classic],
  );

  // Pass 2 — x-ray grid: row & column polylines from the lattice, drawn on
  // top without depth sorting so lines underneath the surface stay visible.
  const grid = useMemo(() => {
    if (!xray) return null;
    const { n, points } = surface;
    const lines: string[] = [];
    for (let i = 0; i <= n; i++) {
      const row: string[] = [];
      const col: string[] = [];
      for (let j = 0; j <= n; j++) {
        const p = points[i * (n + 1) + j];
        row.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      lines.push(row.join(' '));
      for (let i2 = 0; i2 <= n; i2++) {
        const p = points[i2 * (n + 1) + i];
        col.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      lines.push(col.join(' '));
    }
    const { stroke } = colorFor(0.85, palette);
    return (
      <g>
        {lines.map((pts, k) => (
          <Polyline
            key={k}
            points={pts}
            fill="none"
            stroke={stroke}
            strokeWidth={0.8}
            strokeOpacity={0.9}
            strokeLinejoin="round"
          />
        ))}
      </g>
    );
  }, [xray, surface, palette]);

  // Pass 3 — points mode: just the sample-lattice dots, shaded by height.
  const dots = useMemo(() => {
    if (!points) return null;
    const { points: pts, pointZs } = surface;
    return pts.map((p, k) => {
      const nz = (pointZs[k] - minZ) / span;
      const { fill } = classic ? colorForClassic(nz) : colorFor(nz, palette);
      return <Circle key={k} cx={p.x} cy={p.y} r={2.5} fill={fill} />;
    });
  }, [points, surface, minZ, span, palette, classic]);

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {points ? dots : (
        <>
          {quads}
          {grid}
        </>
      )}
    </Svg>
  );
}
