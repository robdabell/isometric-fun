# ADR-0008: URL-based versioning — v1 and v2 on separate URLs

- Status: accepted
- Supersedes the compare-mode mechanism of ADR-0007 (keeps the `classic`
  rendering mode and the v1/v2 look split it established)

## Context

ADR-0007 shipped a side-by-side **compare mode** (a single `compare` boolean
that splits the stage into two panels sharing one control state). In practice
the user preferred the **original v1 look** and asked for the old and new
versions to be available on **different URLs** so each has a stable address —
not a transient toggle. The compare mechanism (dual panels, shared state) was
the wrong shape for that: it couples the two looks into one view and one set of
controls, and there is no shareable link to either look.

Constraints:
- The app is a single-page web app served by `npx expo start` — **no client
  router is installed**, and adding one (e.g. `react-router`) is undesirable for
  a local scratch tool.
- The dev server performs an SPA fallback, so **every path returns 200**; we can
  read the path but cannot rely on the server to serve different HTML per URL.

## Decision

**Two stable URLs**, driven by the browser path, with **no router dependency**:

- **`/`** → **v1 (original)**: a *faithful* restoration of commit `be6e3a8` —
  classic shading, the original dimetric projection (`projectV1`/`depthKeyV1`:
  fixed 2:1, `scale = 0.30`), `fillOpacity = wireframe ? 0.92 : 1`, and the
  original `ControlsV1` (preset, animate, resolution, formula params,
  wireframe switch). This is the look the user prefers.
- **`/v2`** → **v2 (extended)**: everything in ADR-0006 (fill opacity,
  palettes, x-ray grid, dynamic azimuth/elevation camera) plus the classic
  look still reachable via the `classic` prop.

Mechanism (`App.tsx`):
- `detectVersion()` reads `window.location.pathname` **once at mount**
  (web-guarded via `Platform.OS === 'web'` + `typeof window !== 'undefined'`),
  matching `/v2$/` → `'v2'`, otherwise `'v1'`.
- `isV2` is a plain `useState` value, not router state; `navigateToVersion()`
  navigates by setting `window.location.href` (a full reload), so the path and
  the rendered version can never drift apart.
- The stage renders **one** surface per branch:
  - **v1 branch**: `projection: 'v1'` (original `projectV1`/`depthKeyV1`,
    `scale 0.30`, `classic` shading, `fillOpacity: wireframe ? 0.92 : 1`),
    wrapped directly in `styles.stage` (no `panel`), with `<ControlsV1 />`.
  - **v2 branch**: `projection: 'camera'`, the full `Controls` (Render + Camera
    sections), wrapped in `styles.panel`, `fillOpacity`/`paletteKey`/`xray`
    live.
- A single header badge links to the *other* version (`/` → `/v2`, `/v2` → `/`).

`ControlsV1.tsx` is the original v1 control set (restored verbatim from
`be6e3a8`, renamed to avoid colliding with `Controls`). `Controls.tsx` (v2)
keeps its `isV2`-gated Render/Camera sections.

`sampler.ts` gained a `projection?: 'v1' | 'camera'` option (default `'camera'`,
so existing tests are unaffected): it branches `project` vs `projectV1` and
`depthKey` vs `depthKeyV1`.

## Why this over compare mode

| | Compare (ADR-0007) | URL versioning (this) |
|---|---|---|
| Stable per-look URL | ✗ | ✓ |
| Shared link to one look | ✗ | ✓ |
| One set of controls | forced shared | per-version |
| No router dep | ✓ | ✓ |
| Cost | two surfaces | one surface |

## Consequences

- No new runtime dependency; `Platform`/`TouchableOpacity` from `react-native`
  only. Navigation is a full page reload — cheap here (no router state to keep).
- `/` is v1, `/v2` is v2; an optional `/v1` alias would map to v1 (the same as `/`).
- `PlotSurface` keeps the `classic?: boolean` prop from ADR-0007 (reused, not
  removed); the compare-mode dual-panel code in `App.tsx`/`Controls.tsx` is
  replaced by the URL branch.
- 13/13 jest, `tsc --noEmit` clean, `expo lint` clean; all URLs return 200
  (SPA fallback) and the Metro bundle compiles.
