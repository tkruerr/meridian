// Tauziehen im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Abend auf der Festwiese,
// links die eigene Mannschaft, rechts die Gäste, dazwischen eine Pfütze. Über der Trommel zieht sich ein Ring zusammen: Am goldenen Kreis ist der Schlag.

import { TUG_STAB, TUG_WIN, tugBeat } from '../sim/tug';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const TUG_FILM = 92; // Platz in FILMS (main.ts)
/** aim: der Ring läuft und schreibt den Abstand vom Schlag in clock; pull: Seil von from nach to, hit Güte; n: Ergebnis am Ende */
export interface TugShot { what: 'scene' | 'aim' | 'pull' | 'end'; own: Land; foe: Land; step?: number; at?: number; from?: number; hit?: number; breath?: boolean; clock?: { v: number }; n?: number }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void }
const FLOOR = 352, HIT = 0.75, SKIN = ['#e0b088', '#8a5a3a', '#c89068', '#d8a078'], HAIR = ['#2a2020', '#1c1a1a', '#a8703a', '#6a4028'];
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
const COAT = ['#3f6f9e', '#b8503e']; // wir blau, die Gäste rot
function meadow(c: Ctx, s: TugShot, k: Tools): void {
  c.fillStyle = '#8ec5e8'; c.fillRect(-60, -60, 1120, 400); poly(c, '#3c4a52', -60, 300, 90, 246, 240, 282, 420, 236, 600, 280, 780, 240, 930, 276, 1060, 250, 1060, 330, -60, 330); c.fillStyle = '#4a7a4c'; c.fillRect(-60, 306, 1120, 460);
  for (const [x, w, col] of [[150, 120, '#c8503e'], [850, 120, '#d8a038'], [300, 86, '#3f7a94'], [704, 86, '#8a5a94']] as const) { box(c, '#e8dcc4', x - w / 2, 250, w, 60, 2); poly(c, col, x - w * 0.6, 254, x, 206, x + w * 0.6, 254); for (let i = 0; i < 5; i++) poly(c, i % 2 ? '#f0e6d0' : col, x - w * 0.6 + i * w * 0.24, 252, x - w * 0.6 + (i + 1) * w * 0.24, 252, x - w * 0.6 + (i + 0.5) * w * 0.24, 266); box(c, '#3a2a30', x - 12, 274, 24, 36, 2); }
  c.strokeStyle = '#4a3a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 190); c.quadraticCurveTo(500, 268, 940, 190); c.stroke(); for (let i = 0; i < 17; i++) { const u = (i + 0.5) / 17, x = 60 + 880 * u, y = 190 + 156 * u * (1 - u) + 5; glow(c, 'rgba(255,205,120,.75)', x, y, 13); oval(c, ['#ffd890', '#ff9a78', '#b8d8a0'][i % 3], x, y, 4.6, 5.6); }
  for (const [l, x] of [[s.own, 232], [s.foe, 768]] as const) { line(c, '#6a4a3a', 5, x, 336, x, 168); k.flag(l, x < 500 ? x + 3 : x - 69, 172, 66, 44); }
}
const puddle = (c: Ctx, t: number): void => { oval(c, '#4a382e', 500, FLOOR + 8, 62, 12); oval(c, '#6a5242', 498, FLOOR + 7, 52, 8.5); oval(c, 'rgba(255,220,170,.35)', 484 + 3 * Math.sin(t), FLOOR + 5, 18, 2.6); };
/** Beide Mannschaften am Seil; shift verschiebt alles, pull lehnt sie zurück, lose lässt eine Seite rutschen */
function teams(c: Ctx, t: number, shift: number, own: number, foe: number, puff: boolean): void {
  const rope = FLOOR - 57; c.strokeStyle = '#c8a468'; c.lineWidth = 6; c.beginPath(); c.moveTo(500 + shift - 262, rope + 9); c.lineTo(500 + shift - 80, rope); c.lineTo(500 + shift + 80, rope); c.lineTo(500 + shift + 262, rope + 9); c.stroke(); for (let i = 0; i < 26; i++) line(c, 'rgba(90,60,30,.5)', 2, 500 + shift - 250 + i * 20, rope + 2, 500 + shift - 245 + i * 20, rope - 2);
  box(c, '#d8403a', 500 + shift - 5, rope - 5, 10, 26, 2); poly(c, '#d8403a', 500 + shift - 5, rope + 20, 500 + shift + 5, rope + 20, 500 + shift, rope + 30);
  for (const d of [-1, 1]) for (let i = 3; i >= 0; i--) { const lean = d < 0 ? own : foe, x = 500 + shift + d * (84 + i * 48); c.save(); c.translate(x, FLOOR + (i % 2) * 5); c.rotate(d * (0.1 + 0.26 * lean + 0.02 * Math.sin(t * 5 + i * 2))); figure(c, 0, 0, 1, { coat: COAT[d < 0 ? 0 : 1], skin: SKIN[(i + (d > 0 ? 1 : 0)) % 4], hair: HAIR[(i * 3 + (d > 0 ? 2 : 0)) % 4], up: 0.34, mood: d > 0 && puff ? 'oh' : 'glad', i: i + (d > 0 ? 1 : 0) }); c.restore();
    if (d > 0 && puff && i % 2 === 0) for (let j = 0; j < 2; j++) { const u = (t * 0.9 + i * 0.3 + j * 0.5) % 1; oval(c, `rgba(240,240,250,${0.55 * (1 - u)})`, x - 16 - 18 * u, FLOOR - 74 - 16 * u, 5 + 7 * u, 4 + 5 * u); } }
}
function drum(c: Ctx, phase: number, bang: number): void {
  const y = 128, near = Math.abs(phase - HIT) < 0.06; glow(c, near ? 'rgba(255,225,140,.95)' : 'rgba(255,190,110,.4)', 500, y, near ? 92 : 66); oval(c, 'rgba(16,20,40,.72)', 500, y, 74); box(c, '#a8443a', 474, y - 12, 52, 34, 5); for (let i = 0; i < 4; i++) line(c, '#e8dcc0', 2, 478 + i * 13, y - 8, 484 + i * 13, y + 20); oval(c, '#f0e6d0', 500, y - 12 + 2 * bang, 27, 9); ring(c, '#c8a468', 2.4, 500, y, 34);
  ring(c, '#ffd27a', 5, 500, y, 38); if (phase >= 0) { const r = phase < HIT ? 38 + (HIT - phase) * 118 : Math.max(6, 38 - (phase - HIT) * 118); ring(c, near ? '#fff4d0' : 'rgba(255,255,255,.85)', near ? 6 : 4, 500, y, r); }
}
export function drawTug(c: Ctx, s: TugShot, t: number, b: number, k: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; meadow(c, s, k);
  if (s.what === 'aim') {
    const T = tugBeat(s.step ?? 0), phase = (b / T) % 1; if (s.clock) s.clock.v = Math.max(-100, Math.min(100, Math.round((phase - HIT) * T * 250))); puddle(c, t); teams(c, t, -8 * (s.at ?? 0), 0.15, s.breath ? 0 : 0.2, !!s.breath); drum(c, phase, 0);
  } else if (s.what === 'pull') {
    const q = ease(b, 0.05, 0.55), at = (s.from ?? 0) + ((s.at ?? 0) - (s.from ?? 0)) * q, h = s.hit ?? 0, heave = Math.sin(Math.min(1, b / 0.9) * Math.PI); puddle(c, t); teams(c, t, -8 * at, h ? 0.3 + 0.35 * h * heave : 0, h ? 0.2 : 0.2 + 0.9 * heave, !!s.breath); drum(c, -1, heave);
    c.globalAlpha = 1 - ease(b, 0.9, 1.4); c.fillStyle = h > 1 ? '#ffd27a' : '#f0e6d8'; c.font = `800 ${30 + 4 * h}px sans-serif`; c.textAlign = 'center'; c.strokeStyle = '#241a30'; c.lineWidth = 9; c.strokeText(say('tgw_f' + h), 500, 240 - 14 * q); c.fillText(say('tgw_f' + h), 500, 240 - 14 * q); c.globalAlpha = 1;
  } else if (s.what === 'scene') { for (let i = 0; i < 5; i++) child(c, 380 + i * 60, 330 - 23, 0.78, i, t, 'glad'); puddle(c, t); teams(c, t, 0, 0, 0, false); }
  else {
    const n = s.n ?? 1, wet = n > 2 ? 1 : -1; puddle(c, t); for (let i = 0; i < 5; i++) child(c, 380 + i * 60, 326 - 23, 0.74, i, t, 'glad');
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const mud = n !== 2 && d === wet && i < 2, x = mud ? 500 + (i ? 34 : -20) : 500 + d * (76 + i * 46) + (n !== 2 && d !== wet ? 0 : d * 30); c.save(); c.translate(x, FLOOR + (mud ? 14 : (i % 2) * 5)); if (mud) c.rotate((i ? 1 : -1) * 0.35); figure(c, 0, 0, 1, { coat: COAT[d < 0 ? 0 : 1], skin: SKIN[(i + (d > 0 ? 1 : 0)) % 4], hair: HAIR[(i * 3 + (d > 0 ? 2 : 0)) % 4], up: mud ? 0.7 : 0.55 + 0.4 * Math.sin(t * 5 + i + d), i: i + (d > 0 ? 1 : 0) }); if (mud) { oval(c, '#5a4436', -4, -46, 7, 5); oval(c, '#5a4436', 5, -30, 6, 7); oval(c, '#5a4436', 5, -76, 3, 2.4); } c.restore(); }
    if (n !== 2) for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; oval(c, '#6a5242', 460 + i * 17 + (i - 2.5) * 16 * u, FLOOR + 6 - 60 * u * (1 - u) * 2, 3.4, 3.4); }
  }
  c.restore();
}
/** Wie weit ist es noch? Für die Anzeige im Film, 0 bis 100 */
export const tugMeter = (at: number): number => 50 + (at / TUG_WIN) * 50;
export function tugCard(c: WinCtx): string {
  const { s, esc } = c, x = s.tug!, going = x.hits.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('tug', 'play:tug', x.foe)}<b>${esc(say('tgw_t'))}</b><p>${esc(say('tgw_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${TUG_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'tgw_on' : 'tgw_go'))}<small>${esc(say('tgw_go_s', { a: TUG_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'tug', off: null }))}">${esc(say('tgw_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
