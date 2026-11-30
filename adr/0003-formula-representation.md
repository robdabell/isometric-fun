# ADR-003: Formula representation — presets + JS expression sandbox

**Status:** Accepted (2026-11-26)

## Context

We want to explore many surfaces: a sine wave first, then richer formulae. We need a way to
define `(x, y, t) => z` that is safe, fast, and extensible without shipping a full parser.

## Decision

1. **Presets** as named pure JS functions in `src/formulas.ts`
   (sine wave, radial ripple, saddle/hyperbolic, Gaussian bumps, phillips wave…).
2. **Parameters** (amplitude, frequency, grid N, phase speed) as plain numbers exposed in UI.
3. **Custom expression (v2, later):** a small **whitelisted** evaluator that compiles a
   `z = f(x, y, t)` string to a JS function, allowing only math identifiers
   (`sin, cos, tan, exp, log, sqrt, abs, min, max, pow, PI, E, x, y, t`) and operators.
   No `eval`, no property access, no function definitions → no code-injection surface.

## Why not `eval` / `new Function` of user text?

- `eval`/`new Function` executes arbitrary JS → security risk even locally.
- A whitelisted tokenizer/compiler is ~60 lines, safe, and testable.

## Consequences

- Presets are instant and type-safe.
- Custom formulae come later with a safe evaluator + unit tests.
