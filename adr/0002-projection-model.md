# ADR-002: Projection model — fixed isometric vs. rotatable camera

**Status:** Accepted (2026-11-26)

## Context

The task explicitly asks for **isometric** plotting. A full 3D camera (orbit, pitch, yaw,
perspective) is more general but adds significant complexity and is not what was requested.

## Decision

Use a **fixed isometric (2:1 dimetric) projection** for v1:

```
cos30 = √3/2,  sin30 = 1/2
sx = (x − y) · cos30
sy = (x + y) · sin30 − z
```

- Orthographic (no perspective divide) → matches the classic isometric look.
- Screen Y is "up = positive Z", grid X/Y form the floor plane.
- **Pan** = add offset in screen space; **Zoom** = uniform scale. Both cheap.
- Depth for painter's sort = `(x + y)` (distance into screen), with `z` as tie-breaker.

## Why not a rotatable camera now?

- Rotating just means pre-multiplying `(x, y, z)` by a rotation matrix before the same
  projection — so the design **is** rotation-ready (see `isometric.ts` `rotate()`), but we
  defer the UI/gestures. Keeps v1 scope tight: get a beautiful, animated sine surface first.

## Consequences

- Simple, fast, and matches the brief exactly.
- Trivial upgrade path to orbit later (feed rotated coords into `project()`).
