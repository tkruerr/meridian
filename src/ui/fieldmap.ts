// Feldkarten auf Papier: die Strände der großen Landung und die Bauplätze für eine neue Stadt.

import { beachArmies, beachGuard, foundSites, isYoung, type GameState, type SiteKind } from '../sim';
import { cellDistance } from '../sim/grid';
import { BLUE, cellsFrame, edge, INK, label, PW, RED, sheet, type Ctx } from './planmap';

const PH = 290, INLAND = 34; // so weit darf die feindliche Hauptstadt vom Strand entfernt sein, um noch ins Bild zu kommen
const cache = new Map<string, string>();
function keep(key: string, draw: () => HTMLCanvasElement): string {
  const old = cache.get(key);
  if (old) return old;
  const url = draw().toDataURL('image/webp', 0.92);
  if (cache.size > 7) cache.delete(cache.keys().next().value!);
  cache.set(key, url);
  return url;
}
/** Pfeil mit dem Stift, leicht gebogen, von a nach b. */
function pen(g: Ctx, a: [number, number], b: [number, number], w: number, col: string, dash: boolean): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, mx = (a[0] + b[0]) / 2 - ((b[1] - a[1]) / L) * L * 0.16, my = (a[1] + b[1]) / 2 + ((b[0] - a[0]) / L) * L * 0.16, d = Math.atan2(b[1] - my, b[0] - mx), n = w * 2.3;
  g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.globalAlpha = 0.9; g.setLineDash(dash ? [w * 1.8, w * 2.2] : []);
  g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0] - Math.cos(d) * n, b[1] - Math.sin(d) * n); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.moveTo(b[0], b[1]); for (const v of [-0.5, 0.5]) g.lineTo(b[0] - Math.cos(d + v) * n * 1.7, b[1] - Math.sin(d + v) * n * 1.7); g.closePath(); g.fill(); g.restore();
}
function star(g: Ctx, x: number, y: number, r: number): void { g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }

/** Küste des Gegners: Strände mit Nummern wie im Fenster, Verteidiger, Weg der Flotte und der Scheinangriff. */
export function beachMap(s: GameState, name: (cell: number) => string): string {
  const b = s.beach!, W = s.W, cap = s.countries[b.foe].capital, cells = b.spots.map((x) => x.cell), guards = cells.map((c) => Math.round(beachGuard(s, c)));
  const near = beachArmies(s, cells[b.at])[0]?.cell ?? s.countries[s.player].capital;
  const key = ['beach', s.scenarioId, s.player, b.foe, s.ownerVersion, cells.join('.'), b.at, b.feint, !!b.ids, !!b.hit, guards.map((x) => Math.round(x / 1000)).join('.'), near, name(cells[b.at])].join('|');
  return keep(key, () => {
    const f = cellsFrame(W, s.H, cells.some((c) => cellDistance(c, cap, W) < INLAND) ? [...cells, cap] : cells, PH), { g, cv, pos } = sheet(s, f, b.foe, PH), at = cells.map(pos);
    for (const c of s.cities ?? []) { if (s.owner[c.cell] !== b.foe && s.owner[c.cell] !== s.player) continue; const [x, y] = pos(c.cell); if (c.cell === cap) star(g, x, y, 11); else { g.fillStyle = INK; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } }
    // Die Pfeile kommen aus der Richtung der eigenen Armee, aber immer übers Wasser: der freieste Winkel um diese Richtung herum
    const [nx, ny] = pos(near), sea = ([x, y]: [number, number]): [number, number] => {
      const want = Math.atan2(ny - y, nx - x); let best = want, top = -1e9;
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2; let free = 0;
        for (let r = 24; r <= 130; r += 9) { const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, cell = Math.max(0, Math.min(s.H - 1, f.y + Math.floor((Y / PW) * f.w))) * W + ((((f.x + Math.floor((X / PW) * f.w)) % W) + W) % W); if (X < 14 || Y < 14 || X > PW - 14 || Y > PH - 14) free -= 1; else free += s.terrain[cell] ? -1 : 1; }
        const v = free + Math.cos(a - want) * 2.5; if (v > top) { top = v; best = a; }
      }
      return [Math.max(12, Math.min(PW - 12, x + Math.cos(best) * 130)), Math.max(12, Math.min(PH - 12, y + Math.sin(best) * 130))];
    };
    const land = (i: number, w: number, col: string, dash: boolean) => { const from = sea(at[i]), [x, y] = at[i], L = Math.hypot(from[0] - x, from[1] - y) || 1; pen(g, from, [x + ((from[0] - x) / L) * 21, y + ((from[1] - y) / L) * 21], w, col, dash); };
    if (b.feint >= 0) land(b.feint, 6, BLUE, true);
    land(b.at, 11, RED, false);
    cells.forEach((_, i) => {
      if (b.ids && i !== b.at && i !== b.feint) return;
      const [x, y] = at[i], on = i === b.at;
      if (guards[i]) { // taktisches Zeichen: ein Kästchen je angefangene 20.000 Mann, höchstens drei
        const n = Math.min(3, Math.ceil(guards[i] / 20000)); g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = '#e8b49a';
        for (let k = 0; k < n; k++) { const X = (sea(at[i])[0] > x ? x - 50 : x + 20) + k * 5, Y = y + 8 + k * 5; g.fillRect(X, Y, 24, 16); g.strokeRect(X, Y, 24, 16); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 24, Y + 16); g.moveTo(X + 24, Y); g.lineTo(X, Y + 16); g.stroke(); }
      }
      g.fillStyle = on ? RED : i === b.feint ? BLUE : '#efe4c6'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); g.stroke();
      g.fillStyle = on || i === b.feint ? '#fff6e0' : INK; g.font = '700 23px "Barlow Semi Condensed", sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), x, y + 8);
    });
    const [x, y] = at[b.at]; label(g, name(cells[b.at]), x, y > PH - 66 ? y - 28 : y + 50, 30);
    if (b.hit) { g.save(); g.translate(x, y - 14); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke(); g.fillStyle = '#d9a93a'; g.beginPath(); g.moveTo(0, -34); g.lineTo(28, -27); g.lineTo(0, -18); g.fill(); g.stroke(); g.restore(); }
    edge(g, PH);
    return cv;
  });
}

