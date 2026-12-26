// Nachbarschaftspokal: Tisch mit Pokal, zwei Fahnen und dem Spielstand (1000 breit, das Handy zeigt etwa 290 bis 710).

import { CUP_WINS, cupGuests, cupScore, cupWhy } from '../sim/cup';
import type { Land } from './filmset';
import { flagHtml } from './flags';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, line, oval } from './slips';
import type { GameState } from '../sim/types';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export interface CupShot { own: Land; foe: Land; w: number; l: number; how: 'won' | 'lost' | 'draw'; end?: 'won' | 'lost' }
function trophy(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); box(c, '#5a3a24', -22, -12, 44, 12, 3); box(c, '#e0a820', -6, -34, 12, 24, 2); for (const d of [-1, 1]) { c.strokeStyle = '#e0a820'; c.lineWidth = 6; c.beginPath(); c.arc(28 * d, -68, 13, 0, 7); c.stroke(); }
  c.fillStyle = '#f5c23a'; c.beginPath(); c.moveTo(-30, -92); c.lineTo(30, -92); c.quadraticCurveTo(28, -40, 0, -32); c.quadraticCurveTo(-28, -40, -30, -92); c.fill(); c.fillStyle = '#ffe28a'; c.beginPath(); c.moveTo(-20, -88); c.lineTo(-9, -88); c.quadraticCurveTo(-10, -56, -4, -44); c.quadraticCurveTo(-18, -54, -20, -88); c.fill(); oval(c, '#ffe9a8', 0, -92, 30, 5); const q = (t * 0.6) % 1; c.globalAlpha = 1 - q; for (let i = 0; i < 4; i++) { const a = i * 1.57; line(c, '#fff', 3, 15 + 4 * Math.cos(a), -80 + 4 * Math.sin(a), 15 + (6 + 10 * q) * Math.cos(a), -80 + (6 + 10 * q) * Math.sin(a)); } c.restore();
}
export function drawCup(c: Ctx, s: CupShot, t: number, flag: (l: Land, x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, '#7cc6f0'); g.addColorStop(1, '#eaf7fb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); c.fillStyle = '#8cc07c'; c.fillRect(-60, 300, 1120, 480); oval(c, '#9fd08c', 500, 400, 430, 80);
  for (let i = 0; i < 15; i++) { const x = -20 + i * 74, y = 62 + 14 * Math.sin((i * Math.PI) / 2.5); if (i) line(c, '#fff', 2, x - 74, 62 + 14 * Math.sin(((i - 1) * Math.PI) / 2.5), x, y); c.fillStyle = ['#e0483a', '#f0c04a', '#2f9a8a', '#5a8ad8'][i % 4]; c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.lineTo(x, y + 24); c.fill(); }
  const up = s.end ? 22 + 6 * Math.sin(t * 4) : 0; box(c, '#fff', 418, 300, 164, 22, 4); box(c, '#dfe6ec', 426, 322, 148, 66, 0); for (let i = 0; i < 5; i++) box(c, '#c8d2da', 440 + i * 28, 322, 5, 66, 0); trophy(c, 500, 300 - up, s.end ? 1.15 : 1.55, t); const top = s.end ? 166 : 116, tall = s.end ? 128 : 156; // Platz für die Überschrift
  for (const [d, l, n, win] of [[-1, s.own, s.w, s.end === 'won'], [1, s.foe, s.l, s.end === 'lost']] as const) {
    const x = 500 + 142 * d; box(c, 'rgba(255,255,255,.94)', x - 50, top, 100, tall, 14); if (win) { c.strokeStyle = '#f5b820'; c.lineWidth = 6; c.strokeRect(x - 50, top, 100, tall); } flag(l, x - 34, top + 12, 68, 44); c.fillStyle = '#23303c'; c.font = s.end ? '800 60px sans-serif' : '800 74px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, top + tall - (s.end ? 36 : 44));
    const mood = s.end ? (win ? 'glad' : 'calm') : s.how === 'draw' || (s.how === 'won') === d < 0 ? 'glad' : 'calm'; child(c, x - 24, 388, 1.15, d < 0 ? 1 : 3, t, mood); child(c, x + 30, 398, 1.1, d < 0 ? 2 : 4, t + 1, mood);
  }
  if (s.end) for (let i = 0; i < 40; i++) { const q = (t * 0.24 + i * 0.137) % 1; box(c, ['#f0c04a', '#e0483a', '#2f9a8a', '#f6ecd0', '#8ac8ff'][i % 5], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 460 * q, 8, 12, 2); }
  c.restore();
}
/** Im Abenteuerbuch: Stand gegen die Nachbarn, und ein Knopf zum Herausfordern */
export function cupHtml(c: WinCtx): string {
  const { s, esc } = c, S = s as GameState, list = cupGuests(S), why = cupWhy(S); if (!list.length) return '';
  const pips = (n: number): string => Array.from({ length: CUP_WINS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  return `<h3>${esc(say('cup_t'))}${s.cupsWon ? ` · ${esc(say('cup_have', { n: s.cupsWon }))}` : ''}</h3><p class="hint">${esc(say(why ? 'cup_y_' + why : 'cup_about', { n: CUP_WINS, date: c.fdate(s.cupNext ?? s.day) }))}</p><div class="cups">${list.map((f) => { const { w, l } = cupScore(S, f), n = c.name(f); return `<button data-cmd="${esc(JSON.stringify({ t: 'cup', foe: f }))}" ${why ? 'disabled' : ''} aria-label="${esc(say('cup_dare', { c: n, w, l }))}">${flagHtml(s.countries[f], 'huge')}<b>${esc(n)}</b><span class="own">${pips(w)}</span><em>${w} : ${l}</em><span>${pips(l)}</span></button>`; }).join('')}</div>`;
}
