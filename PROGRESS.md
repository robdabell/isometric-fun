# PROGRESS — Isometric 3D Math Plotter (local Qwen 3.8 27B)

> Living log of every agent turn in this task. Written **early and often** so that after a
> restart, the next agent can resume from this file.
>
> **Agent under test:** local Qwen 3.8 27B (via Studio LLM, 1 request at a time).
> **Stats to capture per task:** model, parent/child agent id, tokens in/out, cache hit,
> wall-clock duration, tool calls, outcome.

## Status: 🟢 v2 + URL VERSIONING COMPLETE — v1 (original) and v2 (extended) on separate URLs

> **v2 request (2026-11-26):** (1) fill options — transparency + colour ranges/palettes,
> (2) option to ignore z-order and show lines underneath (x-ray grid), (3) change the
> projection angle / orbit the camera dynamically.
> **v1 baseline:** commit `be6e3a8` on `main`, 12/12 tests pass.
> **v2 delivered:** all three, validated (13/13 jest, `tsc --noEmit` clean, `expo lint` clean).

## How to resume (v2 done — starting v3 or fixes)

1. Read this file top-to-bottom. v1 + v2 are complete and green.
2. Run: `npm install && npx expo start --web --port 8099`:
   - **http://localhost:8099/** → v1 (original: classic shading, fixed camera, minimal controls)
   - **http://localhost:8099/v2** → v2 (extended: fill opacity, palettes, x-ray, dynamic camera)
   - Header badge toggles between the two (full page reload).
3. Test: `npx jest` · Type-check: `npx tsc --noEmit` · Lint: `npx expo lint`.
4. Commit + push to `origin` → `https://github.com/robdabell/isometric-fun.git`.

## v2.5 — Compare mode (all done ✅)

User preferred the original v1 look; wanted old + new side by side to pick features.

- [x] `App.tsx` — `compare` boolean state; `panelW = width/2` when comparing; dual `stage`
      panels (left "v1 · original" / right "v2 · live"); left rendered with `classic` +
      fixed `DEFAULT_CAMERA`; right uses live camera/palette/fill. One shared clock + state.
      Default palette key corrected `'ocean'` → `'Ocean'` (name, not slug).
- [x] `src/plot/PlotSurface.tsx` — optional `classic?: boolean` prop; `colorForClassic`
      = exact v1 hue/sat/light formula (verified against commit `be6e3a8`); `classic`
      selects classic vs palette colour in the quads memo (deps: `classic`, `palette`).
      v2 path unchanged when `classic` is falsy.
- [x] `src/plot/Controls.tsx` — added `compare`/`onCompare` props + Compare switch row;
      **fixed palette chips** to map `PALETTES` by `pal.name` (was `Object.entries` indices
      → active-state + selection never matched `getPalette`).
- [x] ADR-0007 — compare mode (left v1-locked classic + fixed camera, right live v2).
- [x] `npx jest` 13/13 · `tsc --noEmit` clean · `expo lint` clean · commit + push → **`05e7823`** on `main`.

## v2.6 — Dependabot remediation (critical fixed, mediums documented ✅)

- [x] **Fixed (critical):** `cross-spawn` → 7.1.2 via npm `overrides` in `package.json`
      (advisory GHSA-ghv9-86vm-4v8m, command injection; 7.0.6 was the vulnerable version).
      Clean `rm -rf node_modules && npm install` → `npm ls cross-spawn` shows 7.1.2 deduped,
      lockfile valid. Validated: jest 13/13, `tsc --noEmit` clean, `expo lint` clean.
- [x] **Deferred + documented (4 medium alerts):** `minimatch@9.0.9`, `glob@10.5.0`,
      `glob@13.0.7` are pinned transitive deps of the `jest-expo 58` / `jest 30.5.2`
      toolchain — `test-exclude@7.0.2` declares `glob ^10.5.0`, and `@jest/reporters`,
      `jest-config`, `jest-runtime` declare `glob ^13.0.6`. Forcing `glob ^14` via nested
      overrides leaves the lockfile in an `npm ls`-invalid state (parent range conflict),
      trading a dev-only advisory for a broken dependency tree. They clear when the
      `jest-expo`/`jest` toolchain itself bumps; tracked here rather than silently ignored.

## v2.7 — URL versioning: v1 and v2 on different URLs (all done ✅)

User: "I wanted the original version back… can we have old and new on different URLs".
Compare mode (v2.5) forced both looks into one view with one set of controls — the
user wanted stable per-version addresses instead. No router installed; `expo start`
does SPA fallback (every path → 200), so the path is read client-side at mount.

