// TV-Duell vor der Wahl: Studio mit zwei Pulten, Moderation in der Mitte und Publikum (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 370 liegt am Rechner die Auswahl).

import { DUEL_GAIN, DUEL_ROUNDS } from '../sim/tvduel';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import { signed, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const DUEL_FILM = 28; // Platz in FILMS (main.ts)
/** open: Begrüßung, jab: der Gegner stichelt, say: du antwortest, hit und miss: so kam es an; good: bisherige Runden */
export interface DuelShot { what: 'open' | 'jab' | 'say' | 'hit' | 'miss' | 'end'; good: readonly boolean[]; color: readonly number[] }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#f4ead2', FOE = '#4f7fb8', GREEN = '#7fe08a', RED = '#ff7a5c', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d8dde6', '#e0c070'];

/** mood: -1 verlegen, 0 ruhig, 1 triumphiert; dir: wohin die Figur schaut */
function speaker(c: Ctx, x: number, y: number, suit: string, skin: string, hair: string, t: number, talk: boolean, mood: number, dir: number): void {
  const lean = talk ? 4 * Math.sin(t * 5) : mood < 0 ? -3 : 0; c.save(); c.translate(x, y); if (mood > 0) c.translate(0, -5 * Math.abs(Math.sin(t * 6)));
  c.fillStyle = suit; c.beginPath(); c.moveTo(-46, 120); c.quadraticCurveTo(-52, 32, -18, 26); c.lineTo(18, 26); c.quadraticCurveTo(52, 32, 46, 120); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-12, 25); c.lineTo(12, 25); c.lineTo(0, 62); c.fill(); c.fillStyle = dir > 0 ? '#c8433a' : '#27406b'; c.beginPath(); c.moveTo(-4, 32); c.lineTo(4, 32); c.lineTo(6, 60); c.lineTo(0, 68); c.lineTo(-6, 60); c.fill(); box(c, skin, -8, 10, 16, 20, 5);
  const up = mood > 0 ? -34 : talk ? 30 + 12 * Math.sin(t * 6) : 78; line(c, suit, 17, dir * 38, 46, dir * 60, 62 + (up - 60) * 0.35, dir * 66, up); oval(c, skin, dir * 66, up - 4, 9); if (talk && mood <= 0) line(c, skin, 6, dir * 66, up - 6, dir * 74, up - 20);
  c.translate(lean, 0); c.rotate(mood < 0 ? -0.06 * dir : 0); oval(c, skin, 0, -14, 25, 29); oval(c, skin, -25, -12, 5, 8); oval(c, skin, 25, -12, 5, 8); c.fillStyle = hair; c.beginPath(); c.ellipse(0, -26, 27, 19, 0, Math.PI, 0); c.fill(); if (dir > 0) { c.beginPath(); c.ellipse(-8, -32, 21, 12, -0.3, 0, 7); c.fill(); } else { oval(c, hair, 14, -36, 15, 10, 0.4); }
  for (const d of [-9, 9]) { const e = d + dir * 2; oval(c, '#fff', e, -14, 6, t % (3.1 + dir * 0.4) < 0.12 ? 0.8 : 6); oval(c, INK, e + dir * 2, mood < 0 ? -11 : -14, 3); line(c, hair, 3, e - 6, -24 + (mood < 0 ? (d > 0 ? -1 : -4) * -1 : 0), e + 6, -24 + (mood < 0 ? (d > 0 ? 3 : 0) : 0)); }
  if (mood < 0) { oval(c, 'rgba(226,80,64,.4)', -15, -3, 6, 4); oval(c, 'rgba(226,80,64,.4)', 15, -3, 6, 4); const q = (t * 0.8) % 1; oval(c, '#bfe3ff', 27, -26 + 24 * q, 3.4, 5); line(c, '#7a3a2a', 3, -7, 3, -2, 1, 3, 4, 8, 2); }
  else if (talk) oval(c, '#7a2a26', dir * 2, 2, 7, 3 + 4 * Math.abs(Math.sin(t * 11))); else { c.strokeStyle = '#7a3a2a'; c.lineWidth = 3; c.beginPath(); c.arc(dir * 2, -4, 9, 0.35, 2.8); c.stroke(); }
  c.restore();
}
function desk(c: Ctx, x: number, own: string): void { c.fillStyle = '#1a2440'; c.beginPath(); c.moveTo(x - 66, 288); c.lineTo(x + 66, 288); c.lineTo(x + 52, 412); c.lineTo(x - 52, 412); c.fill(); box(c, own, x - 72, 278, 144, 13, 4); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - 50, 304, 100, 60); oval(c, GOLD, x, 334, 17); oval(c, '#1a2440', x, 334, 12); c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = -1.57 + i * 0.628; c.lineTo(x + r * Math.cos(a), 334 + r * Math.sin(a)); } c.fill(); line(c, '#0a0b12', 3, x + 24, 280, x + 16, 258); oval(c, '#0a0b12', x + 15, 255, 5, 7); }
export function drawDuel(c: Ctx, s: DuelShot, t: number, b: number): void {
  const own = `rgb(${s.color[0]},${s.color[1]},${s.color[2]})`, n = s.good.filter(Boolean).length, end = s.what === 'end', won = end && n >= 3, joy = s.what === 'hit' || won; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#0d1430'); g.addColorStop(1, '#2a2456'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 780);
  // Leinwand: links deine Farbe, rechts die des Gegners
  for (const [x, f] of [[180, own], [520, FOE]] as const) { box(c, '#060a16', x - 6, 66, 312, 236, 10); c.save(); c.beginPath(); c.roundRect(x, 72, 300, 224, 6); c.clip(); c.globalAlpha = 0.55; c.fillStyle = f; c.fillRect(x, 72, 300, 224); c.globalAlpha = 0.16; for (let i = 0; i < 12; i++) { const a = x + ((i * 53 + t * 14) % 360) - 40, d = 90 + ((i * 71) % 190); c.fillStyle = '#fff'; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 14, w = -1.57 + k * 0.628; c.lineTo(a + r * Math.cos(w), d + r * Math.sin(w)); } c.fill(); } c.restore(); }
  for (const [x, on] of [[330, s.what === 'say' || joy], [670, s.what === 'jab' || s.what === 'miss' || (end && !won)]] as const) { c.fillStyle = `rgba(255,244,210,${on ? 0.2 : 0.06})`; c.beginPath(); c.moveTo(x - 18, 34); c.lineTo(x + 18, 34); c.lineTo(x + 108, 420); c.lineTo(x - 108, 420); c.fill(); box(c, '#0a0b12', x - 20, 22, 40, 18, 5); }
  c.fillStyle = '#1b1a3c'; c.fillRect(-60, 388, 1120, 330); oval(c, 'rgba(255,255,255,.06)', 500, 420, 420, 40);
  // Moderation in der Mitte
  { const x = 500, look = s.what === 'jab' || s.what === 'miss' ? 1 : -1; c.save(); c.translate(x, 214); c.fillStyle = '#8d5aa8'; c.beginPath(); c.moveTo(-30, 100); c.quadraticCurveTo(-34, 26, 0, 22); c.quadraticCurveTo(34, 26, 30, 100); c.fill(); oval(c, HA[2], 0, -8, 24, 27); box(c, HA[2], -24, -8, 48, 30, 12); box(c, SK[3], -6, 10, 12, 14, 4); oval(c, SK[3], 0, -8, 18, 21); c.fillStyle = HA[2]; c.beginPath(); c.ellipse(0, -18, 19, 12, 0, Math.PI, 0); c.fill(); for (const d of [-7, 7]) { oval(c, '#fff', d, -8, 4.4, t % 3.7 < 0.12 ? 0.7 : 4.6); oval(c, INK, d + look * 2, -8, 2.3); } c.strokeStyle = '#7a3a2a'; c.lineWidth = 2.4; c.beginPath(); if (joy) c.arc(0, -1, 7, 0.1, 3.04); else c.arc(0, -3, 6, 0.4, 2.74); c.stroke(); box(c, IVORY, -14, 58, 28, 20, 2); for (let i = 0; i < 3; i++) line(c, 'rgba(20,30,50,.4)', 1.6, -9, 63 + i * 5, 9, 63 + i * 5); c.restore(); box(c, '#2b3557', 452, 300, 96, 88, 6); box(c, '#3d4a74', 446, 292, 108, 12, 4); }
  speaker(c, 330, 172, own, SK[0], HA[0], t, s.what === 'say', joy ? 1 : s.what === 'miss' || (end && !won) ? -1 : 0, 1); speaker(c, 670, 172, '#33466b', SK[2], HA[3], t + 1, s.what === 'jab', s.what === 'hit' || won ? -1 : s.what === 'miss' || (end && !won) ? 1 : 0, -1);
  desk(c, 330, own); desk(c, 670, FOE);
  // Runden: grün saß, rot ging daneben
  box(c, INK, 408, 82, 184, 40, 12); for (let i = 0; i < DUEL_ROUNDS; i++) { const v = s.good[i], x = 432 + i * 34, now = i === s.good.length - 1 && (s.what === 'hit' || s.what === 'miss'), k = now ? 1 + 0.5 * (1 - ease(b, 0, 0.35)) : 1; if (v !== undefined) glow(c, v ? 'rgba(127,224,138,.5)' : 'rgba(255,122,92,.45)', x, 102, 24); oval(c, v === undefined ? '#33406a' : v ? GREEN : RED, x, 102, 10 * k); if (v) line(c, INK, 3, x - 4, 102, x - 1, 106, x + 5, 98); else if (v === false) { line(c, INK, 3, x - 4, 98, x + 4, 106); line(c, INK, 3, x + 4, 98, x - 4, 106); } }
  // Sprechblase mit Blitz oder Lachen, damit man sieht, wer dran ist
  if (s.what === 'jab' || s.what === 'say') { const d = s.what === 'say' ? 1 : -1, x = s.what === 'say' ? 414 : 586, k = ease(b, 0, 0.25); c.save(); c.translate(x, 166); c.scale(k, k); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 25, 18, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-d * 14, 8); c.lineTo(-d * 32, 22); c.lineTo(-d * 4, 15); c.fill(); for (let i = -1; i < 2; i++) oval(c, INK, i * 11, 2 * Math.sin(t * 7 + i), 3.2); c.restore(); }
  // Publikum von hinten
  for (let i = 0; i < 25; i++) { const x = -20 + i * 44, y = 448 + (i % 2) * 16 - ((joy || s.what === 'miss') ? 5 * Math.abs(Math.sin(t * 7 + i)) : 0), hand = joy || s.what === 'open' || (end && !won); oval(c, ['#33466b', '#6b3f5c', '#3f6b5c', '#7a5a34'][i % 4], x, y + 40, 26, 34); oval(c, HA[(i * 3 + 1) % 5], x, y, 14, 15); if (hand) { const q = 5 * Math.abs(Math.sin(t * 12 + i)); for (const d of [-1, 1]) { line(c, SK[i % 4], 6, x + d * 18, y + 22, x + d * (6 + q), y - 22); oval(c, SK[i % 4], x + d * (4 + q), y - 26, 5); } } }
  if (won) for (let i = 0; i < 30; i++) { const q = (t * 0.28 + i / 30) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)); c.translate(200 + ((i * 97) % 600) + 14 * Math.sin(t * 3 + i), 40 + 400 * q); c.rotate(t * 3 + i); box(c, [GOLD, GREEN, '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
  c.restore();
}
export function duelCard(c: WinCtx): string {
  const { s, esc } = c, x = s.vote!.tv!, n = { name: s.vote!.foe.name, a: signed(DUEL_GAIN[DUEL_ROUNDS]) };
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('tvstage', 'play:tvduel')}<b>${esc(t('tvd_t'))}</b><p>${esc(t('tvd_in', n))}</p><div class="aims"><button data-a="film" data-v="${DUEL_FILM}">${c.icon('Megaphone')}<span>${esc(t(x.at ? 'tvd_on' : 'tvd_go'))}<small>${esc(t('tvd_go_s', n))}</small></span></button></div>${x.at ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'tvduel', pick: -1 }))}">${esc(t('tvd_no'))}</button>`}<small class="hint">${esc(t('mol_until', { date: c.fdate(s.vote!.on) }))}</small></div>`;
}
