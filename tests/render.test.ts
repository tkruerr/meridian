import { describe, expect, it } from 'vitest';
import { gfxFrame, gfxLevel, median, setGfx } from '../src/render/quality';
import { roadNet } from '../src/render/cityscape';
import { SeaLanes } from '../src/render/sealanes';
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

describe('Handelswege', () => {
  const W = 80, H = 40;
  // Meer mit einer Landzunge in der Mitte, die nur unten offen ist; Land am linken und rechten Rand
  const land = (x: number, y: number) => x < 4 || (x >= 60 && x < 64) || (x >= 30 && x < 34 && y < 28);
  const world = () => ({
    W, H, day: 1, player: 0, terrain: Uint8Array.from({ length: W * H }, (_, i) => (land(i % W, (i / W) | 0) ? 1 : 0)),
    owner: Uint16Array.from({ length: W * H }, (_, i) => (!land(i % W, (i / W) | 0) ? 65535 : i % W < 4 ? 0 : 1)),
    cities: [[3, 10], [60, 10]].map(([x, y]) => ({ cell: y * W + x, pop: 1000, b: {}, de: '', en: '' })),
    trades: [{ a: 0, b: 1, r: -1, since: 0 }],
  }) as unknown as GameState;
  it('führt um das Land herum und verbindet beide Häfen', () => {
    const s = world(), l = new SeaLanes(1);
    l.update(s);
    expect(l.lanes.length).toBe(1);
    const { pts, len, mine } = l.lanes[0];
    expect(mine).toBe(true);
    expect(len[len.length - 1]).toBeGreaterThan(20);
    for (let i = 0; i < pts.length; i += 2) expect(pts[i] > 31 && pts[i] < 33 && pts[i + 1] < 25).toBe(false);
  });
  it('zeigt nichts ohne Handel', () => {
    const s = world(); s.trades = [];
    const l = new SeaLanes(1); l.update(s);
    expect(l.lanes).toEqual([]);
  });
});
