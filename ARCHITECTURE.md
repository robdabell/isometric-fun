# Architecture — Isometric 3D Math Plotter

Local Expo app for exploring isometric plotting of mathematical formulae in 3D.
Starting surface: a sine wave modulating Z across an X–Y grid. Animated (time `t` drives the surface).

## Component decomposition

| Component | Responsibility | File |
|---|---|---|
| **Formula engine** | Pure functions `(x, y, t) => z`. Preset library + user-editable expression. | `src/formulas.ts` |
| **Sampler** | Evaluates the formula over an N×N grid → points with screen-space depth. | `src/plot/sampler.ts` |
| **Projection** | Isometric (2:1 dimetric) projection of 3D → 2D screen coords; camera pan/zoom. | `src/plot/isometric.ts` |
| **Render pipeline** | Depth-sort (painter's algorithm) → SVG quads/lines. | `src/plot/PlotSurface.tsx` |
| **Animation loop** | `requestAnimationFrame` time driver; play/pause, speed. | `src/plot/useAnimationClock.ts` |
| **Controls** | Preset picker, animation toggle/speed, grid resolution, amplitude. | `src/plot/Controls.tsx` |
| **App shell** | Layout, status bar, wiring. | `App.tsx` |

## Data flow

```
formula(x,y,t) ──► sampler(N×N grid) ──► isometric project ──► depth sort ──► SVG render
     ▲                  ▲                                          │
  presets/          time t ◄── animation clock (rAF) ─────────────┘
  params          (play/pause/speed)
```

## Rendering strategy (see ADR-002)

- **Isometric projection** (2:1 dimetric, classic "isometric pixel-art" look):
  - `screenX = (x − y) · cos(30°) · scale`
  - `screenY = (x + y) · sin(30°) · scale − z · scale`
- Surface rendered as a **wireframe mesh + shaded quads**, painter's algorithm sort by
  3D depth `(x + y + z)`, drawn back-to-front.
- React Native **SVG** (react-native-svg) — no native deps, runs on **web immediately**
  (`npx expo web`) and in Expo Go / native builds.

## Constraints & environment

- Expo SDK 58, React Native 0.88, React 19, TypeScript.
- Must run on local (no cloud): web target is the fastest verification path.
- Local LLM (Qwen 3.8 27B) is the coding agent → session stats logged in `PROGRESS.md`.
