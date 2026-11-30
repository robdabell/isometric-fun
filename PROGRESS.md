# PROGRESS — Isometric 3D Math Plotter (local Qwen 3.8 27B)

> Living log of every agent turn in this task. Written **early and often** so that after a
> restart, the next agent can resume from this file.
>
> **Agent under test:** local Qwen 3.8 27B (via Studio LLM, 1 request at a time).
> **Stats to capture per task:** model, parent/child agent id, tokens in/out, cache hit,
> wall-clock duration, tool calls, outcome.

## Status: 🟢 COMPLETE — v1 built, tested, committed, pushed to GitHub

> **Delivered (commit `be6e3a8` on `main`):** full isometric plotter in Expo + react-native-svg.
> 12/12 jest tests pass · `tsc --noEmit` clean · web bundle compiles (386 modules).
> Repo: https://github.com/robdabell/isometric-fun (public).

## How to resume (v2 / follow-ups)

1. Read this file top-to-bottom. v1 is complete — see "What was built" + "Ideas for v2".
2. Run: `npm install && npx expo start --web --port 8099` → open http://localhost:8099.
3. Test: `npx jest` · Type-check: `npx tsc --noEmit`.
4. Commit + push to `origin` → `https://github.com/robdabell/isometric-fun.git`.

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

## Ideas for v2 (not started)

- [ ] 3D orbit (rotate the camera, not the surface) via `rotateAroundZ`
- [ ] Safe expression compiler (ADR-003) so users can type `z = sin(2x+t)*cos(y)`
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