- [x] `App.tsx` — `detectVersion()` (web-guarded, matches `/v2$/` → `'v2'`, else
      `'v1'`) via `useState`; `isV2` drives a **single** surface:
      `camera: isV2 ? camera : DEFAULT_CAMERA`, `classic: !isV2`,
      `xray: isV2 ? xray : false`, `fillOpacity: isV2 ? fillOpacity : 1`.
      `navigateToVersion()` sets `window.location.href` (full reload; path and
      rendered version can't drift). Header badge links to the *other* version.
      Replaced the compare-mode dual-panel code entirely.
- [x] `src/plot/Controls.tsx` — `isV2: boolean` prop (replaces `compare`/`onCompare`);
      Render + Camera sections only when `isV2`; preset/animate/resolution/params
      always visible. Compare switch removed.
- [x] `src/plot/PlotSurface.tsx` — unchanged; reuses the v2.5 `classic?: boolean` prop.
- [x] ADR-0008 — URL-based versioning (supersedes the ADR-0007 compare mechanism;
      keeps the classic rendering mode).
- [x] Validated: `npx tsc --noEmit` clean · `npx jest` 13/13 · `npx expo lint` clean ·
      `curl` 200 on `/`, `/v1`, `/v2` · Metro web bundle compiles
      (`navigateToVersion` + `isometric·fun` present in bundle).

## v2 work (all done ✅)

- [x] `src/plot/isometric.ts` — `Camera {azimuth, elevation}` (degrees); orthographic orbit
      `Rz(azimuth)` then `Rx(elevation)`; camera-aware `project()` / `depthKey()`
      (depth = y1·cosφ − z·sinφ, larger = farther, drawn first).
      Presets: Iso (45°, 35.26°), Side (0°, 0°), Top (0°, 90°). Default camera = Iso.
- [x] `src/plot/sampler.ts` — `camera` in `SamplerOptions`, threaded into projection.
- [x] `src/plot/palettes.ts` (new) — 4 HSL height-ramp palettes: Ocean, Fire, Emerald, Mono;
      `colorFor(normZ, palette)` → `{fill, stroke}`.
- [x] `src/plot/PlotSurface.tsx` — palette fills + `fillOpacity` (0..1) + x-ray two-pass:
      depth-sorted quads at reduced opacity, then unsorted grid polylines on top.
- [x] `src/plot/Controls.tsx` — Fill section (opacity slider + palette chips), Camera
      section (azimuth 0–360 + elevation 0–90 sliders, Iso/Side/Top chips), X-ray switch.
- [x] `App.tsx` — state: `paletteKey`, `fillOpacity`, `xray`, `camera`; wired through.
- [x] `__tests__/isometric.test.ts` + `sampler.test.ts` updated for the new camera model
      (isometric span constants, camera-aware depth ordering, top-view degeneracy).
- [x] ADR-0006 — rotatable camera + fill/x-ray modes (supersedes ADR-0002/0005 deferrals).
- [x] `npx jest` 13/13 · `tsc --noEmit` clean · `expo lint` clean · commit + push → **`e80072a`** on `main`.

## What was built (v1, commit `be6e3a8`)

| File | Purpose |
|------|---------|
| `src/plot/isometric.ts` | Pure 2:1 isometric projection: `project`, `rotateAroundZ`, `depthKey` |
| `src/formulas.ts` | 6 presets (sine, ripple, saddle, Phillips, gaussian bumps, spiral) + params |
| `src/plot/sampler.ts` | N×N grid → depth-sorted quads + projected points |
| `src/plot/useAnimationClock.ts` | rAF clock: play/pause/speed/reset, clamped dt |
| `src/plot/PlotSurface.tsx` | SVG renderer, height-based HSL shading |
| `src/plot/Controls.tsx` | Preset chips, play/pause, speed, resolution, amplitude/frequency, wireframe |
| `App.tsx` | Wires clock + sampler + renderer + controls |
| `__tests__/` | 12 jest tests across projection, sampler, formulas |

## Next actions (v1 — all done ✅)

- [x] `react-native-svg` + `react-dom`/`react-native-web` + `jest-expo` installed
- [x] All core modules + `App.tsx` written
- [x] 12/12 tests pass, `tsc` clean, web bundle compiles
- [x] Committed + pushed to `robdabell/isometric-fun` (branch `main`)

## Ideas for v3 (not started)

- [x] ~~3D orbit (rotate the camera, not the surface)~~ — delivered in v2 (ADR-0006)
- [ ] Pointer-drag orbit + pinch-zoom on top of the azimuth/elevation camera state
- [ ] Safe expression compiler (ADR-0003) so users can type `z = sin(2x+t)*cos(y)`
- [ ] Export a frame as PNG / save an animation as Lottie
- [ ] Touch/pan + pinch-zoom gestures
- [ ] Depth-based fog / ambient occlusion for more depth cue
- [ ] E2E smoke test (detox or playwright for web)

## How to collect stats (works after restart)

Stats live in the local Copilot session store (SQLite), table `assistant_usage_events`.
Key columns: `agent_id`, `parent_tool_call_id` (parent/child link), `model`,
`input_tokens`, `output_tokens`, `cache_read/write_tokens`, `reasoning_tokens`,
`duration_ms`, `time_to_first_token_ms`.

Quick query (DuckDB/SQLite):
```sql
SELECT agent_id, parent_tool_call_id, model, turn_index,
       input_tokens, output_tokens, cache_read_tokens, duration_ms
FROM assistant_usage_events
WHERE session_id = (SELECT id FROM sessions WHERE cwd LIKE '%LLM Demo%' LIMIT 1)
ORDER BY id;
```
- **Parent agent** → `agent_id IS NULL` and `parent_tool_call_id IS NULL`.
- **Child agent** → `parent_tool_call_id` set (links it to the spawning tool call).
- Run `scripts/stats.sh` (if present) to print a summary + append a row to this log.

## Task log

### Parent agent — session "LLM Demo" (as of 2026-11-26 21:44 UTC)

| Turn | Model | Requests | In tok | Out tok | Reasoning | Total time | Avg TTFT | Outcome |
|------|-------|----------|--------|---------|-----------|------------|----------|---------|
| 0,2 | qwen3.6-35b-a3b-mlx | 2 | 75,062 | 4,691 | 4,169 | 909.9 s | 522.5 s | ✅ scaffold attempt |
| 7 | **qwen3.8-27b** | 3 | 101,690 | 9,307 | 8,383 | 2,258.8 s | 627.3 s | ✅ git + docs |
| 9 | **qwen3.8-27b** | 17 | 540,758 | 9,142 | 2,818 | 3,333.4 s | 163.0 s | ✅ docs + stats |

**Session totals (final, 65 requests):** in 2,801,531 · out 44,551 · reasoning 19,990 · 15,149 s (~4.2 h) · avg TTFT 179.1 s.

> **Note:** no child agents spawned yet. When a `task` tool spawns a subagent, its requests
> will appear with `parent_tool_call_id` set — log them in the table below.

### Child agents

| Spawned by | Agent type | Task | Model | In→out tok | Duration | Outcome |
|------------|-----------|------|-------|-----------|----------|---------|
| (none yet) | — | — | — | — | — | — |

## Environment notes

- macOS, Node v24.18.0, npm 11.16.0, Expo CLI 58.
- Project folder name contains a space ("LLM Demo") — Expo refuses to name the app after it,
  so we scaffolded in `/tmp` with the valid name and moved the files in.
- Studio LLM runs **one request at a time** — keep agent calls serial, don't fan out parallel
  sub-agent tasks that would queue behind each other.

## 2026-07-15 — Faithful v1 restoration at `/` (ADR-0008 update)

`/` was still using the v2 camera-based projection, the v2 `Controls`, and a
`styles.panel` wrapper — i.e. it looked like v2, not the original. Fixed:

- `isometric.ts` — added `projectV1`/`depthKeyV1` (exact original dimetric
  2:1 math from `be6e3a8`) alongside the camera-based `project`/`depthKey`.
- `sampler.ts` — new `projection?: 'v1' | 'camera'` option (default `'camera'`,
  existing tests untouched); branches `project`/`depthKey` accordingly.
- `ControlsV1.tsx` (new) — original v1 control set restored verbatim
  (preset, animate, resolution, formula params, wireframe switch).
- `App.tsx` — split the stage into explicit `isV2 ? … : …` branches:
  - **v1**: `projection 'v1'`, `scale 0.30`, `classic` shading,
    `fillOpacity: wireframe ? 0.92 : 1`, no `panel`, `<ControlsV1 />`.
  - **v2**: unchanged — camera projection, `panel`, full `Controls`.
- ADR-0008 updated to record the faithful-restoration requirement.

`/v2` is untouched (camera, fill, palettes, x-ray, dynamic camera).
`npx tsc --noEmit` clean; `npx jest` 3 suites / 13 tests pass.

## 2026-12-04 — Points mode: switch to show just the animated dots (ADR-0009)

User: "can we have a switch to show just the point dots moving also".

- `sampler.ts` — `SampledSurface` now also returns `pointZs: number[]` (same
  loop/index order as `points`), so dots can be height-normalized against `zRange`.
- `PlotSurface.tsx` — new `points?: boolean` prop: when on, renders only
  `<Circle>` dots at the projected lattice vertices, height-colored with the same
  classic/palette logic; quads and x-ray grid are dropped. Dots animate because the
  surface is resampled every frame. Zero cost when off.
- `ControlsV1.tsx` / `Controls.tsx` — "Points" switch added to both control sets;
  shared `points` state in `App.tsx`, so `/` and `/v2` behave identically.
- ADR-0009 recorded.

`npx tsc --noEmit` clean; `npx jest` 13/13 pass; server 200 on `/` and `/v2`;
Metro bundle contains the new `pointZs`/`Toggle points mode` symbols.
