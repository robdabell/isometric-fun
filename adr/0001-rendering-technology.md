# ADR-001: Rendering technology for 3D surfaces

**Status:** Accepted (2026-11-26)

## Context

We need to render 3D mathematical surfaces (starting: sine wave across X–Y modulating Z)
inside an **Expo / React Native** app that runs **locally** and ideally on **web** for
fast iteration, without requiring a device simulator or native toolchain on every run.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| **react-native-svg + own isometric math** | Pure JS, zero native deps, works on web + native, full control, fast to iterate | Must implement projection/sorting ourselves; not a true 3D engine; per-quad depth sort cost in JS |
| **Three.js / react-three-fiber (web-only)** | Real WebGL 3D, easy cameras/lights | Not a React Native component; breaks the "local Expo app" constraint; no mobile target |
| **react-native-3d-view / react-native-webgl** | Native 3D | Heavy native deps, poor web support, fragile, more to maintain |
| **Expo + Skia (react-native-skia)** | GPU-accelerated 2D, good perf | Extra native module; still need own 3D projection; overkill for v1 |

## Decision

Use **react-native-svg** with a hand-rolled **isometric (2:1 dimetric) projection** and a
painter's-algorithm depth sort.

## Consequences

- ✅ Runs on web (`npx expo web`) **and** mobile (Expo Go / native) with one codebase.
- ✅ Zero native dependencies → trivially installable, no CocoaPods/Gradle.
- ✅ Deterministic, testable projection math (pure functions) → easy to unit test.
- ✅ Isometric look is exactly the aesthetic the task asks for.
- ⚠️ Not a general 3D scene graph: no arbitrary camera rotation in v1 (isometric is fixed).
  Rotation can be added later by feeding rotated coordinates into the same projection.
- ⚠️ JS depth-sort per frame: fine for grid resolutions we expect (≤ 128²); would need
  chunking or a native renderer if we go much larger.
