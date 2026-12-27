// Die Zeitkapsel im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): der Palastgarten mit Mila,
// der Kiste und dem Bäumchen, das mit den Jahren wächst, dazu die Tafel „Damals und heute“.

import type { Land } from './filmset';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { hero } from './incog';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CAPSULE_FILM = 85; // Platz in FILMS (main.ts)
/** years: vergangene Jahre, 0 beim Vergraben; rows: je Zeile Name, damals, heute, besser */
export interface CapsuleShot { what: 'dig' | 'sunk' | 'tree' | 'thing' | 'board' | 'end'; thing?: number; years: number; kept?: boolean; rows?: readonly (readonly [string, string, string, boolean])[]; own?: Land }
type FlagFn = (l: Land, x: number, y: number, w: number, h: number) => void;
const INK = '#17202e', IVORY = '#fbf3e0', GOLD = '#f4c84a', RED = '#d8402f', STEEL = '#8a96a8', WOOD = '#9a6238', F = 340;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const word = (c: Ctx, s: string, x: number, y: number, z: number, f = INK, al: CanvasTextAlign = 'center', max?: number): void => { c.fillStyle = f; c.font = `800 ${z}px sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y, max); };
/** Mila wächst jedes Jahr ein Stück */
const mila = (c: Ctx, x: number, t: number, years: number, m: 'calm' | 'glad' | 'oh' | 'ask'): void => { const k = 1.05 + Math.min(4, years) * 0.11; child(c, x, F + 14 - 26 * k, k, 2, t, m); };
function tree(c: Ctx, x: number, t: number, years: number): void {
  const k = years ? 0.5 + Math.min(4, years) * 0.17 : 0.22, w = 3 * Math.sin(t * 1.2); c.save(); c.translate(x, F + 8); c.scale(k, k); line(c, '#7a5230', 26, 0, 0, 0, -130); line(c, '#7a5230', 14, 0, -90, -46, -146); line(c, '#7a5230', 14, 0, -100, 44, -160);
  for (const [a, b, r, f] of [[-54, -176, 52, '#4a9a4a'], [52, -184, 56, '#58aa50'], [0, -226, 64, '#66b85a'], [-4, -168, 54, '#4a9a4a']] as const) oval(c, f, a + w, b, r, r * 0.9); if (years > 1) for (const [a, b] of [[-72, -160], [-30, -196], [-52, -212], [6, -160], [38, -206], [74, -170], [20, -246], [-22, -254]] as const) oval(c, RED, a + w, b, 9, 9); c.restore();
}
function garden(c: Ctx, s: CapsuleShot, t: number, flag: FlagFn): void {
  const late = s.years > 0, g = c.createLinearGradient(0, -60, 0, F); g.addColorStop(0, late ? '#f0a860' : '#6ab8e4'); g.addColorStop(1, '#fbe8c0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, F + 60);
  for (const [x, y, k] of [[330, 40, 1], [620, 20, 0.8], [760, 70, 1.1]] as const) for (const [a, b, r] of [[-26, 4, 18], [0, -4, 25], [27, 5, 17]] as const) oval(c, 'rgba(255,255,255,.75)', x + a * k + 14 * Math.sin(t * 0.15 + x), y + b * k, r * k, r * 0.7 * k);
  box(c, '#f4ead2', 250, 130, 500, 200, 3); poly(c, '#b8604a', 236, 132, 300, 84, 700, 84, 764, 132); for (let i = 0; i < 9; i++) { if (i === 4) continue; box(c, late ? '#ffe49a' : '#8ac0dc', 270 + i * 52, 156, 26, 46, 12); box(c, late ? '#ffe49a' : '#8ac0dc', 270 + i * 52, 230, 26, 46, 3); } box(c, '#8a5a34', 474, 220, 52, 106, 24); if (s.own) { line(c, '#8a5a34', 5, 464, 160, 536, 160); flag(s.own, 468, 162, 64, 42); }
  for (let i = 0; i < 9; i++) oval(c, i % 2 ? '#5a9a4a' : '#6aaa54', 190 + i * 80, F - 14, 48, 26); const w = c.createLinearGradient(0, F - 16, 0, 700); w.addColorStop(0, '#8cc068'); w.addColorStop(1, '#3f6a3c'); c.fillStyle = w; c.fillRect(-60, F - 12, 1120, 440);
  for (let i = 0; i < 14; i++) { const x = (i * 137) % 1000, y = F + 40 + ((i * 53) % 90); line(c, '#4a9a3a', 2.5, x, y, x, y - 12); oval(c, ['#fff', '#f07aa0', GOLD][i % 3], x, y - 14, 5, 5); }
}
/** Kupferne Kiste mit Uhr auf dem Deckel; open 0 bis 1 */
function chest(c: Ctx, x: number, y: number, k: number, open: number, old: boolean): void {
  c.save(); c.translate(x, y); c.scale(k, k); const a = old ? '#7a9a80' : '#d08a44', b = old ? '#5a7a64' : '#a8662a'; box(c, a, -46, -44, 92, 46, 6); box(c, b, -46, -26, 92, 7, 0); box(c, GOLD, -8, -36, 16, 18, 3);
  c.save(); c.translate(-46, -46); c.rotate(-1.2 * open); box(c, b, 0, -20, 92, 21, 8); oval(c, IVORY, 46, -10, 9, 9); line(c, INK, 2, 46, -10, 46, -16); line(c, INK, 2, 46, -10, 50, -8); c.restore(); c.restore();
}
/** Butterbrot, Stofftier, Telefon: frisch oder nach Jahren */
function thing(c: Ctx, i: number, x: number, y: number, k: number, old: boolean, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k);
  if (i === 0) { box(c, '#e0b070', -30, -20, 60, 11, 5); box(c, old ? '#8aa86a' : '#f8e080', -32, -27, 64, 8, 3); box(c, '#e0b070', -30, -40, 60, 14, 7); if (old) { for (let q = 0; q < 14; q++) line(c, '#7ab07a', 3.5, -28 + q * 4.3, -34, -30 + q * 4.6 + 2 * Math.sin(t * 2 + q), -52 - (q % 3) * 6); for (const d of [-9, 9]) { oval(c, '#fff', d, -34, 6, 7); oval(c, INK, d, -33, 2.8, 3.4); } for (const [d, l] of [[-14, 8], [-7, 16], [0, 22], [7, 16], [14, 8]] as const) line(c, '#f4f0e8', 8, d, -15, d * 0.8, -10 + l); line(c, INK, 2.5, -7, -17, 0, -14, 7, -17); } }
  else if (i === 1) { const f = old ? '#b08a62' : '#d89a5a'; for (const d of [-1, 1]) { oval(c, f, 15 * d, -66, 9, 9); oval(c, f, 22 * d, -28, 8, 13); oval(c, f, 12 * d, -6, 11, 9); } oval(c, f, 0, -26, 20, 23); oval(c, f, 0, -54, 20, 18); oval(c, '#f0d8b0', 0, -49, 9, 7); oval(c, INK, 0, -53, 3.4, 2.6); for (const d of [-7, 7]) oval(c, INK, d, -60, 2.4, 2.8); if (old) { box(c, '#6a8ab0', -13, -32, 12, 12, 1); line(c, INK, 1.5, -13, -32, -1, -20); } poly(c, RED, -11, -40, 11, -32, 11, -40, -11, -32); }
  else { box(c, INK, -17, -66, 34, 66, 6); box(c, old ? '#3a4a3a' : '#8ae0f0', -13, -59, 26, 38, 2); for (let q = 0; q < 6; q++) box(c, '#c8ccd6', -12 + (q % 3) * 9, -17 + Math.floor(q / 3) * 8, 6, 5, 1); line(c, INK, 5, 11, -66, 11, -82); if (old && t % 2 < 1.2) for (const d of [-1, 1]) { c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.arc(0, -38, 32 + 5 * Math.sin(t * 20), d > 0 ? -0.6 : 2.5, d > 0 ? 0.6 : 3.7); c.stroke(); } }
  c.restore();
}
export function drawCapsule(c: Ctx, s: CapsuleShot, t: number, b: number, flag: FlagFn): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; garden(c, s, t, flag); const old = s.years > 0;
  if (s.what === 'board') { c.fillStyle = 'rgba(30,20,12,.45)'; c.fillRect(-60, -60, 1120, 820); box(c, '#7a4a28', 296, 76, 408, 236, 8); box(c, IVORY, 306, 86, 388, 216, 4); word(c, say('cap_then'), 508, 108, 18, '#8a6a4a'); word(c, say('cap_now'), 632, 108, 18, '#8a6a4a'); line(c, '#d8c8a4', 2, 320, 124, 680, 124); (s.rows ?? []).forEach(([a, x, y, up], i) => { const u = ease(b, 0.3 + i * 0.5, 0.8 + i * 0.5), q = 150 + i * 40; c.globalAlpha = u; word(c, a, 320, q, 18, INK, 'left', 126); word(c, x, 508, q, 18, '#6a6258', 'center', 112); word(c, y, 632, q, 20, up ? '#2f8a4a' : INK, 'center', 100); c.globalAlpha = 1; }); c.restore(); return; }
  if (s.what === 'dig' || s.what === 'sunk') {
    const down = s.what === 'sunk' ? ease(b, 0.3, 1.8) : 0; oval(c, '#5a3a24', 540, F + 16, 72, 17); oval(c, '#3a2414', 540, F + 18, 60, 12); c.save(); c.beginPath(); c.rect(-60, -60, 1120, F + 82); c.clip(); chest(c, 540, F - 6 + 84 * down, 1.05, s.what === 'dig' ? 1 : 0, false); if (s.what === 'dig') { if (s.thing !== undefined) thing(c, s.thing, 540, F - 38 - 26 * Math.abs(Math.sin(t * 2)), 0.9, false, t); else word(c, '?', 540, F - 78 + 6 * Math.sin(t * 3), 46, GOLD); } c.restore();
    for (let i = 0; i < 5; i++) oval(c, '#7a5030', 612 + i * 15, F + 10 - (i % 2) * 9, 17, 12); if (down > 0.95) { oval(c, '#7a5030', 540, F + 14, 70, 18); tree(c, 540, t, 0); } hero(c, 400, F + 12, 1.35, -1, t, 6); mila(c, 680, t, 0, s.what === 'sunk' ? 'glad' : 'ask'); line(c, WOOD, 6, 722, F + 14, 742, F - 66); poly(c, STEEL, 710, F + 8, 736, F + 14, 728, F + 40, 712, F + 38);
  } else {
    tree(c, s.what === 'tree' ? 540 : 660, t, s.years); if (s.what === 'tree') { oval(c, '#5a3a24', 470, F + 22, 40, 10); hero(c, 390, F + 12, 1.35, -1, t, 6); mila(c, 680, t, s.years, 'glad'); }
    else if (s.what === 'thing') { glow(c, 'rgba(255,240,180,.8)', 500, F - 60, 150); chest(c, 500, F + 18, 1.3, 1, old); thing(c, s.thing ?? 0, 500, F - 34 - 34 * ease(b, 0.4, 1.4), 1.35, old, t); hero(c, 356, F + 12, 1.35, -1, t, 20, 0, 0); mila(c, 616, t, s.years, s.thing === 1 ? 'glad' : 'oh'); }
    else { hero(c, 430, F + 12, 1.4, -1, t, s.kept ? 38 + 5 * Math.sin(t * 6) : 10); mila(c, 540, t, s.years, s.kept ? 'glad' : 'calm'); if (s.kept) for (let i = 0; i < 22; i++) { const u = (t * 0.28 + i * 0.077) % 1; c.save(); c.translate(250 + ((i * 83) % 500), -20 + 380 * u); c.rotate(t * 3 + i); box(c, [GOLD, '#f07aa0', '#6fd0f0', '#fff'][i % 4], -5, -4, 10, 8, 1); c.restore(); } }
  }
  c.restore();
}
export function capsuleCard(c: WinCtx): string {
  const { s, esc } = c, x = s.capsule!, no = x.then ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'capsule', v: -1 }))}">${esc(say('cap_no'))}</button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('capsule')}<b>${esc(say('cap_t'))}</b><p>${esc(say(x.then ? 'cap_due' : 'cap_in'))}</p><div class="aims"><button data-a="film" data-v="${CAPSULE_FILM}">${c.icon('Play')}<span>${esc(say(x.then ? 'cap_open' : 'cap_go'))}</span></button></div>${no}</div>`;
}
