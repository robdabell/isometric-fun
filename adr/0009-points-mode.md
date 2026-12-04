# ADR-0009: Points mode — switch to render only the animated sample dots

- **Status:** Accepted
- **Date:** 2026-12-04
- **Context:** Requested alongside wireframe mode: "a switch to show just the point dots
  moving also". The plot already samples the surface on a uniform lattice; in v1 the
  sampler projects every lattice vertex to `surface.points` (used only by x-ray grid
  lines in v2) but discards the per-vertex z. Points mode should show those sample
  positions as dots, height-colored and animated with the surface.
- **Decision:**
  - `SampledSurface` gains `pointZs: number[]`, filled in the same loop/index order as
    `points` (k = i·(n+1)+j), so dots can be normalized against `zRange` exactly like
    quads. Additive field — v1/v2 quads rendering untouched.
  - `PlotSurface` gains `points?: boolean`. When on, it renders only `<Circle>` dots
    (r=2.5) at the projected lattice vertices, filled with the same
    `classic`/`palette` height color used by quads; quads and grid are dropped. Dots
    inherit the animation because the surface is resampled every frame.
  - Switches added to both control sets: v1 `ControlsV1` (plain Switch, matches v1
    style) and v2 `Controls` (switch row, matches v2 style). Shared `points` state in
    `App.tsx`; both versions behave identically.
- **Consequences:**
  - `surface.points`/`pointZs` are now relied on by both modes; if the sampler's point
    indexing changes, x-ray grid lines and points dots break together (they already
    shared the indexing assumption).
  - Dots are not depth-sorted against each other (circles, no occlusion) — acceptable
    for a plotting toy.
  - No new dependency; zero cost when off (memo returns null).
