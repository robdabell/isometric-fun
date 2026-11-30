# ADR-004: Animation model — shared time clock

**Status:** Accepted (2026-11-26)

## Context

"Animated would be a nice touch." The surface's Z depends on time `t`; we need a smooth,
pausable, speed-adjustable clock driving re-renders without unbounded React re-render cost.

## Decision

- A **single rAF-driven clock** (`useAnimationClock`) produces `t` (seconds since start).
- `t` is a React state value updated per frame; the sampler is a pure function of
  `(formula, params, t)` so each frame is a deterministic recompute.
- **Play/pause** stops the rAF loop (freezes `t`). **Speed** scales `dt`.
- Frame delta is clamped (e.g. ≤ 100 ms) so a background tab doesn't cause a time jump.
- On **web**, `requestAnimationFrame` is native; on React Native we use the same API (RN
  provides `requestAnimationFrame`). No extra dependency.

## Alternatives considered

- `setInterval`: coarser, drifts, worse on 60/120 Hz displays. Rejected.
- Native animation drivers: overkill — we recompute geometry, not animate transforms.

## Consequences

- Smooth, deterministic animation; easy to unit-test the sampler at any fixed `t`.
- Recompute cost is O(N²) per frame — acceptable for our grid sizes (see ADR-001).
