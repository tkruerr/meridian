// Die Zaubershow im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Bühne mit rotem Vorhang,
// der Zauberer Fidibus hinter seinem Tisch, wandernde Hüte, das Zaubertuch und Dinge, die verschwinden.

import { MAGIC_STAB, MAGIC_THINGS } from '../sim/magic';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { hero } from './incog';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const MAGIC_FILM = 86; // Platz in FILMS (main.ts)
/** hats/from/swaps/pace: Hüte, Platz des Kaninchens, Tausche; pick und right: Antwort; items/gone: Dinge auf dem Tisch und das fehlende */
export interface MagicShot { what: 'door' | 'shuffle' | 'hats' | 'lift' | 'table' | 'gone' | 'back' | 'end'; hats?: number; from?: number; swaps?: readonly (readonly [number, number])[]; pace?: number; pick?: number; right?: number; items?: readonly number[]; gone?: number; n?: number; round?: number }
export const MAGIC_WAIT = 2.6; // so lange zeigt sich das Kaninchen vor dem ersten Tausch (Sekunden)
const INK = '#17202e', IVORY = '#fbf3e0', GOLD = '#f4c84a', RED = '#c8302a', WOOD = '#9a6238', SKIN = '#e0ac82', PLUM = '#5a2a7a', F = 340, TOP = 296;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a = 0, b = 7): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
export const hatX = (i: number, n: number): number => 500 + (i - (n - 1) / 2) * (n > 3 ? 108 : 132);
export const hatSpot = (i: number, n: number): readonly [number, number, number, number] => [hatX(i, n) - 50, TOP - 84, 100, 104];
const itemX = (i: number, n: number): number => 500 + (i - (n - 1) / 2) * (n > 5 ? 57 : 78);
const THINGS: Record<string, (c: Ctx) => void> = { // Fußpunkt 0,0, etwa 50 breit und 60 hoch
  cup(c) { ring(c, '#e8f0f8', 6, 20, -18, 9); box(c, '#e8f0f8', -18, -36, 36, 36, 7); box(c, RED, -18, -24, 36, 8, 0); },
  candle(c) { box(c, GOLD, -18, -7, 36, 7, 3); box(c, IVORY, -8, -44, 16, 38, 3); oval(c, '#f08a30', 0, -53, 5, 9); oval(c, '#ffe890', 0, -51, 2.6, 5); },
  key(c) { ring(c, GOLD, 7, 0, -48, 10); line(c, GOLD, 7, 0, -38, 0, -4); line(c, GOLD, 6, 0, -6, 13, -6); line(c, GOLD, 6, 0, -17, 10, -17); },
  clock(c) { line(c, INK, 5, -12, -8, -17, 0); line(c, INK, 5, 12, -8, 17, 0); for (const d of [-12, 12]) oval(c, RED, d, -47, 8, 7); oval(c, RED, 0, -26, 22, 22); oval(c, '#fff', 0, -26, 16, 16); line(c, INK, 3, 0, -26, 0, -37); line(c, INK, 3, 0, -26, 8, -22); },
  banana(c) { c.strokeStyle = '#f0c830'; c.lineWidth = 15; c.beginPath(); c.arc(0, -46, 32, 0.45, 2.5); c.stroke(); oval(c, '#7a5a20', 29, -31, 5, 5); oval(c, '#7a5a20', -26, -27, 5, 5); },
  cactus(c) { box(c, '#c8703a', -16, -20, 32, 20, 3); line(c, '#4a9a4a', 15, 0, -22, 0, -54); line(c, '#4a9a4a', 9, 0, -32, -17, -36, -17, -48); line(c, '#4a9a4a', 9, 0, -28, 17, -30, 17, -44); oval(c, '#f07aa0', 0, -63, 6, 5); },
  shoe(c) { box(c, '#2a6ac8', -24, -40, 20, 34, 5); box(c, '#2a6ac8', -24, -23, 50, 18, 8); box(c, '#fff', -26, -7, 54, 7, 3); for (let i = 0; i < 3; i++) line(c, '#fff', 3, -8 + i * 8, -25, -2 + i * 8, -16); },
  brolly(c) { line(c, WOOD, 4, 0, -46, 0, -6); ring(c, WOOD, 4, -5, -6, 5, 0, 3.1); c.fillStyle = '#8a4ac0'; c.beginPath(); c.arc(0, -36, 26, Math.PI, 0); c.fill(); c.fillStyle = '#b07ae0'; c.beginPath(); c.ellipse(0, -36, 9, 26, 0, Math.PI, 0); c.fill(); },
  bell(c) { c.fillStyle = '#e8b030'; c.beginPath(); c.moveTo(-24, -8); c.quadraticCurveTo(-14, -20, -14, -38); c.quadraticCurveTo(0, -62, 14, -38); c.quadraticCurveTo(14, -20, 24, -8); c.fill(); oval(c, '#a87a20', 0, -4, 6, 5); ring(c, '#e8b030', 4, 0, -56, 5); },
  duck(c) { oval(c, GOLD, -2, -16, 24, 16); poly(c, GOLD, -30, -30, -16, -22, -20, -8); oval(c, GOLD, 10, -40, 14, 14); poly(c, '#f08a30', 21, -43, 36, -38, 21, -33); oval(c, INK, 13, -43, 2.4, 2.8); },
};
const thing = (c: Ctx, i: number, x: number, y: number, k = 1): void => { c.save(); c.translate(x, y); c.scale(k, k); THINGS[MAGIC_THINGS[i]](c); c.restore(); };
/** Umgedrehter Zylinder auf dem Tisch; Fuß bei y */
const hat = (c: Ctx, x: number, y: number, k = 1, tilt = 0): void => { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); box(c, '#232a3c', -32, -76, 64, 72, 6); oval(c, '#343e58', 0, -75, 31, 6); box(c, RED, -32, -24, 64, 12, 0); box(c, '#151b2a', -48, -9, 96, 11, 5); box(c, 'rgba(255,255,255,.14)', -24, -70, 8, 44, 4); c.restore(); };
function rabbit(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-1, 1]) { c.save(); c.translate(8 * d, -44); c.rotate(0.16 * d + 0.08 * Math.sin(t * 5 + d)); oval(c, '#fff', 0, -20, 7, 22); oval(c, '#f4b0c0', 0, -18, 3.5, 15); c.restore(); }
  oval(c, '#fff', 0, -14, 20, 17); oval(c, '#fff', 0, -36, 17, 16); for (const d of [-6, 6]) oval(c, INK, d, -39, 2.4, t % 2.7 < 0.13 ? 0.5 : 3); oval(c, '#f08aa0', 0, -33, 3, 2.2); box(c, '#fff', -4, -29, 8, 7, 1); line(c, '#c8c0c8', 1, 0, -29, 0, -23); for (const d of [-1, 1]) { line(c, '#b8b0b8', 1.4, 7 * d, -33, 20 * d, -36); line(c, '#b8b0b8', 1.4, 7 * d, -31, 20 * d, -29); oval(c, '#f4eef0', 11 * d, -4, 7, 5); } c.restore();
}
/** Fidibus: Umhang mit Sternen, gezwirbelter Bart, Zauberstab; mood 'oh' staunt selbst */
function wizard(c: Ctx, x: number, y: number, k: number, t: number, wave: number, oh = false, bare = false): void {
  c.save(); c.translate(x, y); c.scale(k, k); const w = 3 * Math.sin(t * 1.6); poly(c, PLUM, -18, -128, 18, -128, 54 + w, 0, -54 + w, 0); poly(c, '#7a3aa8', -12, -126, 12, -126, 26, 0, -26, 0); for (const [a, b] of [[-32, -34], [34, -48], [-26, -78]] as const) oval(c, GOLD, a + w * 0.6, b, 3.5, 3.5); box(c, '#232a3c', -17, -124, 34, 92, 9); poly(c, '#fff', -9, -124, 9, -124, 0, -88); poly(c, RED, 0, -116, -13, -124, -13, -108); poly(c, RED, 0, -116, 13, -124, 13, -108);
  line(c, '#232a3c', 11, -16, -112, -46, -92 - 6 * wave); oval(c, '#fff', -49, -94 - 6 * wave, 7, 7); const a = -118 - 34 * wave + 6 * Math.sin(t * 6) * wave; line(c, '#232a3c', 11, 16, -112, 46, a + 18); oval(c, '#fff', 49, a + 14, 7, 7); line(c, INK, 5, 49, a + 14, 74, a - 20); line(c, '#fff', 5, 70, a - 15, 74, a - 20); if (wave > 0.4) for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i / 7) % 1; c.globalAlpha = 1 - u; oval(c, [GOLD, '#fff', '#f0a0e0'][i % 3], 74 + Math.cos(i * 2.4) * 44 * u, a - 20 + Math.sin(i * 2.4) * 34 * u + 20 * u, 3.6, 3.6); c.globalAlpha = 1; }
  oval(c, SKIN, 0, -146, 19, 20); for (const d of [-7, 7]) { oval(c, INK, d, -149, oh ? 3.4 : 2.6, t % 3.6 < 0.14 ? 0.5 : oh ? 4 : 2.8); line(c, '#3a2214', 3, d - 5, -158 - (oh ? 4 : 0), d + 5, -159 - (oh ? 4 : 0)); } oval(c, '#d08a6a', 0, -143, 3.6, 4); for (const d of [-1, 1]) { line(c, '#3a2214', 4.5, 0, -137, 12 * d, -134, 21 * d, -139); ring(c, '#3a2214', 3, 21 * d, -143, 4, d > 0 ? -1.6 : 1.6, d > 0 ? 1.6 : 4.7); } if (oh) oval(c, '#7a2a22', 0, -130, 4, 5); else poly(c, '#3a2214', -4, -130, 4, -130, 0, -120);
  if (!bare) { box(c, '#232a3c', -19, -206, 38, 44, 4); box(c, RED, -19, -174, 38, 9, 0); box(c, '#151b2a', -31, -167, 62, 7, 3); } else { c.fillStyle = '#3a2214'; c.beginPath(); c.ellipse(0, -151, 20, 17, 0, Math.PI, 0); c.fill(); } c.restore();
}
function stage(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, F); g.addColorStop(0, '#1c1238'); g.addColorStop(1, '#4a2a6a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, F + 60); for (let i = 0; i < 34; i++) oval(c, `rgba(255,240,190,${(0.35 + 0.35 * Math.sin(t * 2 + i * 1.7)).toFixed(2)})`, (i * 137) % 1000, (i * 71) % 270, 2.4, 2.4); glow(c, 'rgba(255,240,190,.42)', 500, 190, 300);
  for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const x = 500 + d * (268 + i * 42) + 3 * Math.sin(t + i); poly(c, i % 2 ? '#a02420' : '#c8342c', x - 23, -60, x + 23, -60, x + 23 + d * 4, F + 12, x - 23 + d * 4, F + 12); } for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#a02420' : '#c8342c'; c.beginPath(); c.arc(100 + i * 100, -34, 58, 0, Math.PI); c.fill(); ring(c, GOLD, 4, 100 + i * 100, -34, 58, 0, Math.PI); }
  const w = c.createLinearGradient(0, F - 20, 0, 700); w.addColorStop(0, '#b8804a'); w.addColorStop(1, '#4a2a18'); c.fillStyle = w; c.fillRect(-60, F - 20, 1120, 440); for (let i = 0; i < 8; i++) line(c, 'rgba(70,36,16,.5)', 2.5, -60, F + 8 + i * 34, 1060, F + 8 + i * 34);
}
function table(c: Ctx): void { oval(c, 'rgba(0,0,0,.3)', 500, F + 46, 250, 12); for (const x of [300, 690]) box(c, '#6a3a1c', x, TOP, 12, 90, 2); box(c, '#3a2a8a', 270, TOP - 6, 460, 16, 5); poly(c, '#4a38a8', 274, TOP + 8, 726, TOP + 8, 716, TOP + 46, 284, TOP + 46); for (let i = 0; i < 9; i++) oval(c, GOLD, 304 + i * 49, TOP + 28, 4, 4); }
export function drawMagic(c: Ctx, s: MagicShot, t: number, b: number, flat: boolean): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; stage(c, t);
  if (s.what === 'door') { wizard(c, 560, F + 14, 1.2, t, 0.8); hero(c, 390, F + 14, 1.35, -1, t, 8); rabbit(c, 668, F + 18, 1.1, t); c.restore(); return; }
  if (s.what === 'end') {
    const n = s.n ?? 1; wizard(c, 610, F + 14, 1.4, t, n === 3 ? 0 : 0.7, n === 3, n === 3); hero(c, 420, F + 14, 1.5, -1, t, n === 3 ? 46 : 8, 0, n === 1 ? 0 : 1); const y = F + 14 - 1.5 * 118;
    if (n === 3) { box(c, '#232a3c', 390, y - 62, 60, 62, 5); box(c, RED, 390, y - 16, 60, 12, 0); box(c, '#151b2a', 372, y - 6, 96, 10, 4); } else if (n === 2) { oval(c, '#fff', 420, y - 12, 24, 14); oval(c, '#fff', 440, y - 26, 10, 10); poly(c, '#f08a30', 449, y - 28, 460, y - 24, 449, y - 21); oval(c, INK, 443, y - 28, 2, 2); poly(c, '#fff', 400, y - 14, 378, y - 26, 382, y - 6); poly(c, '#e4e8f0', 412, y - 16, 430, y - 14, 404, y - 40 - 6 * Math.sin(t * 8)); }
    else for (const d of [-1, 1]) { c.save(); c.translate(420 + 13 * d, y + 4); c.rotate(0.15 * d + 0.08 * Math.sin(t * 4 + d)); oval(c, '#fff', 0, -34, 11, 38); oval(c, '#f4b0c0', 0, -32, 5.5, 27); c.restore(); }
    rabbit(c, 510, F + 20, 1, t); for (const [x, i] of [[258, 2], [752, 4]] as const) child(c, x, F + 6, 1.05, i, t, 'glad'); if (n > 1) for (let i = 0; i < 24; i++) { const u = (t * 0.3 + i * 0.077) % 1; c.save(); c.translate(230 + ((i * 83) % 540), -20 + 390 * u); c.rotate(t * 3 + i); box(c, [GOLD, '#f07aa0', '#6fd0f0', '#fff'][i % 4], -5, -4, 10, 8, 1); c.restore(); }
    c.restore(); return;
  }
  const n = s.hats ?? 3, busy = s.what === 'shuffle';
  wizard(c, 500, F + 6, 1.15, t, busy || s.what === 'gone' ? 0.2 : 0.9, s.what === 'lift' ? s.pick === s.right : s.what === 'back' && s.pick === s.right); table(c);
  if (busy) { // Erst zeigt sich das Kaninchen, dann wandern die Hüte
    const from = s.from ?? 0, sw = s.swaps ?? [], pace = s.pace ?? 0.7, at = Array.from({ length: n }, (_, i) => i), go = (b - MAGIC_WAIT) / pace, up = ease(b, 0.2, 0.6) - ease(b, 1.6, 2.1), pose = at.map((i) => ({ x: hatX(i, n), y: TOP, z: 0 })), slot = at.slice();
    for (let q = 0; q < sw.length && go > q; q++) { const [l, r] = sw[q], hl = slot.indexOf(l), hr = slot.indexOf(r), u = Math.min(1, (go - q) / 0.86), e = u * u * (3 - 2 * u), dx = hatX(r, n) - hatX(l, n), front = q % 2 ? hr : hl, back = front === hl ? hr : hl, arc = Math.sin(Math.PI * u); pose[hl].x = hatX(l, n) + dx * e; pose[hr].x = hatX(r, n) - dx * e; pose[front].y = TOP + 13 * arc; pose[back].y = TOP - 11 * arc; pose[front].z = arc; pose[back].z = -arc; if (u >= 1) { slot[hl] = r; slot[hr] = l; } }
    if (up > 0.02) rabbit(c, hatX(from, n), TOP + 2, 0.9, t); [...pose.keys()].sort((i, j) => pose[i].z - pose[j].z).forEach((i) => hat(c, pose[i].x, pose[i].y - (i === from ? 104 * up : 0), 1 + 0.06 * pose[i].z, i === from ? 0.2 * up : 0)); if (flat && go > 0 && go < sw.length) { const [l, r] = sw[Math.floor(go)]; for (const i of [l, r]) poly(c, GOLD, hatX(i, n) - 10, TOP + 12, hatX(i, n) + 10, TOP + 12, hatX(i, n), TOP - 2); }
  } else if (s.what === 'hats') for (let i = 0; i < n; i++) hat(c, hatX(i, n), TOP);
  else if (s.what === 'lift') { const u = ease(b, 0.2, 0.7), v = ease(b, 1.1, 1.6), ok = s.pick === s.right; for (let i = 0; i < n; i++) { const lift = i === s.pick ? u : i === s.right ? v : 0, x = hatX(i, n); if (lift > 0.02) { if (i === s.right) { glow(c, 'rgba(255,240,180,.8)', x, TOP - 34, 70); rabbit(c, x, TOP + 2 - (ok ? 10 * Math.abs(Math.sin(t * 5)) : 0), 0.9, t); } else thing(c, [5, 4, 6, 9][(i + (s.round ?? 0)) % 4], x, TOP, 0.85); } hat(c, x, TOP - 108 * lift, 1, 0.2 * lift); } }
  else { const items = s.items ?? [], m = items.length, cloth = s.what === 'table' ? 0 : 1 - ease(b, 0.4, 1.2); (s.what === 'table' ? items : items.filter((i) => i !== s.gone)).forEach((i, q, l) => { const u = s.what === 'table' ? ease(b, 0.12 * q, 0.12 * q + 0.35) : 1; thing(c, i, itemX(q, l.length), TOP - 2 - 60 * (1 - u), m > 5 ? 0.98 : 1.2); });
    if (s.what === 'back') { const u = ease(b, 0.3, 1), ok = s.pick === s.right; glow(c, 'rgba(255,240,180,.85)', 640, 160, 80 * u); if (s.gone !== undefined) thing(c, s.gone, 640, 214 - 24 * u - (ok ? 5 * Math.sin(t * 5) : 0), 1.5 * Math.max(0.01, u)); }
    else if (cloth > 0.01) { c.globalAlpha = Math.min(1, cloth * 1.6); const h = 92 + 150 * (1 - cloth); poly(c, RED, 288, TOP - h, 712, TOP - h, 726, TOP + 12 - 170 * (1 - cloth), 274, TOP + 12 - 170 * (1 - cloth)); for (let i = 0; i < 8; i++) line(c, 'rgba(110,10,14,.5)', 5, 314 + i * 53, TOP - h + 6, 308 + i * 55, TOP + 6 - 170 * (1 - cloth)); for (let i = 0; i < 6; i++) oval(c, GOLD, 334 + i * 66, TOP - h + 40 + (i % 2) * 18, 6, 6); c.globalAlpha = 1; } }
  c.restore();
}
export function magicCard(c: WinCtx): string {
  const { s, esc } = c, x = s.magic!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('magic', 'play:magic')}<b>${esc(say('mgc_t'))}</b><p>${esc(say('mgc_in'))}</p><div class="aims"><button data-a="film" data-v="${MAGIC_FILM}">${c.icon('Play')}<span>${esc(say(x.round ? 'mgc_on' : 'mgc_go'))}<small>${esc(say('mgc_go_s', { a: MAGIC_STAB[3] }))}</small></span></button></div>${x.round ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'magic', pick: -1 }))}">${esc(say('mgc_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
