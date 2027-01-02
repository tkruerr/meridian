// Was aus einer Entscheidung wird, als kleine Szene (1000 breit, das Handy zeigt etwa 290 bis 710; oben liegt der Titel bis y 162, unten ab y 440 der Text).

import { relation } from '../sim/diplomacy';
import type { Effect } from '../sim/dilemma-more';
import type { GameState } from '../sim/types';
import type { Land } from './filmset';
import { boss } from './cheek';
import { envoy, pinned } from './climb';
import { soldier } from './homeward';
import { child } from './quiz';
import { drawRipple, RIPPLES } from './ripples';
import { wide } from './scent';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type FlagFn = (l: Land, x: number, y: number, w: number, h: number) => void;
export const UPSHOTS = ['joy', 'anger', 'rich', 'spent', 'recruits', 'leave', 'lab', 'build', 'friends', 'cold', 'worry', 'calm', 'spirit', 'bread', 'loot', 'guns'] as const;
export type UpshotId = (typeof UPSHOTS)[number];
/** cards: statt einer Szene mehrere nebeneinander an der Wand, eine je Antwort */
export interface UpshotShot { id: UpshotId; own: Land; other?: Land; cards?: readonly UpshotId[]; /** gesperrte Antworten: abgedunkelt mit Schloss */ shut?: readonly boolean[]; /** Nummer des Satzes: zu 3 und 4 gibt es eigene Bilder (ripples.ts) */ say?: number }

/** Welche Wirkung man am deutlichsten sieht: Gewicht je Einheit, was gut ist und was schlecht. Bezahltes Gold zählt wenig, denn dafür gibt es ja etwas. */
const SEEN: readonly [keyof Effect, number, UpshotId | null, UpshotId | null][] = [
  ['stab', 0.1, 'joy', 'anger'], ['gold', 0.045, 'rich', 'spent'], ['men', 7, 'recruits', 'leave'], ['rel', 0.07, 'friends', 'cold'], ['research', 4, 'lab', null], ['dev', 50, 'build', null], ['threat', 0.12, 'worry', 'calm'], ['weary', 6, null, 'calm'], ['morale', 0.9, 'spirit', null],
];
/** Die Szene zur Wahl; rel zählt nur mit einem Nachbarn. Die sechs alten Entscheidungen haben keine Wirkungsliste. */
const OLD: Readonly<Record<string, readonly [UpshotId, UpshotId | null]>> = { harvest: ['rich', 'recruits'], refugees: ['recruits', null], festival: ['joy', null], reform: ['spirit', null], incident: ['cold', 'friends'], trade: ['friends', null] };
/** Alle sichtbaren Wirkungen einer Wahl, die deutlichste zuerst */
function ranked(kind: string, opt: number, fx: Effect | null, other: boolean): UpshotId[] {
  if (!fx) { const id = OLD[kind]?.[opt]; return id ? [id] : []; }
  const all: [UpshotId, number][] = [];
  for (const [k, w, up, down] of SEEN) {
    const v = fx[k] ?? 0, id = v > 0 ? up : v < 0 ? down : null, q = Math.abs(v) * w * (k === 'gold' && v < 0 ? 0.3 : 1);
    if (id && (k !== 'rel' || other)) all.push([id, q]);
  }
  return all.sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
export const upshotOf = (kind: string, opt: number, fx: Effect | null, other: boolean): UpshotId | null => ranked(kind, opt, fx, other)[0] ?? null;
/** Ein Bild je Antwort, möglichst jedes anders: Zeigt eine frühere schon dasselbe, zählt die nächstdeutliche Wirkung. */
export function upshotSet(kind: string, fx: readonly (Effect | null)[], other: boolean): (UpshotId | null)[] {
  const out: (UpshotId | null)[] = [];
  fx.forEach((e, i) => { const l = ranked(kind, i, e, other); out.push(l.find((x) => !out.includes(x)) ?? l[0] ?? null); });
  return out;
}
/** Dasselbe als kleines Zeichen für die Knöpfe auf der Karte */
export const UPSHOT_ICON: Readonly<Record<UpshotId, string>> = { rich: 'PiggyBank', spent: 'Coins', recruits: 'Users', leave: 'Footprints', joy: 'Heart', anger: 'Flame', friends: 'Handshake', cold: 'Snowflake', lab: 'FlaskConical', build: 'Building2', worry: 'Eye', calm: 'Feather', spirit: 'Flag', bread: 'CookingPot', loot: 'Gift', guns: 'Swords' };

/** Stand des Landes vor einer Wahl, um danach zu sehen, was sich bewegt hat */
export interface Pulse { gold: number; men: number; stab: number; weary: number; threat: number; morale: number; rel: number[] }
export function pulse(s: GameState): Pulse {
  const p = s.player, k = s.countries[p], own = s.armies.filter((a) => a.owner === p);
  return { gold: k.treasury, men: k.manpower, stab: k.stab ?? 60, weary: k.weary ?? 0, threat: k.threat, morale: own.length ? own.reduce((n, a) => n + a.morale, 0) / own.length : 0, rel: s.countries.map((c) => (c.alive && c.id !== p ? relation(s, p, c.id) : 0)) };
}
const LEAST = { gold: 6, men: 0.04, stab: 2, weary: 0.04, threat: 2, morale: 0.08, rel: 5 }; // darunter sieht man im Land nichts davon
/** Dieselben Szenen für alle übrigen Karten: was die Wahl spürbar verändert hat, sonst nichts. Bloßes Bezahlen ist keine Szene wert. */
export function shiftOf(s: GameState, was: Pulse): { id: UpshotId; other: number } | null {
  const now = pulse(s), st = s.stats[s.player], fx: Effect = {}, pay = Math.max(0.5, st.income); let other = -1, most = 0;
  now.rel.forEach((v, i) => { const d = v - (was.rel[i] ?? v); if (s.countries[i].alive && Math.abs(d) > Math.abs(most)) { most = d; other = i; } });
  const set = (k: keyof typeof LEAST, v: number): void => { if (Math.abs(v) >= LEAST[k]) fx[k] = v; };
  set('gold', Math.min(40, Math.max(0, now.gold - was.gold) / pay)); set('men', (now.men - was.men) / Math.max(1, st.manpowerCap)); set('stab', now.stab - was.stab); set('weary', now.weary - was.weary); set('threat', now.threat - was.threat); set('morale', now.morale - was.morale); set('rel', most);
  const id = upshotOf('', 0, fx, other >= 0); return id ? { id, other: id === 'friends' || id === 'cold' ? other : -1 } : null;
}

const INK = '#17202e';
const shape = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
const cloud = (c: Ctx, x: number, y: number, k: number, col: string): void => { for (const [a, b, r] of [[-34, 6, 22], [0, 0, 30], [34, 8, 20]]) oval(c, col, x + a * k, y + b * k, r * k * 1.3, r * k * 0.8); };
/** Marktplatz mit Häusern und Rathaus */
function square(c: Ctx, sky: string[], dim: boolean): void {
  fill(c, sky, -60, 340); const w = dim ? ['#8a8494', '#7a7888', '#948a8c', '#84808e'] : ['#f0d0a0', '#e0a890', '#cfe0c4', '#f0e0b4'], lit = dim ? '#c8b878' : '#7ab0d0';
  for (let i = 0; i < 10; i++) { const x = -50 + i * 112, h = 130 + ((i * 47) % 50); box(c, w[i % 4], x, 340 - h, 108, h, 0); shape(c, dim ? '#5a4650' : '#b8563c', [x - 6, 341 - h, x + 54, 300 - h, x + 114, 341 - h]); for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) box(c, lit, x + 14 + q * 31, 356 - h + r * 48, 17, 25, 3); }
  fill(c, dim ? ['#6c6874', '#4a4854'] : ['#d8c8a8', '#b8a27c'], 336, 700); c.globalAlpha = 0.16; for (let i = 0; i < 9; i++) line(c, INK, 2, -60, 352 + i * i * 4.6, 1060, 352 + i * i * 4.6); c.globalAlpha = 1;
}
function hills(c: Ctx, sky: string[], a = '#8ac46a', b = '#6aa84e'): void {
  fill(c, sky, -60, 330); c.fillStyle = a; c.beginPath(); c.moveTo(-60, 330); c.bezierCurveTo(150, 200, 320, 250, 500, 290); c.bezierCurveTo(700, 330, 820, 210, 1060, 270); c.lineTo(1060, 700); c.lineTo(-60, 700); c.fill(); fill(c, [b, '#4a8a3c'], 330, 700);
}
function coin(c: Ctx, x: number, y: number, r: number, turn = 1): void { oval(c, '#b8862a', x, y + 2, r * Math.max(0.15, Math.abs(turn)), r); oval(c, '#f4c84a', x, y, r * Math.max(0.15, Math.abs(turn)), r); oval(c, '#ffe58a', x, y, r * 0.6 * Math.max(0.15, Math.abs(turn)), r * 0.6); }