const SIGN: Record<SiteKind, (g: Ctx) => void> = {
  mine: (g) => { for (const v of [-1, 1]) { g.save(); g.rotate((v * Math.PI) / 4); g.beginPath(); g.moveTo(0, 11); g.lineTo(0, -9); g.moveTo(-8, -6); g.quadraticCurveTo(0, -13, 8, -6); g.stroke(); g.restore(); } },
  port: (g) => { g.beginPath(); g.arc(0, -9, 3, 0, 7); g.moveTo(0, -6); g.lineTo(0, 11); g.moveTo(-6, -2); g.lineTo(6, -2); g.moveTo(-10, 3); g.quadraticCurveTo(-8, 11, 0, 11); g.quadraticCurveTo(8, 11, 10, 3); g.stroke(); },
  heart: (g) => { g.beginPath(); g.moveTo(-11, 0); g.lineTo(0, -10); g.lineTo(11, 0); g.moveTo(-8, -2); g.lineTo(-8, 10); g.lineTo(8, 10); g.lineTo(8, -2); g.moveTo(-2, 10); g.lineTo(-2, 3); g.lineTo(3, 3); g.lineTo(3, 10); g.stroke(); },
};
/** Das eigene Land mit allen Städten und den freien Bauplätzen. */
export function foundMap(s: GameState, lang: 'de' | 'en'): string {
  const sites = foundSites(s), p = s.player, own = (s.cities ?? []).filter((c) => s.owner[c.cell] === p);
  return keep(['found', s.scenarioId, p, s.ownerVersion, s.countries[p].capital, lang, own.length, own.filter(isYoung).length, sites.map((x) => x.kind + x.cell).join('.')].join('|'), () => {
    const cells = [...own.map((c) => c.cell), ...sites.map((x) => x.cell)], { g, cv, pos } = sheet(s, cellsFrame(s.W, s.H, cells, PH), -9, PH);
    const spots = sites.map((x) => pos(x.cell)), cap = s.countries[p].capital, named: [number, number][] = [...spots];
    for (const c of [...own].sort((a, b) => Number(b.cell === cap) - Number(a.cell === cap) || b.pop - a.pop)) {
      const [x, y] = pos(c.cell);
      if (c.cell === cap) star(g, x, y, 12); else { g.fillStyle = isYoung(c) ? '#efe4c6' : INK; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.stroke(); }
      const dy = [30, -16].find((d) => y + d < PH - 10 && y + d > 24 && named.every(([X, Y]) => Math.abs(X - x) > 78 || Math.abs(Y - y - d + 4) > 34));
      if (dy !== undefined) { label(g, c[lang], x, y + dy, 25); named.push([x, y + dy - 4]); }
    }
    sites.forEach((x, i) => {
      const [X, y] = spots[i]; g.save(); g.translate(X, y); g.fillStyle = '#e8ba48'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.stroke(); g.setLineDash([5, 5]); g.beginPath(); g.arc(0, 0, 27, 0, 7); g.stroke(); g.setLineDash([]); g.lineWidth = 2.8; SIGN[x.kind](g); g.restore();
    });
    edge(g, PH);
    return cv;
  });
}
