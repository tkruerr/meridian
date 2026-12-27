// Geheimcode knacken: Schlüsselmaschine in der Funkstube, vier Zeilen zu drei Zeichen, obendrauf schläft die Katze (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import { CIPHER_FIGHT, CIPHER_FX, CIPHER_LEN, CIPHER_TRIES, cipherMarks } from '../sim/cipher';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CIPHER_FILM = 19; // Platz in FILMS (main.ts)
export const SIGN_ICON = ['Star', 'Heart', 'Crown', 'Anchor', 'Flame', 'Bell'] as const;
/** tries: geprüfte Zeilen, cur: was gerade eingestellt wird, what: einstellen, letzte Zeile prüfen, offen oder verloren */
export interface CipherShot { code: readonly number[]; tries: readonly (readonly number[])[]; cur: readonly number[]; what: 'aim' | 'check' | 'open' | 'lost' }
const INK = '#0b1220', IVORY = '#f4ead2', X = [428, 500, 572], Y = 147, ROW = 59;

export function drawSign(c: Ctx, i: number, x: number, y: number, r: number, f: string): void {
  c.save(); c.translate(x, y); c.scale(r / 20, r / 20); c.fillStyle = c.strokeStyle = f; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (i === 0) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 8.5 : 20; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); }
  else if (i === 1) { c.moveTo(0, 18); c.bezierCurveTo(-34, -6, -16, -28, 0, -9); c.bezierCurveTo(16, -28, 34, -6, 0, 18); c.fill(); }
  else if (i === 2) { c.moveTo(-18, 14); c.lineTo(-20, -12); c.lineTo(-9, 0); c.lineTo(0, -17); c.lineTo(9, 0); c.lineTo(20, -12); c.lineTo(18, 14); c.fill(); for (const [a, b] of [[-20, -13], [0, -18], [20, -13]]) oval(c, f, a, b, 3.4); }
  else if (i === 3) { c.arc(0, -14, 5, 0, 7); c.stroke(); line(c, f, 5, 0, -8, 0, 17); line(c, f, 5, -9, -3, 9, -3); c.beginPath(); c.moveTo(-17, 4); c.quadraticCurveTo(-14, 17, 0, 18); c.quadraticCurveTo(14, 17, 17, 4); c.stroke(); }
  else if (i === 4) { c.moveTo(1, -20); c.bezierCurveTo(4, -8, 16, -4, 14, 8); c.bezierCurveTo(12, 21, -12, 21, -14, 8); c.bezierCurveTo(-15, -1, -7, -4, -7, -11); c.bezierCurveTo(-2, -9, 1, -13, 1, -20); c.fill(); }
  else { c.moveTo(-17, 11); c.quadraticCurveTo(-11, 6, -11, -4); c.bezierCurveTo(-11, -20, 11, -20, 11, -4); c.quadraticCurveTo(11, 6, 17, 11); c.closePath(); c.fill(); oval(c, f, 0, 16, 4.5); }
  c.restore();
}
function cat(c: Ctx, t: number, up: number): void {
  c.save(); c.translate(606, 95); const br = 1 + 0.03 * Math.sin(t * 1.6); c.scale(1, br); oval(c, '#d98a3f', 0, -13, 31, 15); for (const x of [-8, 2, 12]) line(c, '#b0662a', 3.4, x, -27, x + 2, -19); c.strokeStyle = '#d98a3f'; c.lineWidth = 8; c.beginPath(); c.moveTo(26, -7); c.quadraticCurveTo(46, 2, 34 + 4 * Math.sin(t * 1.3), 16); c.stroke();
  c.translate(-27, -14 - 13 * up); for (const d of [-9, 9]) { c.fillStyle = '#d98a3f'; c.beginPath(); c.moveTo(d - 7, -7); c.lineTo(d + (d > 0 ? 4 : -4), -21 + (d > 0 && t % 4 < 0.2 ? 5 : 0)); c.lineTo(d + 7, -7); c.fill(); } oval(c, '#e39a50', 0, 0, 17, 14); oval(c, '#f6e3c4', 0, 6, 8, 5); oval(c, '#7a3a2a', 0, 3, 2.4, 1.8);
  for (const d of [-7, 7]) if (up > 0.5) { oval(c, '#dff08a', d, -2, 4.2); oval(c, INK, d, -2, 1.8, 3.4); } else { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(d, -3, 3.6, 0.2, 2.9); c.stroke(); }
  c.restore();
}
export function drawCipher(c: Ctx, s: CipherShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, '#24304a'); g.addColorStop(1, '#3a4866'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 760);
  for (let x = -40; x < 1050; x += 92) line(c, 'rgba(8,14,28,.28)', 2, x, -60, x, 430);
  // Links Karte mit Nadeln, rechts Fenster mit Funkmast
  box(c, '#6b4a2e', 74, 62, 214, 158, 4); box(c, '#e6d6ae', 82, 70, 198, 142, 2); c.fillStyle = '#9db27c'; c.beginPath(); c.moveTo(98, 104); c.quadraticCurveTo(140, 74, 180, 98); c.quadraticCurveTo(250, 92, 262, 140); c.quadraticCurveTo(236, 198, 170, 186); c.quadraticCurveTo(96, 196, 98, 104); c.fill(); line(c, '#c23a2e', 3, 128, 120, 168, 146, 214, 128, 238, 160); for (const [x, y] of [[128, 120], [168, 146], [214, 128], [238, 160]]) { oval(c, '#c23a2e', x, y - 5, 6); oval(c, '#ff8a7a', x - 2, y - 7, 2); }
  box(c, '#6b4a2e', 734, 56, 176, 190, 5); box(c, '#101a34', 744, 66, 156, 170, 2); for (let i = 0; i < 9; i++) oval(c, 'rgba(255,255,255,.75)', 754 + ((i * 47) % 138), 78 + ((i * 61) % 96), 1.6); line(c, '#8b98ac', 4, 800, 236, 822, 112, 844, 236); for (const [y, w] of [[150, 7], [180, 12], [210, 17]]) line(c, '#8b98ac', 3, 822 - w, y, 822 + w, y); oval(c, '#ff5a44', 822, 108, 5); for (let q = 0; q < 3; q++) { const w = (t * 0.5 + q / 3) % 1; c.strokeStyle = `rgba(255,211,107,${0.8 * (1 - w)})`; c.lineWidth = 3; for (const d of [0, Math.PI]) { c.beginPath(); c.arc(822, 108, 10 + 34 * w, d - 0.7, d + 0.7); c.stroke(); } }
  box(c, '#4a3322', -60, 398, 1120, 330, 0); box(c, '#6b4a2e', -60, 392, 1120, 12, 0);
  // Schlüsselmaschine
  const n = s.tries.length, check = s.what === 'check', won = s.what === 'open', up = won ? ease(b, 0.2, 0.7) : 0;
  oval(c, 'rgba(0,0,0,.35)', 500, 398, 176, 10); box(c, '#2b2a30', 348, 95, 304, 301, 16); box(c, '#46434c', 354, 99, 292, 291, 13); box(c, '#1b1d26', 372, 112, 256, 252, 9);
  for (const [x, y] of [[361, 107], [639, 107], [361, 380], [639, 380]]) oval(c, '#8d8a94', x, y, 4); for (let i = 0; i < 9; i++) oval(c, (Math.floor(t * 3) + i * 5) % 7 < 2 ? '#ffd36b' : '#6a5a34', 420 + i * 20, 377, 4.4);
  for (let r = 0; r < CIPHER_TRIES; r++) {
    const done = r < n, row = done ? s.tries[r] : r === n && !won ? s.cur : [], m = done ? cipherMarks(s.code, row) : [], y = Y + r * ROW, now = r === n && s.what === 'aim';
    for (let i = 0; i < CIPHER_LEN; i++) {
      const wait = check && r === n - 1, q = wait ? ease(b, 0.25 + i * 0.5, 0.6 + i * 0.5) : 1, show = done && q > 0.5, x = X[i], k = show ? m[i] : -1;
      c.save(); c.translate(x, y); c.scale(0.92, 0.92); if (wait) c.scale(1, Math.max(0.06, Math.abs(1 - 2 * q)));
      box(c, k === 2 ? '#2f8a4c' : k === 1 ? '#b8861e' : k === 0 ? '#3a3e4c' : row[i] !== undefined ? '#33415f' : '#262a38', -29, -27, 58, 54, 9);
      if (now && row.length === i) { c.strokeStyle = `rgba(255,211,107,${0.65 + 0.35 * Math.sin(t * 5)})`; c.lineWidth = 3; c.beginPath(); c.roundRect(-29, -27, 58, 54, 9); c.stroke(); }
      if (row[i] !== undefined) drawSign(c, row[i], 0, -2, 17, k === 0 ? '#80869a' : IVORY); else oval(c, '#3a4054', 0, 0, 4);
      // Haken, Pfeile oder Strich, damit es nicht nur an der Farbe hängt
      if (k === 2) { oval(c, IVORY, 21, 19, 9); line(c, '#1f6a38', 3, 17, 19, 20, 23, 26, 15); } else if (k === 1) { oval(c, IVORY, 21, 19, 9); line(c, '#8a5f0c', 2.6, 15, 19, 27, 19); line(c, '#8a5f0c', 2.6, 18, 16, 15, 19, 18, 22); line(c, '#8a5f0c', 2.6, 24, 16, 27, 19, 24, 22); } else if (k === 0) line(c, '#80869a', 3, -17, 17, 17, -20);
      c.restore();
    }
  }
  cat(c, t, up);
  if (won || s.what === 'lost') { // Papierstreifen mit der Lösung kommt aus der Maschine
    const h = ease(b, 0.2, 1.1); c.save(); c.translate(500, 250); c.rotate(-0.03); c.scale(h, h); box(c, 'rgba(0,0,0,.35)', -126, -46, 260, 104, 5); box(c, won ? IVORY : '#d8d2c4', -130, -52, 260, 104, 4); for (let i = 0; i < CIPHER_LEN; i++) drawSign(c, s.code[i], (i - 1) * 74, 0, 28, won ? '#1f6a38' : '#8a3a30'); for (const x of [-120, 120]) for (let k = 0; k < 5; k++) oval(c, '#b9ae92', x, -38 + k * 19, 3); c.restore();
    if (won) { glow(c, `rgba(255,220,130,${0.35 * (1 - ease(b, 0.8, 2.4))})`, 500, 230, 260); for (let i = 0; i < 26; i++) { const w = b * 0.42 + i * 0.037; if (w < 1.3) box(c, ['#e6b93f', '#d9483a', '#5fa8d8', '#4fae6b'][i % 4], 330 + ((i * 97) % 340) + 12 * Math.sin(t * 3 + i), -20 + 430 * w, 8, 11, 1); } }
  }
  c.restore();
}
export function cipherCard(c: WinCtx): string {
  const { s, esc } = c, x = s.cipher!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('agent', 'play:cipher', x.foe)}<b>${esc(t('cph_t'))}</b><p>${esc(t('cph_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${CIPHER_FILM}">${c.icon('Lock')}<span>${esc(t('cph_go'))}<small>${esc(t('cph_go_s', { n: CIPHER_TRIES - x.tries.length, p: Math.round(CIPHER_FX.dmg! * 100), d: CIPHER_FIGHT }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'cipher', g: [] }))}">${esc(t('cph_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
export function cipherSituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const x = c.s.cipherFx; return x && c.s.day < x.until ? [{ cls: 'good', text: t('sit_cph', { c: c.name(x.foe), p: Math.round(CIPHER_FX.dmg! * 100), date: c.fdate(x.until) }), c: x.foe }] : [];
}
