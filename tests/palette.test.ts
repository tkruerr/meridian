// Farben für Rot-Grün-Sehschwäche: Was auf der Karte Verschiedenes heißt, muss auch ohne Rot und Grün verschieden aussehen.
import { describe, expect, it } from 'vitest';
import { DIPLO_CB, HEAT_CB, MINE_CB } from '../src/render/palette';

type C = readonly number[];
// So sieht jemand ohne Grün- (D) oder Rotzapfen (P), nach Machado u. a. 2009
const D = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]];
const P = [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]];
const mul = (m: number[][], v: C) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
function lab(c: C, eye: number[][]): number[] {
  const lin = mul(eye, c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))).map((v) => Math.min(1, Math.max(0, v)));
  const [x, y, z] = mul([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]], lin).map((v, i) => v / [0.9505, 1, 1.089][i]).map((v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116));
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const gap = (a: C, b: C) => Math.min(...[D, P].map((e) => { const p = lab(a, e), q = lab(b, e); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }));

describe('Farben für Rot-Grün-Sehschwäche', () => {
  it('Die Farben der diplomatischen Karte lassen sich alle unterscheiden', () => {
    const list = Object.entries(DIPLO_CB);
    list.forEach(([a, x], i) => list.slice(i + 1).forEach(([b, y]) => expect(gap(x, y), `${a} und ${b}`).toBeGreaterThan(18)));
    expect(gap(DIPLO_CB.good, DIPLO_CB.bad)).toBeGreaterThan(40); // Freund und Feind besonders deutlich
  });
  it('Im Kräftevergleich sieht „gehört zu dir“ nicht aus wie „viel schwächer“', () => {
    for (const c of [...HEAT_CB, DIPLO_CB.me]) expect(gap(MINE_CB, c)).toBeGreaterThan(30);
  });
});
