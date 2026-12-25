// Grenzbefestigung auf der nahen Karte: Höckerlinie am Rand, dahinter Bunker, Minenfelder und Geschütze, je nachdem, was gebaut ist.

import type { Graphics } from 'pixi.js';
import type { GameState, Wall } from '../sim';

const INK = 0x0b1729, IVORY = 0xf1e9d6, GOLD = 0xe7b93f, STONE = 0xa9adab, SHADE = 0x6d7476, RED = 0xd9513d, EARTH = 0x5a4a35;
/** Richtung zum Gegner je befestigter Zelle, normiert; ohne feindlichen Nachbarn direkt daneben (Ecke, gefallenes Land) fehlt die Zelle. */
export function wallFacing(s: GameState, w: Wall): Map<number, [number, number]> {
  const out = new Map<number, [number, number]>();
  for (const c of w.cells) {
    if (s.owner[c] !== s.player) continue;
    let x = 0, y = 0, straight = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const cx = (c % s.W) + dx, n = c + dy * s.W + dx; if ((dx || dy) && cx >= 0 && cx < s.W && n >= 0 && n < s.owner.length && s.owner[n] === w.foe && s.terrain[n]) { const l = Math.hypot(dx, dy); x += dx / l; y += dy / l; straight ||= !dx || !dy; } }
    const l = Math.hypot(x, y);
    if (straight && l > 0.2) out.set(c, [x / l, y / l]);
  }
  return out;
}
export function drawWorks(g: Graphics, s: GameState, w: Wall, cell: number, seen: (x: number, y: number) => boolean): void {
  const u = cell / 20, has = (id: string) => w.works.includes(id as Wall['works'][number]);
  // von hinten nach vorn, damit sich nichts falsch überdeckt
  const spots = [...wallFacing(s, w)].sort((a, b) => a[0] - b[0]);
  for (const [c, [fx, fy]] of spots) {
    const x = ((c % s.W) + 0.5) * cell, y = (Math.floor(c / s.W) + 0.5) * cell;
    if (!seen(x, y)) continue;
    const at = (ahead: number, side: number): [number, number] => [x + (fx * ahead - fy * side) * u, y + (fy * ahead + fx * side) * u];
    // Graben und Höcker quer zur Front
    const [ax, ay] = at(6, -10), [bx, by] = at(6, 10);
    g.moveTo(ax, ay).lineTo(bx, by).stroke({ color: EARTH, width: 4.4 * u, alpha: 0.8, cap: 'round' });
    if (!w.works.length) { for (const k of [-6, 0, 6]) { const [px, py] = at(6, k); g.moveTo(px, py + 1.5 * u).lineTo(px, py - 4 * u).stroke({ color: IVORY, width: 0.9 * u, alpha: 0.8 }); } continue; }
    for (const k of [-7.5, -2.5, 2.5, 7.5]) { const [px, py] = at(6, k); g.poly([px - 2 * u, py + 1.4 * u, px, py - 3 * u, px + 2 * u, py + 1.4 * u]).fill({ color: STONE }).stroke({ color: INK, width: 0.6 * u, join: 'round' }); }
    const n = ((c % s.W) + Math.floor(c / s.W) * 2) % 3;
    if (has('mines') && n !== 0) {
      for (const [a, b] of [[10.5, -5], [12.5, 1.5], [10, 6.5]]) { const [px, py] = at(a, b); g.ellipse(px, py, 1.7 * u, 1.1 * u).fill({ color: 0x23272b }).stroke({ color: INK, width: 0.4 * u }); g.circle(px, py - 0.7 * u, 0.6 * u).fill({ color: RED }); }
      if (n === 1) { const [px, py] = at(1, -5); g.moveTo(px, py + 2 * u).lineTo(px, py - 4 * u).stroke({ color: INK, width: 1 * u }); g.poly([px - 3 * u, py - 3.4 * u, px, py - 8.6 * u, px + 3 * u, py - 3.4 * u]).fill({ color: GOLD }).stroke({ color: INK, width: 0.8 * u, join: 'round' }); g.moveTo(px, py - 6.8 * u).lineTo(px, py - 5.2 * u).stroke({ color: INK, width: 0.8 * u }); g.circle(px, py - 4.3 * u, 0.4 * u).fill({ color: INK }); }
    }
    if (has('guns') && n === 1) {
      // Geschütz: Rohr zeigt zum Gegner
      const [px, py] = at(-3.5, 3), side = fx < -0.15 ? -1 : 1, tx = px + side * 8.5 * u, ty = py - (5.5 + (fy < 0 ? 2.6 : 0)) * u;
      g.ellipse(px, py + 1.6 * u, 6 * u, 1.8 * u).fill({ color: INK, alpha: 0.32 });
      g.moveTo(px - side * 6.5 * u, py + 1.4 * u).lineTo(px, py - 2 * u).stroke({ color: INK, width: 2.4 * u, cap: 'round' }).moveTo(px - side * 6.5 * u, py + 1.4 * u).lineTo(px, py - 2 * u).stroke({ color: SHADE, width: 1.2 * u, cap: 'round' });
      g.moveTo(px - side * 2 * u, py - 1.8 * u).lineTo(tx, ty).stroke({ color: INK, width: 3 * u, cap: 'round' }).moveTo(px - side * 2 * u, py - 1.8 * u).lineTo(tx, ty).stroke({ color: 0x7c8a6a, width: 1.6 * u, cap: 'round' });
      g.circle(px, py, 2.4 * u).fill({ color: 0x3a3f38 }).stroke({ color: INK, width: 0.8 * u }); g.circle(px, py, 0.8 * u).fill({ color: STONE });
    }
    if (has('bunker') && n === 0) {
      // Bunker aus Beton mit Sehschlitz und deiner Fahne
      const [px, py] = at(-1.5, 0), p = (color: number, ...v: number[]) => g.poly(v.map((q, i) => (i % 2 ? py : px) + q * u)).fill({ color }).stroke({ color: INK, width: 0.8 * u, join: 'round' });
      g.ellipse(px, py + 3.4 * u, 9 * u, 2.4 * u).fill({ color: INK, alpha: 0.32 });
      p(SHADE, -8, 3.4, -6.4, -2.6, 6.4, -2.6, 8, 3.4); p(STONE, -7.4, -2, -4.6, -5.6, 4.6, -5.6, 7.4, -2); p(0x10151b, -4.6, 0.9, -4.6, -0.9, 4.6, -0.9, 4.6, 0.9);
      g.moveTo(px + 3.4 * u, py - 5.6 * u).lineTo(px + 3.4 * u, py - 13 * u).stroke({ color: INK, width: 1.5 * u }).moveTo(px + 3.4 * u, py - 5.6 * u).lineTo(px + 3.4 * u, py - 13 * u).stroke({ color: IVORY, width: 0.6 * u }); p(GOLD, 3.4, -13, 8.6, -11.4, 3.4, -9.6);
    }
  }
}
