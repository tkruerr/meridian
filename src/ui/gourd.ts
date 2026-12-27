// Kürbisfest: Erntemarkt mit großer Balkenwaage und sechs Kürbissen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { GOURD_N, GOURD_STAB, GOURD_TRIES, gourdBig, gourdHeavy } from '../sim/gourd';
import { topicHtml } from './art';
import { t } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const GOURD_FILM = 60; // Platz in FILMS (main.ts)
/** weighed: Liste der Wägungen; now: diese liegt auf der Waage; pick: schon gewählter Kürbis; gold, silver: vergebene Schleifen; show: Auflösung mit Rängen */
export interface GourdShot { what: 'fair' | 'scale' | 'end'; seed?: number; weighed?: readonly (readonly [number, number])[]; now?: boolean; pick?: number; gold?: number; silver?: number; show?: boolean; ask?: boolean; n?: number }
const CW = 95, X0 = 500 - 3 * CW, X1 = 500 - 3 * 68, FLOOR = 402, SKIN = [['#ee8a2a', '#c9661a'], ['#e8a63a', '#c0801f'], ['#d9622a', '#a84417'], ['#8fae5a', '#64853a'], ['#e9d9a8', '#c4ae74'], ['#c8553a', '#963621']] as const;
export const gourdSpot = (i: number): [number, number, number, number] => [X0 + i * CW + 3, FLOOR - 112, CW - 6, 124];
/** Kürbis mit Nummer; Ursprung unten in der Mitte, r halbe Breite */
function pumpkin(c: Ctx, x: number, y: number, r: number, i: number): void {
  const [f, d] = SKIN[i % SKIN.length], h = r * 0.78; c.save(); c.translate(x, y); oval(c, 'rgba(60,30,10,.28)', 3, 0, r * 1.02, r * 0.2); c.translate(0, -h);
  line(c, '#5c7a3a', r * 0.2, 0, -h * 0.8, r * 0.08, -h * 1.25, r * 0.3, -h * 1.4); for (const v of [-0.62, 0.62]) oval(c, d, v * r, 0, r * 0.42, h * 0.92); for (const v of [-0.34, 0.34]) oval(c, f, v * r, 0, r * 0.44, h * 0.98); oval(c, d, 0, 0, r * 0.36, h); oval(c, f, 0, 0, r * 0.3, h * 0.98); oval(c, 'rgba(255,255,255,.28)', -r * 0.44, -h * 0.42, r * 0.13, h * 0.24, 0.3);
  oval(c, '#fff8e6', 0, h * 0.06, 14, 14); label(c, String(i + 1), 0, h * 0.06 + 1, 19, '#4a2f14'); c.restore();
}
function label(c: Ctx, s: string, x: number, y: number, z: number, f: string): void { c.fillStyle = f; c.font = `800 ${z}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function rosette(c: Ctx, x: number, y: number, r: number, gold: boolean): void { const f = gold ? '#f2b91e' : '#b9c4d2', d = gold ? '#b57e0a' : '#7f8c9e'; for (const v of [-1, 1]) line(c, d, r * 0.55, x + v * r * 0.3, y + r * 0.5, x + v * r * 0.75, y + r * 2); for (let i = 0; i < 12; i++) oval(c, i % 2 ? f : d, x + r * 0.85 * Math.cos(i * 0.5236), y + r * 0.85 * Math.sin(i * 0.5236), r * 0.36); oval(c, f, x, y, r * 0.85); label(c, gold ? '1' : '2', x, y + 1, r * 1.15, '#4a2f14'); }
function market(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, '#f0b36a'); g.addColorStop(1, '#fbe6c0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 440); glow(c, 'rgba(255,240,190,.9)', 742, 96, 150); c.fillStyle = '#c98a4a'; c.beginPath(); c.moveTo(-60, 330); for (let i = 0; i <= 10; i++) c.lineTo(-60 + i * 112, 262 + 22 * Math.sin(i * 1.7)); c.lineTo(1060, 340); c.fill();
  for (let i = 0; i < 9; i++) { const x = 24 + i * 121, y = 292 + (i % 2) * 8; line(c, '#6b4526', 8, x, y + 40, x, y - 10); oval(c, ['#d8622a', '#e8a02e', '#b8432a'][i % 3], x, y - 40, 40, 44); oval(c, 'rgba(255,220,140,.25)', x - 12, y - 54, 18, 20); }
  for (const [x, a, b] of [[86, '#c0392b', '#fff4e0'], [914, '#3f7f5a', '#fff4e0']] as const) { for (const d of [-92, 92]) line(c, '#7a5534', 8, x + d, 210, x + d, 400); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(x - 105 + i * 35, 212); c.lineTo(x - 80 + i * 27, 150); c.lineTo(x - 53 + i * 27, 150); c.lineTo(x - 70 + i * 35, 212); c.fill(); c.beginPath(); c.arc(x - 87.5 + i * 35, 212, 17.5, 0, Math.PI); c.fill(); } box(c, '#a8763e', x - 104, 330, 208, 70, 4); for (let i = 0; i < 7; i++) oval(c, i % 2 ? '#c0392b' : '#7fae4a', x - 84 + i * 28, 324, 13, 12); }
  c.fillStyle = '#c9a063'; c.fillRect(-60, 378, 1120, 400); for (let i = 0; i < 40; i++) { const x = (i * 197) % 1040, y = 392 + ((i * 71) % 300); line(c, 'rgba(240,210,130,.75)', 2.6, x, y, x + 16, y - 5 + (i % 3) * 4); } for (let i = 0; i < 12; i++) { const q = (t * 0.06 + i * 0.083) % 1; oval(c, ['#d8622a', '#e8a02e', '#b8432a'][i % 3], ((i * 151) % 1000) + 34 * Math.sin(t * 0.9 + i), -30 + 480 * q, 7, 4, t + i); }
}
/** Balkenwaage: lean −1 links schwer, 1 rechts schwer */
function scale(c: Ctx, lean: number, l: number | undefined, r: number | undefined, size: (i: number) => number, drop: number): void {
  const X = 500, Y = 112, A = 118, w = lean * 0.19; box(c, '#7a5534', X - 9, Y, 18, 182, 4); box(c, '#5a3a24', X - 60, Y + 176, 120, 14, 6); const at = (d: number): [number, number] => [X + d * A * Math.cos(w), Y + d * A * Math.sin(w)];
  for (const [d, i] of [[-1, l], [1, r]] as const) { const [x, y] = at(d), p = y + 116; line(c, '#8a93a0', 2.6, x, y, x - 46, p); line(c, '#8a93a0', 2.6, x, y, x + 46, p); if (i !== undefined) pumpkin(c, x, p + 2 - (1 - drop) * 90, size(i) * 0.82, i); c.fillStyle = '#d9a640'; c.beginPath(); c.ellipse(x, p, 54, 15, 0, 0, Math.PI); c.fill(); box(c, '#f0c468', x - 56, p - 3, 112, 6, 3); }
  line(c, '#8a6234', 13, ...at(-1), ...at(1)); oval(c, '#d9a640', X, Y, 13); oval(c, '#fff0c0', X - 3, Y - 4, 4);
}
export function drawGourd(c: Ctx, s: GourdShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; market(c, t); const seed = s.seed ?? 1, heavy = gourdHeavy(seed), big = gourdBig(seed), size = (i: number): number => 28 + big[i] * 3;
  if (s.what === 'scale') {
    const list = s.weighed ?? [], last = s.now ? list.at(-1) : undefined, drop = last ? ease(b, 0, 0.35) : 1, e = last ? ease(b, 0.3, 1) * (1 + 0.28 * Math.sin(Math.max(0, b - 0.7) * 7) * Math.exp(-Math.max(0, b - 0.7) * 2.6)) : 0, lean = last ? (heavy[last[0]] > heavy[last[1]] ? -e : e) : 0.05 * Math.sin(t * 1.3);
    scale(c, lean, last?.[0] ?? (s.pick !== undefined && !s.show && s.gold === undefined ? s.pick : undefined), last?.[1], size, drop);
    const x0 = s.ask ? X0 : X1, w = s.ask ? CW : 68, k = s.ask ? 1 : 0.8; box(c, '#8a5636', x0 - 12, FLOOR - 4, w * GOURD_N + 24, 16, 5);
    for (let i = 0; i < GOURD_N; i++) {
      const x = x0 + (i + 0.5) * w, up = s.pick === i ? 9 + 3 * Math.sin(t * 5) : 0, away = last?.includes(i) || (s.pick === i && !s.show && s.gold === undefined); if (away) { c.save(); c.globalAlpha = 0.28; } if (s.pick === i) glow(c, 'rgba(255,240,170,.9)', x, FLOOR - 40, 62); pumpkin(c, x, FLOOR - 4 - up, size(i) * k, i); if (away) c.restore();
      if (s.gold === i) rosette(c, x + 20 * k, FLOOR - 58 * k, 14, true); if (s.silver === i) rosette(c, x + 20 * k, FLOOR - 58 * k, 14, false);
      if (s.show) { const h = 14 + heavy[i] * 11, q = ease(b, 0.2 + heavy[i] * 0.12, 0.7 + heavy[i] * 0.12); box(c, '#fff4d8', x - 13, FLOOR - 84 * k - h * q, 26, h * q, 4); if (heavy[i] > 3) box(c, heavy[i] > 4 ? '#f2b91e' : '#b9c4d2', x - 13, FLOOR - 84 * k - h * q, 26, h * q, 4); }
    }
    // Merkzettel: links steht immer der schwerere
    if (s.ask) list.forEach(([a, d], i) => { if (last && i === list.length - 1 && b < 1) return; const x = i < 4 ? 226 : 692, y = 98 + (i % 4) * 42, [p, q] = heavy[a] > heavy[d] ? [a, d] : [d, a]; box(c, 'rgba(255,248,230,.93)', x, y, 82, 34, 7); for (const [v, u, r] of [[p, 19, 14], [q, 64, 11]] as const) { oval(c, SKIN[v][0], x + u, y + 17, r); label(c, String(v + 1), x + u, y + 18, r + 3, v === 4 ? '#4a2f14' : '#fff'); } label(c, '>', x + 43, y + 18, 19, '#4a2f14'); });
  } else {
    const end = s.what === 'end'; if (!end) { scale(c, 0.12 * Math.sin(t * 1.1), undefined, undefined, size, 1); for (let i = 0; i < GOURD_N; i++) pumpkin(c, 330 + i * 68, 424 + (i % 2) * 16, 27 + big[i] * 3, i); for (const x of [252, 748]) child(c, x, 452, 1.4, x < 500 ? 2 : 5, t, 'ask'); }
    else { for (let i = 0; i < 3; i++) { const x = 500 + [0, -112, 112][i], h = [92, 62, 44][i]; box(c, ['#d9a640', '#aeb8c4', '#b9763e'][i], x - 54, 432 - h, 108, h, 5); label(c, String(i + 1), x, 432 - h / 2, 34, 'rgba(60,34,10,.75)'); pumpkin(c, x, 434 - h, 48 - i * 7, heavy.indexOf(GOURD_N - 1 - i)); } rosette(c, 540, 288, 17, true); for (const x of [298, 702]) child(c, x, 456, 1.5, x < 500 ? 1 : 4, t, 'glad'); if ((s.n ?? 3) > 1) for (let i = 0; i < 44; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#f2b91e', '#d8622a', '#fff4e0', '#7fae4a'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 580 * q, 8, 11, 2); } }
  }
  c.restore();
}
export function gourdCard(c: WinCtx): string {
  const { s, esc } = c, x = s.gourd!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('pumpkins', 'play:gourd')}<b>${esc(t('ku_t'))}</b><p>${esc(t('ku_in', { n: GOURD_TRIES }))}</p><div class="aims"><button data-a="film" data-v="${GOURD_FILM}">${c.icon('Play')}<span>${esc(t(x.weighed.length ? 'ku_on' : 'ku_go'))}<small>${esc(t('ku_go_s', { a: GOURD_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'gourd', act: 'no' }))}">${esc(t('ku_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
