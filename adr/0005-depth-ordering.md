# ADR-005: Depth ordering — painter's algorithm on quads

**Status:** Accepted (2026-11-26)

## Context

Rendering a 3D surface as 2D SVG has no Z-buffer. Overlapping cells must be drawn in the
correct order (back-to-front) or the image looks broken.

## Decision

- Represent the surface as an **N×N grid of quads** (each quad = 4 projected corners).
- Sort quads by a **depth key** before drawing. For a fixed isometric view the correct
  back-to-front order is primarily by `(x + y)` (distance into the screen), refined by the
  quad's mean Z. Compute `depth = (x + y) + ε·z` per quad and sort ascending.
- Draw as filled quads (for shading) + optional wireframe strokes, back to front.
- Shading: a simple per-quad **Lambert-ish** term from the surface normal vs. a fixed light
  direction → gives the surface form without a real lighting engine.

## Why not a Z-buffer?

- SVG has no Z-buffer; we control draw order directly, which is simpler and predictable.

## Consequences

- O(N² log N) sort per frame — fine at our sizes.
- Correct occlusion for the fixed isometric view; a rotated camera would need a more
  robust sort (deferred).
