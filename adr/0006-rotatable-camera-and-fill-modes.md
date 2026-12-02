# ADR-0006: Rotatable camera, fill palettes, and x-ray mode

- Status: accepted
- Supersedes the camera/fill deferrals in ADR-0002 and ADR-0005

## Context

ADR-0002 chose a fixed 30° isometric projection to keep math simple, and ADR-0005
fixed the sine parameters. Users wanted three things:

1. **Colour ranges** — flat single-hue fills don't convey height well.
2. **Transparency** — opaque quads hide the grid underneath; a dimmed "x-ray"
   mode should show the full lattice.
3. **Dynamic camera** — fixed isometric limits exploration of the surface.

## Decision

**Camera** (`isometric.ts`): replace the fixed `x·cos30 − y·cos30 / x·sin30 + y·sin30`
formulas with a general rigid rotation around the Z axis (azimuth θ) followed by a
tilt around the X axis (elevation φ):

```
x1 = x·cosθ − y·sinθ
y1 = x·sinθ + y·cosθ
screenX = x1
screenY = −(y1·sinφ + z·cosφ)
depth   = y1·cosφ − z·sinφ     (larger = farther, drawn first)
```

- `Camera = {azimuth, elevation}` in degrees; `DEFAULT_CAMERA` (45°, 35.26°) is the
  classic isometric view, so existing behaviour is preserved.
- Presets: isometric (45°/35°), side (0°/0°), top (0°/90°); free sliders for both
  angles (elevation clamped 0–90° so the ground plane never flips).
- `depthKey` is computed with the same camera, so depth sorting stays correct for
  any angle. The depth order is a pure function of (camera, point) — tested.
- Cost: 4 trig ops per point instead of 2 constants; n≤96 → trivial.

**Palettes** (`palettes.ts`, new): 4 HSL ramp palettes (Ocean, Fire, Emerald, Mono)
map normalized height (0..1) → `{fill, stroke}`. HSL chosen over hand-picked hex
gradients: one ramp per palette, smooth by construction, no color library needed.
Default palette: Ocean.

**Fill opacity** (`PlotSurface.tsx`): a 0..1 `fillOpacity` applied to every quad
(1 = opaque default). Strokes unchanged.

**X-ray mode** (`PlotSurface.tsx`): when enabled, quads render at reduced opacity
with no per-quad stroke, then a second pass draws the full row/column grid as
polylines on top (unsorted — the point of the mode). The grid reuses the already
projected lattice points (n+1)² — no re-sampling.

## Consequences

- `project()`/`depthKey()` signatures gain a `camera` parameter (defaulted to
  `DEFAULT_CAMERA`); sampler threads it through. Existing callers/tests pass
  unchanged.
- Rendering is now two-pass in x-ray (up to ~2× elements); fine at n≤96.
- Camera changes only affect the projection stage — sampler cache semantics
  (ADR-0003) unaffected because the lattice is camera-independent.
- A future "orbit with pointer drag" is a small UI addition on top of the same
  azimuth/elevation state.
