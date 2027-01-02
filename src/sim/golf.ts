// Minigolf im Palastgarten (nur Spieler, im Frieden): drei Bahnen, je ein Schwenk für die Richtung und ein Pendeln für die Kraft. Der Ball rollt hier, damit die
// Vorschau, das Bild und die Regeln dieselbe Bahn sehen. Der Film meldet am Ende nur die Zahl der Schläge. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const GOLF_HOLES = 3, GOLF_MAX = 4, GOLF_BALL = 7, GOLF_CUP = 17, GOLF_BOX = [230, 96, 770, 352] as const, GOLF_FIRST = 65, GOLF_GAP = 560, GOLF_SPREAD = 170, GOLF_DAYS = 12, GOLF_STAB = [0, 1, 2, 4] as const;
const DRAG = 190, LONG = 1050, SOFT = 270, TURN = 0.7, SWING = 0.27, PULSE = 2.6, EPS = 1 / 240;
export type Spot = readonly [number, number];
/** Eine Bahn: Abschlag, Loch, Steine (x, y, r), Wände (x, y, Breite, Höhe), Teich (Ellipse) und Wegpunkte, auf die der Pfeil zielt, wenn das Loch verdeckt ist */
export interface Green { id: 'stone' | 'pond' | 'mill' | 'hedge' | 'maze' | 'dogs' | 'tower' | 'pins' | 'shoe'; tee: Spot; cup: Spot; stones: readonly (readonly [number, number, number])[]; walls: readonly (readonly [number, number, number, number])[]; pond?: readonly [number, number, number, number]; via: readonly Spot[] }
const GREENS: readonly Green[] = [
  { id: 'stone', tee: [272, 224], cup: [712, 170], stones: [[430, 214, 25], [566, 262, 25], [610, 136, 22]], walls: [], via: [[430, 150], [430, 290]] },
  { id: 'pond', tee: [272, 296], cup: [712, 280], stones: [], walls: [], pond: [490, 290, 96, 50], via: [[490, 170]] },
  { id: 'mill', tee: [272, 296], cup: [706, 166], stones: [], walls: [[466, 96, 60, 96], [466, 256, 60, 96]], via: [[496, 224]] },
  { id: 'hedge', tee: [272, 150], cup: [708, 150], stones: [], walls: [[478, 96, 32, 160]], via: [[494, 306]] },
  { id: 'maze', tee: [272, 150], cup: [728, 282], stones: [], walls: [[400, 96, 28, 118], [570, 234, 28, 118]], via: [[414, 288], [584, 160]] },
  { id: 'dogs', tee: [272, 200], cup: [712, 262], stones: [[404, 206, 29], [512, 292, 31], [600, 172, 29]], walls: [], via: [[404, 290], [512, 210]] },
  { id: 'tower', tee: [272, 150], cup: [708, 262], stones: [[520, 178, 28], [520, 276, 28]], walls: [[506, 96, 28, 82], [506, 276, 28, 76]], via: [[520, 227]] },
  { id: 'pins', tee: [272, 224], cup: [724, 224], stones: [[500, 224, 10], [536, 204, 10], [536, 244, 10], [572, 184, 10], [572, 224, 10], [572, 264, 10], [608, 164, 10], [608, 204, 10], [608, 244, 10], [608, 284, 10]], walls: [], via: [[560, 130], [560, 318]] },
  { id: 'shoe', tee: [272, 280], cup: [636, 224], stones: [], walls: [[566, 148, 22, 152], [566, 148, 110, 22], [566, 278, 110, 22]], via: [[700, 122], [736, 210]] },
];
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3b1, 0x9e3779b1) ^ Math.imul(b + 0x6d7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Die Bahnen einer Runde: drei verschiedene, manche gespiegelt */
export function golfGreens(seed: number): Green[] {
  return GREENS.map((g, i) => [mix(seed, i), g] as const).sort((a, b) => a[0] - b[0]).slice(0, GOLF_HOLES).map(([v, g]) => { if (!((v >>> 7) % 2)) return g; const H = GOLF_BOX[1] + GOLF_BOX[3], f = (p: Spot): Spot => [p[0], H - p[1]];
    return { ...g, tee: f(g.tee), cup: f(g.cup), stones: g.stones.map(([x, y, r]) => [x, H - y, r] as const), walls: g.walls.map(([x, y, w, h]) => [x, H - y - h, w, h] as const), pond: g.pond && [g.pond[0], H - g.pond[1], g.pond[2], g.pond[3]], via: g.via.map(f) }; });
}
export interface Roll { pts: Spot[]; how: 'rest' | 'in' | 'wet' }
/** Der Ball von p in Richtung a mit Kraft 0 bis 1; pts alle 1/60 Sekunde */
export function golfRoll(g: Green, p: Spot, a: number, force: number): Roll {
  const [L, T, R, B] = GOLF_BOX, r = GOLF_BALL, pts: Spot[] = [p]; let [x, y] = p, v = Math.sqrt(2 * DRAG * (50 + LONG * force)), dx = Math.cos(a), dy = Math.sin(a);
  const bounce = (nx: number, ny: number): void => { const d = dx * nx + dy * ny; if (d >= 0) return; dx -= 2 * d * nx; dy -= 2 * d * ny; v *= 0.94; };
  for (let i = 1; v > 0 && i < 4000; i++) {
    x += dx * v * EPS; y += dy * v * EPS; v -= DRAG * EPS;
    if (x < L + r) { x = L + r; bounce(1, 0); } else if (x > R - r) { x = R - r; bounce(-1, 0); } if (y < T + r) { y = T + r; bounce(0, 1); } else if (y > B - r) { y = B - r; bounce(0, -1); }
    for (const [sx, sy, sr] of g.stones) { const d = Math.hypot(x - sx, y - sy); if (d < sr + r) { const nx = (x - sx) / d, ny = (y - sy) / d; x = sx + nx * (sr + r); y = sy + ny * (sr + r); bounce(nx, ny); } }
    for (const [wx, wy, w, h] of g.walls) { const qx = Math.max(wx, Math.min(wx + w, x)), qy = Math.max(wy, Math.min(wy + h, y)), d = Math.hypot(x - qx, y - qy); if (d < r) { const nx = d ? (x - qx) / d : -Math.sign(dx), ny = d ? (y - qy) / d : 0; x = qx + nx * r; y = qy + ny * r; bounce(nx, ny); } }
    if (i % 4 === 0) pts.push([x, y]);
    if (g.pond && ((x - g.pond[0]) / g.pond[2]) ** 2 + ((y - g.pond[1]) / g.pond[3]) ** 2 < 0.94) { pts.push([x, y]); return { pts, how: 'wet' }; }
    if (v < SOFT && Math.hypot(x - g.cup[0], y - g.cup[1]) < GOLF_CUP) { pts.push([x, y], g.cup); return { pts, how: 'in' }; }
  }
  pts.push([x, y]); return { pts, how: 'rest' };
}
const clear = (g: Green, a: Spot, b: Spot): boolean => { for (let i = 1; i < 40; i++) { const x = a[0] + ((b[0] - a[0]) * i) / 40, y = a[1] + ((b[1] - a[1]) * i) / 40; if (g.stones.some(([p, q, r]) => Math.hypot(x - p, y - q) < r + 6) || g.walls.some(([p, q, w, h]) => x > p - 6 && x < p + w + 6 && y > q - 6 && y < q + h + 6) || (g.pond && ((x - g.pond[0]) / g.pond[2]) ** 2 + ((y - g.pond[1]) / g.pond[3]) ** 2 < 1)) return false; } return true; };
/** Wohin der Pfeil im Mittel zeigt: zum Loch oder, wenn es verdeckt ist, zum nächsten freien Wegpunkt */
export function golfMid(g: Green, p: Spot): number { const to = clear(g, p, g.cup) ? g.cup : [...g.via].reverse().find((v) => Math.hypot(v[0] - p[0], v[1] - p[1]) > 40 && clear(g, p, v)) ?? g.cup; return Math.atan2(to[1] - p[1], to[0] - p[0]); }
const tri = (u: number): number => { const q = ((u % 2) + 2) % 2; return q < 1 ? q : 2 - q; };
/** Richtung nach t Sekunden Schwenken und Kraft nach t Sekunden Pendeln */
export const golfAim = (mid: number, t: number): number => mid - TURN + 2 * TURN * tri((t * SWING) / (2 * TURN));
export const golfForce = (t: number): number => tri(t / PULSE);
export const golfScore = (hits: number): number => (hits <= 5 ? 3 : hits <= 8 ? 2 : 1);
export const golfOpen = (s: GameState): boolean => !!s.golf && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openGolf(s: GameState, seed = (s.day * 173 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'golf'); const kit = (s.golfKit = s.golfKit === 0 ? 1 : 0); // Palastgarten und Planetarium wechseln sich ab
  s.golf = { ...(kit ? { kit } : {}), until: s.day + GOLF_DAYS, seed }; s.golfNext = s.day + GOLF_GAP + jitter(s, 521, GOLF_SPREAD); s.events.push({ type: 'golf', how: 'start', kit });
}
/** hits: Schläge auf allen Bahnen (aufgegebene Bahn: einer mehr als erlaubt), null abgesagt */
export function golfGo(s: GameState, hits: number | null): boolean {
  if (!golfOpen(s)) return false; const x = s.golf!; if (hits === null) { delete s.golf; return true; } if (!Number.isInteger(hits) || hits < GOLF_HOLES || hits > GOLF_HOLES * (GOLF_MAX + 1)) return false;
  const n = (x.done = golfScore(hits)); delete s.golf; addStab(s, s.player, GOLF_STAB[n]); s.events.push({ type: 'golf', how: 'done', n, kit: x.kit }); return true;
}
export function golfStep(s: GameState): void {
  const p = s.player;
  if (s.golf) { if (!golfOpen(s) || s.day > s.golf.until) delete s.golf; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.golfNext ?? GOLF_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'golf')) return;
  openGolf(s);
}
