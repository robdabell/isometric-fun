# PROGRESS — Isometric 3D Math Plotter (local Qwen 3.8 27B)

> Living log of every agent turn in this task. Written **early and often** so that after a
> restart, the next agent can resume from this file.
>
> **Agent under test:** local Qwen 3.8 27B (via Studio LLM, 1 request at a time).
> **Stats to capture per task:** model, parent/child agent id, tokens in/out, cache hit,
> wall-clock duration, tool calls, outcome.

## Status: 🟡 in progress — scaffolding + architecture done, core modules next

## How to resume

1. Read this file top-to-bottom. The "Next actions" list is the authoritative TODO.
2. Repo is already scaffolded (Expo SDK 58, TS) in the project folder; git repo initialized
   with `origin` → `https://github.com/robdabell/isometric-fun.git` (repo exists, empty).
3. Key files already written: `ARCHITECTURE.md`, `adr/0001..0005`, this file.
4. Fastest verification: `npm run web` (runs on browser, no simulator needed).

## Next actions (in order)

- [ ] `npm install react-native-svg`
- [ ] `src/plot/isometric.ts` — project/rotate (pure, unit-testable)
- [ ] `src/formulas.ts` — presets incl. sine wave
- [ ] `src/plot/sampler.ts` — N×N grid → quads with depth
- [ ] `src/plot/useAnimationClock.ts` — rAF clock
- [ ] `src/plot/PlotSurface.tsx` — SVG render (depth-sorted quads + wireframe)
- [ ] `src/plot/Controls.tsx` — preset / play-pause / speed / resolution
- [ ] `App.tsx` — wire it all up
- [ ] `__tests__/` — projection + sampler + formula tests (jest-expo)
- [ ] Verify: `npx tsc --noEmit`, `npx expo web` (manual), jest green
- [ ] Commit + push to `robdabell/isometric-fun`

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

**Session totals (22 requests):** in 817,500 · out 23,140 · reasoning 15,370 · 6,502 s · avg TTFT 207.7 s.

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
