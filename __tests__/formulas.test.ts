import { PRESETS, getPreset } from '../src/formulas';

describe('formula presets', () => {
  it('registers all expected presets', () => {
    const ids = PRESETS.map((p) => p.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'sine-wave',
        'ripple',
        'saddle',
        'phillips',
        'gaussian-bumps',
        'spiral',
      ]),
    );
  });

  it('every preset returns finite numbers on the unit square', () => {
    for (const preset of PRESETS) {
      const fn = preset.fn({ amplitude: 1, frequency: 2, speed: 1 });
      for (const [x, y, t] of [
        [0, 0, 0],
        [-1, 1, 3.14],
        [1, -1, 100],
      ] as const) {
        const z = fn(x, y, t);
        expect(Number.isFinite(z)).toBe(true);
        expect(Math.abs(z)).toBeLessThan(50); // sane amplitude bound
      }
    }
  });

  it('getPreset throws on unknown id', () => {
    expect(() => getPreset('nope')).toThrow(/Unknown formula preset/);
  });
});
