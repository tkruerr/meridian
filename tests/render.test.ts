import { describe, expect, it } from 'vitest';
import { gfxFrame, gfxLevel, median, setGfx } from '../src/render/quality';
import { roadNet } from '../src/render/cityscape';
import type { GameState } from '../src/sim';

let now = 1000;
const frames = (n: number, dt: number, skip = false) => { for (let i = 0; i < n; i++) gfxFrame((now += dt), skip); };

describe('Grafikstufe', () => {
  it('bleibt auf schnellen Geräten voll und übergeht einzelne lange Bilder', () => {
    setGfx('auto');
    for (let i = 0; i < 10; i++) { frames(40, 16); frames(1, 400); }
    expect(gfxLevel()).toBe(2);
    expect(median([5, 1, 900])).toBe(5);
  });
  it('geht auf langsamen Geräten schrittweise zurück und nie unter null', () => {
    setGfx('auto');
    frames(185, 60);
    expect(gfxLevel()).toBe(1);
    frames(2000, 60);
    expect(gfxLevel()).toBe(0);
  });
  it('misst weder rechnende Bilder noch bei fester Wahl', () => {
    setGfx('auto'); frames(1000, 60, true);
    expect(gfxLevel()).toBe(2);
    setGfx('high'); frames(1000, 60);
    expect(gfxLevel()).toBe(2);
    setGfx('low');
    expect(gfxLevel()).toBe(0);
  });
});

describe('Straßennetz', () => {
  const W = 30, H = 10;
  const world = (sea: (x: number) => boolean) => ({
    W, H, terrain: Uint8Array.from({ length: W * H }, (_, i) => (sea(i % W) ? 0 : 1)),
    cities: [5, 12, 24].map((x) => ({ cell: 5 * W + x, pop: 1000, b: {}, de: '', en: '' })),
  }) as unknown as GameState;
  it('verbindet Nachbarstädte über Land, jede Strecke nur einmal', () => {
    const r = roadNet(world(() => false), 8);
    expect(r.length).toBe(3);
  });
  it('führt nicht über das Meer', () => {
    const r = roadNet(world((x) => x >= 16 && x < 20), 8);
    expect(r.length).toBe(1);
  });
});
