// Die alte Inschrift: Tempelwand mit drei Tafeln, Frage und Antworten (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795), dann das Tor.

import { GLYPH_STAB, glyphText, type GlyphRound, type GlyphWord } from '../sim/glyph';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const GLYPH_FILM = 50; // Platz in FILMS (main.ts)
/** wall: Tafeln, Frage und Antworten; rev: Zum Bild werden die Zeichen gesucht; pick: gewählt, dann leuchtet die richtige auf; gate: das Tor */
export interface GlyphShot { what: 'dig' | 'wall' | 'gate'; r?: GlyphRound; rev?: boolean; pick?: number; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', CUT = '#5a4024', COL = ['#d8453a', '#2f6fc0', '#e0a020'], SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], PX = [288, 429, 571, 712] as const, PY = 342, PW = 128, PH = 76;
export const glyphSpot = (i: number): [number, number, number, number] => [PX[i] - PW / 2 - 4, PY - PH / 2 - 4, PW + 8, PH + 8];
/** Zehn erfundene Zeichen aus einfachen Strichen */
export function sign(c: Ctx, id: number, x: number, y: number, k: number, col = CUT): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = c.fillStyle = col; c.lineWidth = 4.2; c.lineCap = c.lineJoin = 'round'; const p = (...q: number[]): void => { c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.stroke(); }, ring = (a: number, b: number, r: number, f = 0, z = 7): void => { c.beginPath(); c.arc(a, b, r, f, z); c.stroke(); }, dot = (a: number, b: number, r = 3): void => { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); };
  if (id === 0) { ring(0, 0, 12); dot(0, 0, 3.6); } else if (id === 1) { p(-13, 12, 0, -13, 13, 12, -13, 12); } else if (id === 2) { for (const d of [-8, 1, 10]) { c.beginPath(); c.moveTo(-14, d); c.quadraticCurveTo(-7, d - 8, 0, d); c.quadraticCurveTo(7, d + 8, 14, d); c.stroke(); } }
  else if (id === 3) { p(0, -14, 0, 14); p(-12, -6, 0, 4, 12, -6); } else if (id === 4) { ring(0, 0, 13, 0.6, 5.7); dot(5, 0); } else if (id === 5) { p(-12, -12, 12, 12); p(12, -12, -12, 12); dot(0, -12); dot(0, 12); }
  else if (id === 6) { p(-12, 13, -12, -11, 12, -11, 12, 13); dot(0, 4, 4); } else if (id === 7) { p(-13, -8, 13, -8); p(-13, 8, 13, 8); p(0, -8, 0, 8); } else if (id === 8) { p(0, -14, 12, 0, 0, 14, -12, 0, 0, -14); p(-5, 0, 5, 0); } else { ring(0, -5, 8); p(0, 3, 0, 14); p(-8, 9, 8, 9); }
  c.restore();
}
function thing(c: Ctx, id: number, col: string, x: number, y: number, k: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = col; c.strokeStyle = CUT; c.lineWidth = 2; c.beginPath();
  if (id === 0) { c.ellipse(-2, 0, 13, 8, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(9, 0); c.lineTo(19, -8); c.lineTo(19, 8); c.closePath(); c.fill(); c.stroke(); oval(c, INK, -8, -2, 1.8); }
  else if (id === 1) { c.ellipse(0, 2, 12, 8, -0.2, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(-10, -7, 6, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-15, -8); c.lineTo(-22, -5); c.lineTo(-15, -4); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-2, 0); c.lineTo(14, -13); c.lineTo(10, 4); c.closePath(); c.fill(); c.stroke(); line(c, CUT, 2, -1, 10, -1, 16); line(c, CUT, 2, 4, 9, 4, 16); oval(c, INK, -11, -8, 1.6); }
  else if (id === 2) { c.moveTo(-18, 5); c.lineTo(18, 5); c.lineTo(11, 15); c.lineTo(-11, 15); c.closePath(); c.fill(); c.stroke(); line(c, CUT, 2.4, 0, 5, 0, -16); c.beginPath(); c.moveTo(2, -15); c.lineTo(15, 1); c.lineTo(2, 1); c.closePath(); c.fill(); c.stroke(); }
  else { c.rect(-12, -3, 24, 18); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-17, -2); c.lineTo(0, -16); c.lineTo(17, -2); c.closePath(); c.fill(); c.stroke(); box(c, CUT, -4, 4, 8, 11, 1); }
  c.restore();
}
function picture(c: Ctx, w: GlyphWord, x: number, y: number, k: number): void { for (let i = 0; i < w[0]; i++) thing(c, w[2], COL[w[1]], x + (i - (w[0] - 1) / 2) * 42 * k, y, k * 0.98); }
function text(c: Ctx, r: GlyphRound, w: GlyphWord, x: number, y: number, k: number, col?: string): void { const l = glyphText(r, w); l.forEach((id, i) => sign(c, id, x + (i - (l.length - 1) / 2) * 42 * k, y, k, col)); }
function slab(c: Ctx, x: number, y: number, w: number, h: number, col = '#dcc292'): void { box(c, 'rgba(40,24,10,.4)', x - w / 2 + 4, y - h / 2 + 5, w, h, 9); box(c, col, x - w / 2, y - h / 2, w, h, 9); box(c, 'rgba(255,255,255,.22)', x - w / 2 + 4, y - h / 2 + 4, w - 8, 6, 3); }
export function drawGlyph(c: Ctx, s: GlyphShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'dig') dig(c, t); else if (s.what === 'gate') gate(c, s.n ?? 1, t, b); else wall(c, s, t, b); c.restore(); }
function stones(c: Ctx): void { c.fillStyle = '#7a5c38'; c.fillRect(-60, -60, 1120, 820); for (let r = 0; r < 12; r++) for (let i = 0; i < 11; i++) { const x = -70 + i * 108 + (r % 2) * 54, v = (i * 7 + r * 5) % 4; box(c, ['#a88454', '#9e7a4c', '#b08c5c', '#967246'][v], x, -20 + r * 60, 103, 55, 5); } }
function torch(c: Ctx, x: number, y: number, t: number): void { glow(c, `rgba(255,180,80,${0.5 + 0.08 * Math.sin(t * 9 + x)})`, x, y - 26, 150); box(c, '#4a3018', x - 5, y - 8, 10, 60, 3); box(c, '#8a6a3a', x - 11, y - 14, 22, 12, 3); for (let i = 0; i < 3; i++) { c.fillStyle = ['#ff7a3a', '#ffb04a', '#ffe9a0'][i]; const h = (44 - i * 13) * (0.9 + 0.13 * Math.sin(t * 10 + i + x)); c.beginPath(); c.moveTo(x - 12 + i * 3, y - 12); c.quadraticCurveTo(x - 10 + i * 3, y - 12 - h * 0.6, x + 3 * Math.sin(t * 7 + x), y - 12 - h); c.quadraticCurveTo(x + 12 - i * 3, y - 12 - h * 0.5, x + 12 - i * 3, y - 12); c.fill(); } }
function digger(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'look' | 'glad' | 'oh'): void {
  const sk = SK[i % 4]; c.save(); c.translate(x, y - (mood === 'glad' ? 7 * Math.abs(Math.sin(t * 5 + i)) : 0)); c.scale(k, k); oval(c, 'rgba(0,0,0,.3)', 0, 27, 23, 5); for (const d of [-7, 7]) { line(c, '#7a6a4a', 9, d, -8, d, 20); box(c, '#4a3018', d - 7, 18, 14, 9, 3); } box(c, i % 2 ? '#c9a86a' : '#8fae7a', -18, -50, 36, 46, 9); box(c, '#6a4a28', -18, -20, 36, 6, 2); box(c, 'rgba(0,0,0,.12)', 3, -42, 11, 12, 2);
  for (const d of [-1, 1]) { const h = mood === 'glad' ? -82 - 5 * Math.sin(t * 6 + i) : mood === 'oh' ? -62 : d > 0 && i % 2 ? -72 : -22; line(c, i % 2 ? '#c9a86a' : '#8fae7a', 8, 16 * d, -43, 25 * d, (h - 43) / 2); line(c, sk, 6, 25 * d, (h - 43) / 2, (mood === 'oh' ? 12 : 26) * d, h); if (d > 0 && mood === 'look' && i % 2) { line(c, '#6a4a28', 4, 26, h, 30, h - 14); c.strokeStyle = '#8a96a4'; c.lineWidth = 3.4; c.beginPath(); c.arc(32, h - 25, 11, 0, 7); c.stroke(); oval(c, 'rgba(200,235,255,.5)', 32, h - 25, 10); } }
  oval(c, sk, 0, -66, 13, 15); oval(c, '#e6d3a0', 0, -76, 25, 5); c.fillStyle = '#f0deb0'; c.beginPath(); c.ellipse(0, -76, 15, 14, 0, Math.PI, 0); c.fill(); box(c, '#a8453a', -15, -80, 30, 4, 1); for (const d of [-5, 5]) oval(c, INK, d, -65, 1.9); c.strokeStyle = '#6a2e22'; c.lineWidth = 2.3; if (mood === 'oh') oval(c, '#5a2a22', 0, -57, 3, 4); else { c.beginPath(); c.arc(0, -60, 4.6, 0.3, 2.8); c.stroke(); } c.restore();
}
function wall(c: Ctx, s: GlyphShot, t: number, b: number): void {
  const r = s.r!; stones(c); for (const x of [120, 880]) torch(c, x, 190, t); c.fillStyle = '#5a4024'; c.fillRect(-60, 424, 1120, 340); for (let i = 0; i < 40; i++) oval(c, 'rgba(255,220,160,.12)', ((i * 137) % 1060) - 20, 440 + ((i * 53) % 260), 12, 4);
  glow(c, 'rgba(255,220,130,.5)', 500, 246, 150);
  r.known.forEach((w, i) => { const x = 312 + i * 188; slab(c, x, 124, 174, 132); text(c, r, w, x, 90, 0.95); line(c, 'rgba(90,64,36,.45)', 2.5, x - 66, 120, x + 66, 120); picture(c, w, x, 154, 1); });
  const done = s.pick !== undefined, good = s.pick === r.ok, pop = done ? 1 + 0.12 * Math.sin(Math.min(1, b * 2) * Math.PI) : 1; slab(c, 500, 246, 312, 80, '#f0dcae'); if (s.rev) picture(c, r.ask, 426, 246, 1); else text(c, r, r.ask, 426, 246, 1); c.fillStyle = CUT; c.font = '700 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('=', 510, 247); if (!done) c.fillText('?', 582, 247 + 3 * Math.sin(t * 4)); else if (s.rev) text(c, r, r.ask, 582, 246, 0.72 * pop); else picture(c, r.ask, 582, 246, 0.72 * pop);
  r.picks.forEach((w, i) => { const x = PX[i], ok = done && i === r.ok, bad = done && s.pick === i && !good; if (ok) glow(c, 'rgba(130,240,150,.85)', x, PY, 96); slab(c, x, PY, PW, PH, ok ? '#c4ecc0' : bad ? '#f0b8a8' : '#ead3a0'); if (s.rev) text(c, r, w, x, PY, 0.9); else picture(c, w, x, PY, 0.95); c.strokeStyle = ok ? '#2f9a5a' : bad ? '#d8453a' : GOLD; c.lineWidth = 3.5; c.strokeRect(x - PW / 2, PY - PH / 2, PW, PH); });
  for (let i = 0; i < 4; i++) digger(c, 318 + i * 122, 520, 1.25, i, t, !done ? 'look' : good ? 'glad' : 'oh');
}
function dig(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -20, 0, 130); g.addColorStop(0, '#6fb8e0'); g.addColorStop(1, '#d8eef5'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 240); for (let i = 0; i < 12; i++) { const h = 40 + ((i * 53) % 60); box(c, i % 2 ? '#8fa0b4' : '#a4b4c4', -40 + i * 92, 118 - h, 74, h + 10, 2); } c.fillStyle = '#6fa055'; c.fillRect(-60, 118, 1120, 14);
  for (let r = 0; r < 4; r++) { c.fillStyle = ['#8a5f3a', '#7a5230', '#6a4628', '#5a3a20'][r]; c.fillRect(-60, 130 + r * 70, 1120, 80 + (r > 2 ? 420 : 0)); } for (let i = 0; i < 40; i++) oval(c, 'rgba(255,230,190,.16)', ((i * 151) % 1060) - 20, 146 + ((i * 67) % 480), 9, 6);
  // Baugrube mit Tempelgiebel
  c.fillStyle = '#3a2614'; c.beginPath(); c.moveTo(210, 130); c.lineTo(290, 426); c.lineTo(710, 426); c.lineTo(790, 130); c.fill(); glow(c, 'rgba(255,200,110,.5)', 500, 330, 220); c.fillStyle = '#d8b878'; c.beginPath(); c.moveTo(340, 250); c.lineTo(500, 176); c.lineTo(660, 250); c.fill(); box(c, '#c9a564', 332, 248, 336, 18, 3); for (let i = 0; i < 4; i++) sign(c, [0, 4, 8, 2][i], 440 + i * 40, 228, 0.72); for (const x of [352, 412, 562, 622]) { box(c, '#dcc08a', x, 266, 28, 150, 3); for (let q = 0; q < 2; q++) line(c, '#b8975a', 2.5, x + 9 + q * 10, 272, x + 9 + q * 10, 410); } box(c, '#8a6a3a', 452, 280, 96, 136, 4); line(c, '#5a4024', 3, 500, 280, 500, 416); for (let i = 0; i < 6; i++) sign(c, (i * 3 + 1) % 10, 476 + (i % 2) * 48, 304 + (i >> 1) * 40, 0.6);
  // Bagger am Rand
  c.save(); c.translate(824, 118); box(c, '#3a4048', -8, -14, 92, 18, 9); box(c, '#f0b02a', 4, -54, 70, 40, 6); box(c, '#cfeaf5', 10, -48, 26, 22, 3); line(c, '#f0b02a', 11, 12, -40, -44, -78 + 3 * Math.sin(t * 2)); line(c, '#e0a020', 9, -44, -78 + 3 * Math.sin(t * 2), -78, -26 + 5 * Math.sin(t * 2)); box(c, '#5a636d', -94, -30 + 5 * Math.sin(t * 2), 28, 22, 4); c.restore();
  c.fillStyle = '#5a3a20'; c.fillRect(-60, 420, 1120, 340); for (let i = 0; i < 5; i++) digger(c, 304 + i * 98, 506, 1.25, i, t, i === 2 ? 'glad' : 'look');
}
function gate(c: Ctx, n: number, t: number, b: number): void {
  stones(c); const q = ease(b, 0.2, 2.6), w = 118 * q; c.fillStyle = '#2a1a0c'; c.fillRect(-60, 396, 1120, 370); c.fillStyle = '#6a4e2c'; c.fillRect(-60, 396, 1120, 26); box(c, '#d8b878', 332, 66, 336, 340, 10); for (let i = 0; i < 7; i++) sign(c, (i * 3) % 10, 362 + i * 46, 88, 0.62); box(c, '#1a1008', 372, 112, 256, 292, 4); glow(c, `rgba(255,214,110,${0.95 * q})`, 500, 280, 230);
  // Schatzkammer: goldener Vogel auf dem Sockel, dahinter die Sterne an der Decke
  c.save(); c.beginPath(); c.rect(372, 112, 256, 292); c.clip(); for (let i = 0; i < 26; i++) oval(c, `rgba(255,240,180,${0.4 + 0.4 * Math.sin(t * 3 + i)})`, 380 + ((i * 97) % 240), 118 + ((i * 41) % 90), 2.4); box(c, '#b8975a', 452, 338, 96, 70, 4); box(c, '#e0c48a', 442, 328, 116, 14, 4); thing(c, 1, GOLD, 500, 286 - 3 * Math.sin(t * 2), 3); for (let i = 0; i < 9 * n; i++) oval(c, i % 3 ? '#eab64a' : GOLD, 382 + ((i * 47) % 236), 392 + ((i * 13) % 12), 9, 6); for (const d of [-1, 1]) { const x = d < 0 ? 372 - w : 500 + w; box(c, '#8a6a3a', x, 112, 128, 292, 3); line(c, '#5a4024', 3, x + (d < 0 ? 126 : 2), 112, x + (d < 0 ? 126 : 2), 404); for (let i = 0; i < 6; i++) sign(c, (i * 3 + (d > 0 ? 1 : 2)) % 10, x + 40 + (i % 2) * 48, 150 + (i >> 1) * 88, 0.85); } c.restore();
  for (const x of [292, 708]) torch(c, x, 230, t); for (let i = 0; i < 6; i++) digger(c, 300 + i * 80, 512, 1.2, i, t, q > 0.7 ? 'glad' : 'look');
}
export function glyphCard(c: WinCtx): string {
  const { s, esc } = c, x = s.glyph!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('temple', 'play:glyph')}<b>${esc(t('gy_t'))}</b><p>${esc(t('gy_in'))}</p><div class="aims"><button data-a="film" data-v="${GLYPH_FILM}">${c.icon('Search')}<span>${esc(t(x.picks.length ? 'gy_on' : 'gy_go'))}<small>${esc(t('gy_go_s', { a: GLYPH_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'glyph', pick: -1 }))}">${esc(t('gy_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
