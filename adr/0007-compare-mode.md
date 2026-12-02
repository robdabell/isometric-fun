# ADR-0007: Compare mode — v1 (original) vs v2 (live) side by side

- Status: accepted
- Builds on ADR-0006 (rotatable camera, fill palettes, x-ray mode)

## Context

After ADR-0006 landed (palettes, fill opacity, x-ray grid, dynamic camera), the
user said they **preferred the original v1 look** but wanted the new features
available. Rather than committing to one look, they asked for the old and new
rendered **side by side** so they could pick which v2 features to keep.

v1 look (commit `be6e3a8`):
- Fixed isometric camera (45° / 35.26°) — no camera controls.
- Classic shading: hue `210 + (normZ−0.5)·90` (210–300, blue→purple),
  saturation 85%, lightness `28 + normZ·34` (28%–62%); stroke `hsl(h,70%,
  max(12, l−18)%)`. Opaque quads, wireframe on.

## Decision

**Compare mode** (`App.tsx`, `PlotSurface.tsx`, `Controls.tsx`): a single
`compare` boolean in `App`. When on, the stage is split into two equal vertical
panels:

- **Left — "v1 · original"**: rendered with a `classic` shading mode in
  `PlotSurface` (the exact v1 hue/sat/light formula) and the fixed
  `DEFAULT_CAMERA`, ignoring the live camera/palette/fill-opacity state. Same
  surface, resolution, animation time, and scale as the right panel, so the only
  difference is the look — a clean A/B comparison.
- **Right — "v2 · live"**: rendered with the current v2 controls (palette,
  fill opacity, x-ray, live camera).

Both panels share **one** control state and **one** animation clock; compare
mode adds no new state beyond the single boolean. Panels are computed in the
same render pass (`useMemo` each); the left panel is skipped when not comparing
so single-view cost is unchanged.

**Why not:** a separate v1/v2 toggle (only one visible at a time — the user
explicitly wanted them side by side); a second copy of the app (duplicated state
drifts). Side-by-side with one shared state keeps the comparison honest.

**Also fixed in this pass:** palette chips now iterate `PALETTES` by `name`
(not `Object.entries` indices) and `App`'s default palette key is the name
`'Ocean'`, so active-state and selection actually match `getPalette`.

## Consequences

- `PlotSurface` gains an optional `classic?: boolean` prop (default false →
  v2 behaviour unchanged); the classic formula is a small isolated branch.
- `Controls` gains one Compare switch; the v1 panel has no controls of its own
  (by design — it is the locked reference).
- Panel width halves when comparing; `scale`/`offset` derive from `panelW` so
  both panels fit and stay centred.
- Future: a "promote left/right choice" action (e.g. copy the v1 look into the
  v2 state as the chosen default) is a small addition on top of the shared
  state.
