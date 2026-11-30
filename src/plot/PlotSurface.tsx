/**
 * Renders a sampled surface as depth-sorted SVG quads (ADR-001/005).
 * Shading: simple height-based lightness + subtle hue shift.
 */
import React, { useMemo } from 'react';
import { Svg, Polygon } from 'react-native-svg';
import type { SampledSurface } from './sampler';

interface Props {
  surface: SampledSurface;
  width: number;
  height: number;
  wireframe: boolean;
  /** 0..1 — how strong the fill is (wireframe-only = 0). */
  fillOpacity: number;
}

const HUE_BASE = 210; // cool blue base
const HUE_SPAN = 90; // z-range maps to hue span (blue → violet/pink crests)

function colorFor(normZ: number): { fill: string; stroke: string } {
  const hue = HUE_BASE + (normZ - 0.5) * HUE_SPAN;
  const light = 28 + normZ * 34; // 28%..62%
  return {
    fill: `hsl(${hue.toFixed(0)}, 85%, ${light.toFixed(0)}%)`,
    stroke: `hsl(${hue.toFixed(0)}, 70%, ${Math.max(12, light - 18).toFixed(0)}%)`,
  };
}

export function PlotSurface({ surface, width, height, wireframe, fillOpacity }: Props) {
  const { zRange } = surface;
  const [minZ, maxZ] = zRange;
  const span = Math.max(maxZ - minZ, 1e-6);

  const quads = useMemo(
    () =>
      surface.quads.map((q) => {
        const nz = (q.z - minZ) / span;
        const { fill, stroke } = colorFor(nz);
        const points = q.pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        return (
          <Polygon
            key={`${q.pts[0].x}-${q.pts[0].y}`}
            points={points}
            fill={fill}
            fillOpacity={fillOpacity}
            stroke={stroke}
            strokeWidth={wireframe ? 0.6 : 0}
            strokeLinejoin="round"
          />
        );
      }),
    [surface, minZ, span, wireframe, fillOpacity],
  );

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {quads}
    </Svg>
  );
}
