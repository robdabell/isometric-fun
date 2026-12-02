/**
 * rAF-driven animation clock (ADR-004).
 * Exposes a time value `t` (seconds), play/pause, and speed.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_DT = 0.1; // clamp frame delta (seconds) — avoids jumps after backgrounding

export interface AnimationClock {
  t: number;
  playing: boolean;
  speed: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  setSpeed: (v: number) => void;
  reset: () => void;
}

export function useAnimationClock(initialSpeed = 1): AnimationClock {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(initialSpeed);
  const lastRef = useRef(0);
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastRef.current) / 1000, MAX_DT);
      lastRef.current = now;
      setT((prev) => prev + dt * speedRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const reset = useCallback(() => setT(0), []);

  return { t, playing, speed, play, pause, toggle, setSpeed, reset };
}
