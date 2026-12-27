import { describe, expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { homeFrame, moments } from '../src/ui/poster';
import { paintWorld, smooth2x } from '../src/ui/worldpaint';

const line = (day: number, key: string, cls = 'good') => ({ day, key, cls });

describe('Erinnerungsbild', () => {
  it('nimmt das Wichtigste und erzählt es der Reihe nach', () => {
    const list = [line(1, 'ev_ag_x', ''), line(2, 'ev_war', 'bad'), line(3, 'ev_cityTaken'), line(4, 'ev_cityTaken'), line(5, 'ev_cityTaken'), line(6, 'ev_capital'), line(7, 'ev_peace'), line(8, 'ev_sock_start', '')];
    const out = moments(list, 4);
    expect(out.map((l) => l.day)).toEqual([2, 3, 6, 7]);
    expect(moments([line(8, 'ev_sock_start', '')])).toEqual([]);
  });
  it('rahmt das eigene Land auch über den Kartenrand hinweg ein', () => {
    const W = 100, H = 50, owner = new Uint16Array(W * H).fill(9), landCells = new Int32Array(W * H).map((_, i) => i);
    for (let y = 18; y < 27; y++) for (const x of [97, 98, 99, 0, 1, 2]) owner[y * W + x] = 3;
    const f = homeFrame({ W, H, owner, landCells }, 3, 21 * W + 99, 2);
    expect(f.w).toBeLessThan(40);
    expect(f.x).toBeLessThanOrEqual(97);
    expect(f.x + f.w).toBeGreaterThan(W + 2);
    expect(f.y >= 0 && f.y + f.h <= H).toBe(true);
    // ohne nennenswertes Land bleibt der Ausschnitt um die Hauptstadt
    expect(homeFrame({ W, H, owner, landCells }, 5, 21 * W + 50, 2).w).toBeGreaterThan(0);
  });
  it('malt das eigene Land in Gold', () => {
    const codes = smooth2x(Uint16Array.from([0, 2, 2, 2]), 2, 2), px = new Uint8ClampedArray(4 * 4 * 4);
    paintWorld(codes, 4, px, () => [200, 100, 50]);
    expect([...px.slice(60, 64)]).toEqual([200, 100, 50, 255]);
  });
});