const SCENES: Record<UpshotId, (c: Ctx, s: UpshotShot, t: number, flag: FlagFn) => void> = {
  // Straßenfest mit Lampions, Geige und Tanz
  joy(c, s, t, flag) {
    square(c, ['#5ab4ec', '#d8f0fa'], false); flag(s.own, 470, 176, 84, 54);
    for (let r = 0; r < 2; r++) { c.strokeStyle = '#6a4a3a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-40, 150 + r * 46); c.quadraticCurveTo(500, 262 + r * 40, 1040, 150 + r * 46); c.stroke(); for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, y = 150 + r * 46 + 2 * u * (1 - u) * (112 - 6 * r), x = -40 + 1080 * u; shape(c, ['#e0483a', '#f0c04a', '#2f9a8a', '#fff6e2', '#6a5ac8'][(i + r) % 5], [x - 11, y, x + 11, y, x + 4 * Math.sin(t * 3 + i), y + 25]); } }
    for (let i = 0; i < 12; i++) child(c, 30 + i * 86, 350, 0.95, i, t + i, i % 3 ? 'glad' : 'calm');
    for (let i = 0; i < 7; i++) { const a = t * 0.9 + (i / 7) * 6.283, x = 500 + 168 * Math.cos(a), y = 404 + 22 * Math.sin(a); child(c, x, y, 1.2 + 0.12 * Math.sin(a), i + 2, t + i * 0.4, 'glad'); }
    for (let i = 0; i < 6; i++) { const u = (t * 0.34 + i / 6) % 1, x = 330 + i * 70 + 14 * Math.sin(u * 8); c.globalAlpha = Math.sin(u * Math.PI); oval(c, INK, x, 300 - 90 * u, 7, 5); line(c, INK, 3, x + 6, 300 - 90 * u, x + 6, 274 - 90 * u); c.globalAlpha = 1; }
  },
  // Protest im Regen, mit Topfdeckeln und Schildern
  anger(c, _s, t) {
    square(c, ['#5a6274', '#a8a4ac'], true); for (let i = 0; i < 6; i++) cloud(c, ((i * 210 + t * 14) % 1240) - 110, 40 + ((i * 37) % 50), 1.7, '#6c7282');
    for (let i = 0; i < 13; i++) child(c, 10 + i * 82, 356, 1, i, t, 'oh');
    for (const [i, x] of [180, 336, 440, 566, 672, 820].entries()) { const h = 6 * Math.sin(t * 5 + i * 2); child(c, x, 416, 1.4, i * 2 + 4, t + i, 'mad'); line(c, '#8a6234', 6, x + 30, 392, x + 30, 262 + h); box(c, '#fff6e2', x - 14, 204 + h, 88, 62, 5); const q = x + 30, y = 235 + h; if (i % 3 === 0) { line(c, '#c8301f', 9, q, y - 20, q, y + 5); oval(c, '#c8301f', q, y + 18, 5.5); } else if (i % 3 === 1) { oval(c, '#f0c04a', q, y, 23, 23); line(c, INK, 4, q - 13, y - 11, q - 4, y - 7); line(c, INK, 4, q + 13, y - 11, q + 4, y - 7); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(q, y + 15, 9, 3.5, 5.9); c.stroke(); } else { oval(c, '#c8301f', q, y, 23, 23); oval(c, '#fff6e2', q, y, 16, 16); line(c, '#c8301f', 7, q - 14, y - 14, q + 14, y + 14); } }
    c.globalAlpha = 0.4; for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 60) % 1060, y = ((i * 71 + t * 560) % 620) - 40; line(c, '#d8e4f4', 2, x, y, x - 5, y + 20); } c.globalAlpha = 1;
  },
  // Schatzkammer: Es regnet Münzen, jemand schaufelt
  rich(c, _s, t) {
    fill(c, ['#5a4634', '#8a6a48'], -60, 360); for (let r = 0; r < 9; r++) for (let i = 0; i < 13; i++) box(c, (i + r) % 3 ? '#6e553c' : '#7a5f44', -60 + i * 92 + (r % 2) * 46, -60 + r * 46, 88, 42, 5); fill(c, ['#4a3626', '#2e2118'], 344, 700);
    glow(c, 'rgba(255,214,110,.6)', 500, 330, 330); oval(c, '#8a909c', 820, 230, 98); oval(c, '#b4bac6', 820, 230, 82); for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 0.4; line(c, '#5a6070', 9, 820, 230, 820 + 52 * Math.cos(a), 230 + 52 * Math.sin(a)); } oval(c, '#e6c46a', 820, 230, 15);
    c.fillStyle = '#e0ac34'; c.beginPath(); c.moveTo(230, 440); c.quadraticCurveTo(380, 410, 500, 268); c.quadraticCurveTo(620, 410, 780, 440); c.fill(); for (let r = 0; r < 9; r++) for (let i = 0; i <= r * 2; i++) coin(c, 500 + (i - r) * 27 * (0.7 + r * 0.05), 284 + r * 18, 12, 0.7 + 0.3 * Math.sin(i * 3 + r + t));
    for (let i = 0; i < 16; i++) { const u = (t * 0.55 + i * 0.173) % 1; coin(c, 500 + (((i * 67) % 260) - 130) * (0.4 + 0.6 * u), -30 + 330 * u * u + 20 * u, 12, Math.cos(t * 7 + i)); }
    child(c, 330, 410, 1.5, 1, t, 'glad'); child(c, 676, 414, 1.45, 2, t + 1, 'glad'); child(c, 160, 414, 1.3, 5, t, 'calm');
  },
  // Leere Schatztruhe mit Motte
  spent(c, _s, t) {
    fill(c, ['#54545e', '#7a7680'], -60, 360); for (let r = 0; r < 9; r++) for (let i = 0; i < 13; i++) box(c, (i + r) % 3 ? '#686670' : '#72707a', -60 + i * 92 + (r % 2) * 46, -60 + r * 46, 88, 42, 5); fill(c, ['#46424a', '#2a282e'], 344, 700); glow(c, 'rgba(255,240,200,.28)', 500, 260, 260);
    shape(c, '#5e3c20', [392, 296, 410, 204, 590, 204, 608, 296]); shape(c, '#7a5230', [404, 292, 420, 214, 580, 214, 596, 292]); box(c, '#2a1a10', 386, 292, 228, 40, 4); box(c, '#8a5c34', 378, 318, 244, 104, 8); for (const x of [410, 578]) box(c, '#c8a040', x, 318, 14, 104, 2); box(c, '#e6c46a', 482, 324, 36, 40, 5); oval(c, INK, 500, 340, 5.5); box(c, INK, 497, 340, 6, 14, 2);
    const a = t * 1.7, x = 500 + 86 * Math.sin(a), y = 226 + 30 * Math.sin(a * 2.3), f = 0.35 + 0.65 * Math.abs(Math.sin(t * 13)); for (const d of [-1, 1]) { oval(c, '#e8dcc0', x + d * 11 * f, y - 4, 12 * f, 9); oval(c, '#d0c0a0', x + d * 8 * f, y + 6, 8 * f, 6); } oval(c, '#8a7a5a', x, y, 3, 9); coin(c, 690, 424, 13);
    child(c, 318, 412, 1.5, 0, t, 'oh'); child(c, 760, 412, 1.4, 3, t, 'oh');
  },
  // Schlange vor der Kaserne, eine bekommt gerade die Mütze
  recruits(c, s, t, flag) {
    hills(c, ['#78c4ee', '#e2f2ee']); box(c, '#b89c70', 566, 172, 440, 176, 3); shape(c, '#6a4a34', [548, 178, 786, 88, 1024, 178]); for (let i = 0; i < 4; i++) box(c, '#5a86a4', 716 + i * 70, 216, 36, 46, 3); box(c, '#4a3424', 606, 226, 74, 122, 4); line(c, '#8a8f9c', 6, 540, 372, 540, 168); flag(s.own, 542, 170, 92, 58);
    box(c, '#7a5230', 590, 380, 170, 14, 3); for (const x of [600, 740]) box(c, '#5e3c20', x, 392, 10, 40, 0); box(c, '#fff', 640, 372, 54, 9, 1); soldier(c, 676, 404, 1.25, 0, 0); box(c, '#7a5230', 590, 384, 170, 12, 3);
    const u = (t * 0.42) % 1; for (let i = 0; i < 8; i++) { const x = 548 - (i + u) * 74 + 40; child(c, x, 398 - 4 * Math.abs(Math.sin(t * 8 + i)), 1.35, 7 - i, t + i, i === 0 ? 'glad' : 'calm'); }
    for (let i = 0; i < 4; i++) soldier(c, 800 + ((i * 74 + t * 34) % 296), 432, 1.15, i, t * 6);
  },
  // Männer geben die Uniform ab und gehen nach Hause
  leave(c, _s, t) {
    hills(c, ['#f0a86a', '#fbe2b0'], '#b89a5a', '#9a8a4c'); glow(c, 'rgba(255,220,140,.8)', 500, 250, 200); oval(c, '#fff0c0', 500, 262, 50); fill(c, ['#8a7c46', '#5e5630'], 330, 700); shape(c, '#d8bc84', [470, 330, 530, 330, 720, 700, 280, 700]);
    for (let i = 0; i < 4; i++) soldier(c, 500 + (i % 2 ? 34 : -34) - (i > 1 ? 8 : 0), 346 + i * 26, 0.72 + i * 0.17, i, t * 5 + i, { bare: true, back: true, pack: true });
    box(c, '#7a5a34', 236, 366, 150, 62, 4); for (let i = 0; i < 6; i++) { oval(c, '#55683f', 262 + (i % 5) * 25, 360 - (i > 4 ? 14 : 0), 19, 9); oval(c, '#3b4a2c', 262 + (i % 5) * 25, 365 - (i > 4 ? 14 : 0), 21, 4); } child(c, 690, 414, 1.35, 1, t, 'glad');
  },
  // Labor: Es zischt, es leuchtet, es klappt
  lab(c, _s, t) {
    fill(c, ['#d4e8ec', '#a8ccd4'], -60, 360); for (let i = 0; i < 9; i++) line(c, 'rgba(255,255,255,.5)', 2, -40 + i * 130, -60, -40 + i * 130, 344); fill(c, ['#6a8a94', '#466068'], 344, 700); box(c, '#2f4a5a', 330, 176, 340, 122, 6); box(c, '#17303e', 338, 184, 324, 106, 4);
    c.strokeStyle = '#7af0c0'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, up = ease(t, 0.3, 2.2); c.lineTo(350 + u * 300, 276 - 78 * up * u * u - 7 * Math.sin(u * 24 + t * 5) * (1 - u)); } c.stroke();
    box(c, '#eef4f6', 200, 364, 600, 20, 4); box(c, '#b4c8ce', 214, 384, 572, 70, 0); for (const [i, x] of [270, 340, 412, 588, 660, 736].entries()) { const col = ['#e0607a', '#5ac88a', '#f0c04a', '#6a8af0', '#c87ae0', '#4ac8d8'][i]; if (i % 2) { box(c, 'rgba(255,255,255,.7)', x - 9, 306, 18, 26, 3); shape(c, 'rgba(255,255,255,.75)', [x - 9, 328, x + 9, 328, x + 28, 364, x - 28, 364]); shape(c, col, [x - 17, 344, x + 17, 344, x + 26, 363, x - 26, 363]); } else { box(c, 'rgba(255,255,255,.75)', x - 11, 302, 22, 62, 9); box(c, col, x - 9, 326, 18, 36, 8); } for (let j = 0; j < 3; j++) { const u = (t * 0.6 + j / 3 + i * 0.13) % 1; c.globalAlpha = 1 - u; oval(c, col, x + 8 * Math.sin(u * 7 + j), 300 - 50 * u, 4 + 6 * u); c.globalAlpha = 1; } }
    glow(c, 'rgba(255,240,150,.8)', 500, 320, 62 + 12 * Math.sin(t * 6)); oval(c, '#fff3a8', 500, 316, 25, 27); box(c, '#8a909c', 490, 342, 20, 20, 3); for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.5; line(c, '#ffd84a', 4, 500 + 38 * Math.cos(a), 316 + 38 * Math.sin(a), 500 + 52 * Math.cos(a), 316 + 52 * Math.sin(a)); }
    child(c, 376, 420, 1.45, 1, t, 'glad'); child(c, 626, 420, 1.45, 4, t + 1, 'glad'); child(c, 130, 410, 1.4, 2, t, 'glad'); child(c, 868, 410, 1.4, 5, t, 'glad');
  },
  // Baustelle: Kran, Gerüst, ein Stockwerk nach dem anderen
  build(c, s, t, flag) {
    hills(c, ['#6cc0ee', '#f0f2dc'], '#a8c070', '#c0a068'); fill(c, ['#c8a870', '#8a6e42'], 330, 700); const n = 1 + Math.min(4, Math.floor(t * 1.3)); for (let i = 0; i < n; i++) { const y = 334 - i * 40; box(c, i % 2 ? '#e0c8a0' : '#d4b88c', 400, y - 38, 200, 39, 0); for (let q = 0; q < 5; q++) box(c, '#6aa4c4', 412 + q * 38, y - 30, 22, 22, 2); } if (n > 4) { line(c, '#5a6070', 4, 412, 140, 412, 92); flag(s.own, 413, 92, 54, 34); };
    c.globalAlpha = 0.9; for (const x of [386, 614]) line(c, '#a8783c', 5, x, 376, x, 170); for (let i = 0; i < 5; i++) line(c, '#a8783c', 4, 378, 366 - i * 44, 622, 366 - i * 44); c.globalAlpha = 1; line(c, '#e8a020', 12, 770, 400, 770, 96); line(c, '#e8a020', 8, 850, 104, 470, 104); line(c, '#c88414', 4, 770, 70, 480, 104); box(c, '#5a6070', 818, 104, 44, 32, 3); box(c, '#f4c84a', 752, 112, 34, 36, 4); const x = 640 + 70 * Math.sin(t * 0.8), y = 210 + 16 * Math.sin(t * 1.3); line(c, INK, 2.5, x, 106, x, y); box(c, '#b8643a', x - 30, y, 60, 24, 2);
    for (const [i, q] of [290, 470, 580, 690, 180, 880].entries()) { child(c, q, 410 + (i % 2) * 8, 1.4, i, t + i, i % 3 === 1 ? 'glad' : 'ask'); const h = 410 + (i % 2) * 8 - 80 - (i % 3 === 1 ? 12.6 * Math.abs(Math.sin((t + i) * 6 + i)) : 0); oval(c, '#f4b820', q, h - 4, 23, 15); box(c, '#f4b820', q - 28, h + 2, 56, 7, 3); }
  },
  // Grenze mit offenem Schlagbaum: Man tauscht Kuchen
  friends(c, s, t, flag) {
    hills(c, ['#74c6f2', '#e8f6ea']); oval(c, '#fff3b8', 500, 176, 44); fill(c, ['#7ab85a', '#4a8a3c'], 330, 700); shape(c, '#e0c892', [-60, 380, 1060, 380, 1060, 470, -60, 470]);
    for (const [q, l] of [[-1, s.own], [1, s.other ?? s.own]] as const) { const x = 500 + q * 168; line(c, '#d8dce4', 7, x, 390, x, 176); flag(l, x + (q < 0 ? 3 : -91), 178, 88, 56); box(c, '#fbeccb', 500 + q * 330 - 56, 282, 112, 104, 3); shape(c, '#b8523a', [500 + q * 330 - 68, 286, 500 + q * 330, 238, 500 + q * 330 + 68, 286]); }
    const up = ease(t, 0.2, 1.4); c.save(); c.translate(430, 366); c.rotate(-1.25 * up); for (let i = 0; i < 7; i++) box(c, i % 2 ? '#fff' : '#e0483a', i * 20, -5, 20, 10, 0); c.restore(); box(c, '#5a6070', 420, 356, 20, 44, 3);
    const m = 54 * (1 - ease(t, 0.8, 2)); child(c, 432 - m, 414, 1.6, 0, t, t > 2 ? 'glad' : 'calm'); child(c, 572 + m, 414, 1.6, 4, t + 1, t > 2 ? 'glad' : 'calm'); box(c, '#fff6e2', 474, 398, 56, 8, 4); box(c, '#d88a5a', 482, 378, 40, 21, 5); box(c, '#fff', 482, 374, 40, 9, 4); for (const x of [491, 502, 513]) oval(c, '#e0304a', x, 372, 4); for (let i = 0; i < 6; i++) child(c, i < 3 ? 90 + i * 92 : 730 + (i - 3) * 92, 398, 1.15, i + 6, t + i, 'glad');
  },
  // Dieselbe Grenze, zu: Man dreht sich den Rücken zu, es schneit
  cold(c, s, t, flag) {
    hills(c, ['#7e92ac', '#ccd6e0'], '#c4d0d8', '#e0e8ee'); fill(c, ['#dce6ec', '#a8b8c4'], 330, 700); for (const [q, l] of [[-1, s.own], [1, s.other ?? s.own]] as const) { const x = 500 + q * 168; line(c, '#5a6272', 7, x, 390, x, 176); flag(l, x + (q < 0 ? -91 : 3), 178, 88, 56); box(c, '#9aa4b0', 500 + q * 340 - 56, 282, 112, 104, 3); shape(c, '#e8f0f6', [500 + q * 340 - 68, 286, 500 + q * 340, 240, 500 + q * 340 + 68, 286]); }
    for (let i = 0; i < 7; i++) line(c, '#4a5262', 6, 500, 400 - i * 22, 500, 392 - i * 22); line(c, '#4a5262', 9, 500, 432, 500, 250); for (let r = 0; r < 3; r++) { c.strokeStyle = '#5a6272'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 24; i++) c.lineTo(384 + i * 10, 300 + r * 34 + (i % 2 ? 7 : -7)); c.stroke(); }
    for (let i = 0; i < 10; i++) box(c, i % 2 ? '#fff' : '#c8301f', 390 + i * 22, 384, 22, 13, 0); for (const q of [-1, 1]) { soldier(c, 500 + q * 120, 430, 1.55, q > 0 ? 1 : 0, 0, { back: true, arms: 'low' }); const u = (t * 0.4 + (q > 0 ? 0.5 : 0)) % 1; c.globalAlpha = 0.7 * (1 - u); cloud(c, 500 + q * (150 + 34 * u), 286 - 24 * u, 0.3 + 0.3 * u, '#fff'); c.globalAlpha = 1; }
    for (let i = 0; i < 60; i++) { const y = ((i * 53 + t * 62) % 600) - 40; oval(c, '#fff', ((i * 97 + 22 * Math.sin(t + i)) % 1040) - 20, y, 2.5 + (i % 3)); }
  },
  // Kiosk im Ausland: Alle lesen dieselbe Schlagzeile
  worry(c, s, t, flag) {
    square(c, ['#8a88a8', '#e0b8a0'], true); box(c, '#3a5a4a', 394, 206, 212, 180, 6); shape(c, '#c8503a', [376, 216, 400, 170, 600, 170, 624, 216]); for (let i = 0; i < 5; i++) shape(c, '#fff6e2', [401 + i * 45, 216, 412 + i * 40, 170, 430 + i * 40, 170, 425 + i * 45, 216]); box(c, '#e8d8a8', 412, 232, 176, 90, 3); child(c, 500, 322, 1.2, 2, t, 'oh'); box(c, '#5a7a64', 384, 320, 232, 66, 4); for (let i = 0; i < 5; i++) { box(c, '#fff6e2', 394 + i * 44, 330, 36, 46, 1); box(c, '#c8301f', 398 + i * 44, 335, 28, 9, 0); for (let r = 0; r < 3; r++) box(c, '#8a8478', 398 + i * 44, 350 + r * 8, 28, 3, 0); }
    for (const [i, x] of [300, 392, 612, 704, 190, 820].entries()) { const y = 420 + (i % 2) * 8; child(c, x, y, 1.45, i + 1, t, 'oh'); const q = y - 42 + 1.5 * Math.sin(t * 6 + i); box(c, '#fff6e2', x - 36, q, 72, 48, 2); line(c, '#c8bca0', 2, x, q, x, q + 48); if (i % 2) flag(s.own, x - 31, q + 6, 28, 18); else box(c, '#c8301f', x - 31, q + 6, 26, 14, 0); for (let r = 0; r < 4; r++) box(c, '#9a9484', x + 5, q + 7 + r * 9, 25, 3, 0); for (let r = 0; r < 2; r++) box(c, '#9a9484', x - 31, q + 29 + r * 8, 26, 3, 0); }
    for (const [x, d] of [[330, 0], [660, 1.4]] as const) { const h = 6 * Math.sin(t * 2.4 + d); oval(c, '#fff', x, 268 + h, 25, 21); shape(c, '#fff', [x - 6, 284 + h, x + 12, 284 + h, x - 6, 304 + h]); line(c, '#c8301f', 6.5, x, 257 + h, x, 270 + h); oval(c, '#c8301f', x, 279 + h, 3.6); }
  },
  // Ruhiger Abend am See, eine Taube landet
  calm(c, _s, t) {
    fill(c, ['#8ac8ee', '#fbdcc0'], -60, 300); oval(c, '#fff0c0', 500, 210, 46); glow(c, 'rgba(255,230,170,.7)', 500, 210, 150); shape(c, '#7a98b4', [-60, 300, 120, 190, 280, 280, 420, 226, 560, 290, 720, 196, 900, 278, 1060, 214, 1060, 310, -60, 310]); fill(c, ['#a8d4e4', '#5a9ab8'], 296, 380); for (let i = 0; i < 16; i++) line(c, 'rgba(255,255,255,.55)', 3, ((i * 137 + t * 12) % 1080) - 40, 308 + (i % 6) * 11, ((i * 137 + t * 12) % 1080) - 4, 308 + (i % 6) * 11);
    const b = 672 + 30 * Math.sin(t * 0.2); shape(c, '#8a5230', [b - 44, 330, b + 44, 330, b + 30, 348, b - 30, 348]); line(c, '#5e3c20', 4, b, 330, b, 262); shape(c, '#fff6e2', [b + 3, 264, b + 42, 322, b + 3, 322]); fill(c, ['#7ab45a', '#4a8238'], 374, 700); for (let i = 0; i < 30; i++) oval(c, ['#fff', '#f0c04a', '#e87a9a'][i % 3], (i * 173) % 1000, 384 + ((i * 41) % 60), 4);
    box(c, '#8a5c34', 392, 392, 216, 10, 3); for (const x of [404, 584]) box(c, '#6a4424', x, 400, 11, 34, 0); child(c, 440, 398, 1.4, 1, t, 'calm'); child(c, 556, 398, 1.4, 2, t, 'calm'); box(c, '#9a6a3e', 392, 372, 216, 9, 3);
    const u = ease(t, 0.3, 2.6), x = 760 - 262 * u, y = 170 + 178 * u - 60 * Math.sin(u * 3.14), f = u < 1 ? Math.sin(t * 14) : 0.1; oval(c, '#fff', x, y, 21, 12); oval(c, '#fff', x - 17, y - 11, 9); shape(c, '#e8a020', [x - 25, y - 12, x - 34, y - 8, x - 24, y - 7]); oval(c, INK, x - 20, y - 13, 1.8); shape(c, '#eef2f8', [x + 14, y - 5, x + 40, y - 3, x + 38, y + 9, x + 12, y + 6]); shape(c, '#dfe6f0', [x - 6, y - 4, x + 14, y - 4, x + 16, y - 4 - 32 * f]); line(c, '#4a8a3c', 2.5, x - 32, y - 7, x - 46, y - 2); oval(c, '#5aa84a', x - 42, y - 7, 5, 3); oval(c, '#5aa84a', x - 47, y, 5, 3);
  },
  // Eroberte Stadt, freundlich: Suppe und Brot vom Wagen
  bread(c, s, t, flag) {
    square(c, ['#8ac0e0', '#f6ead0'], false); box(c, '#55683f', 560, 226, 250, 130, 8); shape(c, '#6e8450', [552, 232, 580, 178, 790, 178, 818, 232]); box(c, '#3b4a2c', 582, 246, 206, 74, 4); for (const x of [604, 766]) { oval(c, '#23201c', x, 366, 30, 30); oval(c, '#8a8f9c', x, 366, 12, 12); } flag(s.own, 652, 184, 66, 42); soldier(c, 660, 352, 1.05, 0, 0); soldier(c, 734, 352, 1.05, 2, 0); box(c, '#8a5c34', 566, 316, 238, 15, 3); for (let i = 0; i < 6; i++) { oval(c, '#c8843c', 586 + i * 24, 308, 15, 9); line(c, '#f0c080', 2.5, 578 + i * 24, 304, 586 + i * 24, 309); }
    box(c, '#5a6070', 744, 288, 48, 30, 5); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.globalAlpha = 0.6 * (1 - u); oval(c, '#fff', 768 + 9 * Math.sin(u * 7 + i), 282 - 50 * u, 7 + 10 * u, 6 + 8 * u); c.globalAlpha = 1; }
    const u = (t * 0.3) % 1; for (let i = 0; i < 7; i++) { const x = 548 - (i + u) * 72 + 40; child(c, x, 404, 1.3, 7 - i, t + i, i < 1 ? 'glad' : 'calm'); } for (const [i, x] of [350, 660, 756, 212].entries()) { child(c, x, 436, 1.4, i + 1, t + i, 'calm'); oval(c, '#c8843c', x, 418, 19, 11); line(c, '#f0c080', 3, x - 9, 413, x + 4, 420); }
  },
  // Eroberte Stadt, geplündert: Bilder, Kisten und eine Standuhr wandern auf den Laster
  loot(c, _s, t) {
    square(c, ['#4a4a6a', '#c88a6a'], true); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const u = (t * 0.12 + j / 4 + i * 0.1) % 1; c.globalAlpha = 0.5 * (1 - u); oval(c, '#3a3640', 170 + i * 330 + 40 * u, 210 - 190 * u, 20 + 44 * u, 16 + 34 * u); c.globalAlpha = 1; }
    box(c, '#3b4a2c', 560, 300, 290, 66, 5); box(c, '#55683f', 838, 234, 116, 132, 9); box(c, '#a8c4d0', 872, 250, 66, 46, 4); for (const x of [610, 690, 890]) { oval(c, '#1c1a18', x, 372, 32, 32); oval(c, '#8a8f9c', x, 372, 12, 12); }
    box(c, '#8a5c34', 580, 246, 66, 54, 3); line(c, '#5e3c20', 4, 582, 248, 644, 298); box(c, '#c8a040', 654, 210, 74, 90, 3); box(c, '#5a8ab0', 662, 218, 58, 74, 0); oval(c, '#f0c8a4', 691, 246, 13, 16); box(c, '#8a3a4a', 675, 262, 32, 30, 8); box(c, '#6a4024', 744, 178, 44, 122, 5); oval(c, '#fff6e2', 766, 204, 15, 15); line(c, INK, 2.5, 766, 204, 766 + 1.5 * Math.sin(t * 3), 193); for (let i = 0; i < 4; i++) coin(c, 598 + i * 11, 240 - (i % 2) * 7, 9);
    for (let i = 0; i < 3; i++) { const x = 60 + ((i * 180 + t * 62) % 520), g = x > 520 ? 1 - (x - 520) / 60 : 1; c.globalAlpha = Math.max(0, g); soldier(c, x, 426, 1.5, i, t * 7 + i, { arms: 'up' }); if (i === 0) { box(c, '#c8a040', x - 46, 226, 92, 54, 3); box(c, '#7ab46a', x - 39, 233, 78, 40, 0); shape(c, '#e8f0f6', [x - 30, 273, x - 6, 243, x + 16, 273]); } else if (i === 1) { box(c, '#8a5c34', x - 38, 226, 76, 52, 3); for (let j = 0; j < 4; j++) coin(c, x - 24 + j * 16, 223, 10); } else { oval(c, '#e6c46a', x, 256, 24, 24); box(c, '#e6c46a', x - 8, 226, 16, 18, 3); } c.globalAlpha = 1; }
    child(c, 352, 356, 1, 1, t, 'oh'); child(c, 436, 356, 1, 4, t, 'oh');
  },
  // Eroberte Stadt, Arsenal: Tore auf, Geschütze heraus
  guns(c, s, t, flag) {
    fill(c, ['#7a8290', '#a4a8ae'], -60, 350); for (let i = 0; i < 6; i++) { box(c, '#5e6674', -40 + i * 190, -60, 14, 410, 0); box(c, '#d8e4ec', 4 + i * 190, 40, 100, 34, 3); } fill(c, ['#6a6e76', '#44484e'], 346, 700); flag(s.own, 452, 150, 96, 60); line(c, '#4a5262', 5, 440, 148, 560, 148);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { box(c, '#6e7a4a', 70 + i * 74 + r * 37, 306 - r * 44, 70, 41, 3); line(c, '#4a5430', 4, 74 + i * 74 + r * 37, 326 - r * 44, 136 + i * 74 + r * 37, 326 - r * 44); oval(c, '#f0c04a', 105 + i * 74 + r * 37, 326 - r * 44, 6); }
    for (let i = 0; i < 9; i++) { const x = 700 + i * 28; box(c, '#b8923c', x, 292, 18, 56, 3); shape(c, '#8a909c', [x, 293, x + 9, 262, x + 18, 293]); }
    const x = 590 - 130 * ease(t, 0, 3) , b = 1.4 * Math.sin(t * 14); c.save(); c.translate(x, b); line(c, '#3b4a2c', 24, 40, 352, 200, 284); line(c, '#55683f', 15, 60, 344, 196, 286); box(c, '#55683f', -10, 322, 116, 46, 8); line(c, '#3b4a2c', 11, 0, 356, -104, 402); c.restore(); oval(c, '#1c1a18', x + 48, 384, 42, 42); oval(c, '#8a8f9c', x + 48, 384, 31, 31); for (let i = 0; i < 6; i++) { const a = i * 1.047 - ease(t, 0, 3) * 4; line(c, '#5a4a30', 6, x + 48, 384, x + 48 + 31 * Math.cos(a), 384 + 31 * Math.sin(a)); }
    soldier(c, x - 112, 432, 1.45, 0, t < 3 ? t * 6 : 0); soldier(c, x + 150, 436, 1.45, 3, t < 3 ? t * 6 : 0); soldier(c, 246, 436, 1.4, 1, 0, { arms: 'up' }); soldier(c, 800, 436, 1.4, 2, 0, { arms: 'up' });
  },
  // Lagerfeuer: Gulaschkanone, Gesang, Mützen in der Luft
  spirit(c, s, t, flag) {
    fill(c, ['#1c2444', '#54486c', '#a86a5a'], -60, 330); for (let i = 0; i < 30; i++) oval(c, 'rgba(255,250,230,.8)', (i * 263) % 1000, (i * 71) % 190, 1.8); fill(c, ['#4a5236', '#2c3222'], 326, 700); for (const x of [150, 850, 330, 670]) { shape(c, '#6e7a4a', [x - 82, 344, x, 236, x + 82, 344]); shape(c, '#2e3420', [x - 20, 344, x, 268, x + 20, 344]); } line(c, '#8a8f9c', 6, 500, 344, 500, 172); flag(s.own, 503, 174, 90, 56);
    glow(c, 'rgba(255,170,70,.75)', 500, 392, 230 + 16 * Math.sin(t * 9)); for (const d of [-1, 1]) line(c, '#5e3c20', 12, 500 - 40 * d, 430, 500 + 40 * d, 414); for (const [w, h, q] of [[34, 92, '#f0702a'], [23, 66, '#ffb02e'], [12, 38, '#fff0a0']] as const) { const k = 6 * Math.sin(t * 11 + w); c.fillStyle = q; c.beginPath(); c.moveTo(500 - w, 418); c.quadraticCurveTo(500 - w, 418 - h * 0.5, 500 + k, 418 - h); c.quadraticCurveTo(500 + w, 418 - h * 0.5, 500 + w, 418); c.fill(); }
    for (const [i, x] of [324, 396, 604, 676, 220, 780, 120, 880].entries()) { const j = 8 * Math.abs(Math.sin(t * 5 + i)); soldier(c, x, 434 - j, 1.4, i, 0, { arms: 'up', bare: i % 2 === 0 }); if (i % 2 === 0) { const u = (t * 0.8 + i * 0.2) % 1, y = 270 - 80 * Math.sin(u * Math.PI); oval(c, '#55683f', x, y, 22, 10); oval(c, '#3b4a2c', x, y + 6, 25, 5); } }
  },
};
export function drawUpshot(c: Ctx, s: UpshotShot, t: number, flag: FlagFn): void { c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.cards) {
    box(c, '#4c5c78', -60, -60, 1120, 720, 0); for (let i = 0; i < 150; i++) oval(c, i % 2 ? '#546482' : '#44546e', ((i * 197) % 1100) - 40, ((i * 113) % 640) - 40, 5 + (i % 3) * 2, 4);
    pinned(c, t, s.cards.length, (i) => { c.translate(-69, -65); c.scale(0.42, 0.42); SCENES[s.cards![i]](c, s, t, flag); if (s.shut?.[i]) { box(c, 'rgba(14,20,34,.62)', -100, -100, 1200, 800, 0); c.strokeStyle = '#d8dce8'; c.lineWidth = 16; c.beginPath(); c.arc(500, 216, 38, Math.PI, 0); c.stroke(); box(c, '#ffd45e', 440, 216, 120, 92, 14); oval(c, '#4c3a20', 500, 252, 12, 12); box(c, '#4c3a20', 495, 256, 10, 28, 4); } }, (w) => { oval(c, '#ffd45e', w / 2, 4, 8, 8); oval(c, '#fff0b0', w / 2 - 2, 2, 2.6, 2.6); });
    if (wide()) { boss(c, 90, 372, 2.4, 0.4 + 0.06 * Math.sin(t * 3)); if (s.other) envoy(c, 912, 372, 2.4, 0.4 + 0.06 * Math.sin(t * 3 + 1)); }
  } else if ((s.say === 3 || s.say === 4) && RIPPLES[s.id]) drawRipple(c, s.id, s.say, s, t, flag);
  else { c.translate(0, -36); SCENES[s.id](c, s, t, flag); }
  c.restore(); }
