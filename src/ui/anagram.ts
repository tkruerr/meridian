// Der Buchstabensturm im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): oben das Schild mit seinen Lücken,
// darunter liegen die Buchstaben auf dem Bahnsteig. Ist das Wort fertig, fährt der Zug ein. Beim zweiten Mal schwimmen Nudelbuchstaben in der Suppe.

import { SIGN_STAB } from '../sim/anagram';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ANAGRAM_FILM = 175; // Platz in FILMS (main.ts)
/** tiles: alle Buchstaben, put: Kacheln auf dem Schild in dieser Reihenfolge, size: Länge des Wortes, bad: gerade danebengegriffen, tip: Maras Tipp */
export interface AnagramShot { /** 1: Buchstabensuppe */ kit?: number; what: 'scene' | 'play' | 'word' | 'end'; tiles?: readonly string[]; put?: readonly number[]; size?: number; bad?: number; tip?: number; n?: number; words?: readonly string[] }
const SY = 146, SLOT = 56, TW = 74, ROW = [252, 332];
/** Mitte und Drehung einer Kachel, in höchstens zwei Reihen zu fünf */
function spot(i: number, n: number): [number, number, number] { const up = Math.min(5, Math.ceil(n / 2)), r = i < up ? 0 : 1, m = r ? n - up : up, k = r ? i - up : i; return [500 + (k - (m - 1) / 2) * 96 + 7 * Math.sin(i * 5.1), ROW[r] + 5 * Math.sin(i * 3.7 + 1), 0.16 * Math.sin(i * 2.9 + 0.6)]; }
export function signSpot(i: number, n: number): readonly [number, number, number, number] { const [x, y] = spot(i, n); return [x - TW / 2 - 3, y - TW / 2 - 1, TW + 6, TW + 2]; }
const slotX = (k: number, size: number): number => 500 + (k - (size - 1) / 2) * SLOT;
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
function letter(c: Ctx, ch: string, x: number, y: number, k: number, f: string, edge?: string): void { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(46 * k)}px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif`; if (edge) { c.strokeStyle = edge; c.lineWidth = 9 * k; c.strokeText(ch, x, y + 2 * k); } c.fillStyle = f; c.fillText(ch, x, y + 2 * k); }
/** Eine lose Kachel: ein Emailplättchen oder ein Stück Nudel */
function tile(c: Ctx, kit: number | undefined, ch: string, x: number, y: number, a: number, k = 1, glowing = false, bad = false): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); if (glowing) glow(c, 'rgba(255,240,140,.95)', 0, 0, 66);
  if (kit) { oval(c, 'rgba(150,60,20,.28)', 3, 9, 34, 30); oval(c, bad ? '#ffd0c0' : 'rgba(255,214,130,.5)', 0, 0, 35, 33); letter(c, ch, 0, 0, 1.14, '#ffeeb8', '#d89a3a'); }
  else { box(c, 'rgba(20,24,40,.28)', -33, -29, 70, 70, 9); box(c, '#f8f6ee', -36, -36, 72, 72, 9); box(c, bad ? '#c03c34' : '#2456a4', -31, -31, 62, 62, 6); poly(c, 'rgba(255,255,255,.13)', -31, -31, 6, -31, -31, 14); letter(c, ch, 0, 0, 1.06, '#ffffff'); for (const u of [-1, 1]) oval(c, '#aab6cc', 25 * u, -25, 2.4); }
  c.restore();
}
function board(c: Ctx, s: AnagramShot, t: number, b: number): void {
  const n = s.size ?? 0, w = n * SLOT + 40, x0 = 500 - w / 2, tiles = s.tiles ?? [], put = s.put ?? [], kit = s.kit, done = s.what === 'word';
  if (kit) { box(c, 'rgba(60,20,20,.25)', x0 + 5, SY - 38, w, 86, 8); box(c, '#fffaf0', x0, SY - 44, w, 86, 8); c.strokeStyle = '#c8983e'; c.lineWidth = 3; c.strokeRect(x0 + 7, SY - 37, w - 14, 72); }
  else { for (const d of [x0 + 26, x0 + w - 26]) box(c, '#5a6478', d - 6, SY, 12, 92, 2); box(c, 'rgba(20,24,40,.25)', x0 + 5, SY - 37, w, 84, 9); box(c, '#f8f6ee', x0, SY - 43, w, 84, 9); box(c, '#2456a4', x0 + 6, SY - 37, w - 12, 72, 6); }
  for (let k = 0; k < n; k++) { const x = slotX(k, n); if (k < put.length) continue; const now = k === put.length; box(c, kit ? '#c8983e' : '#ffffff', x - 19, SY + 21, 38, now ? 6 : 3, 2); if (now) { const u = 5 * Math.abs(Math.sin(t * 3)); poly(c, '#ffd23e', x - 10, SY + 1 - u, x + 10, SY + 1 - u, x, SY + 15 - u); } }
  tiles.forEach((ch, i) => { const at = put.indexOf(i), [x, y, a] = spot(i, tiles.length); if (at >= 0) return; const bad = s.bad === i && b < 0.6, bob = kit ? 4 * Math.sin(t * 1.4 + i * 1.7) : 0; tile(c, kit, ch, x + (bad ? 9 * Math.sin(b * 46) * (1 - b / 0.6) : 0), y + bob, a + (kit ? 0.05 * Math.sin(t + i) : 0), 1, s.tip === i, bad); });
  put.forEach((i, at) => { const last = at === put.length - 1 && !done, e = last ? ease(b, 0, 0.32) : 1, [x, y, a] = spot(i, tiles.length), sx = slotX(at, n), hop = done ? 7 * Math.max(0, Math.sin(t * 7 - at * 0.6)) : 0; if (e < 1) tile(c, kit, tiles[i], x + (sx - x) * e, y + (SY - y) * e - 40 * Math.sin(e * Math.PI), a * (1 - e), 1 - 0.3 * e); else letter(c, tiles[i], sx, SY - hop, 1.04, kit ? '#8a3a20' : '#ffffff'); });
}
/** Der Zug hinter dem Schild; x ist die Spitze der Lok, die nach rechts schaut */
function train(c: Ctx, x: number, t: number, joy: boolean): void {
  for (let k = 0; k < 4; k++) { const r = x - 250 - k * 262, w = 250; if (r > 1080 || r + w < -80) continue; box(c, '#d8443a', r, 72, w, 124, k ? 10 : 26); box(c, '#f8f0e0', r, 146, w, 16, 0); box(c, '#3a3440', r + 8, 192, w - 16, 12, 3); for (let i = 0; i < 3; i++) { const u = r + 22 + i * 74; box(c, '#fff0b8', u, 88, 56, 46, 8); if (k || i < 2) { const h = joy ? 5 * Math.abs(Math.sin(t * 7 + i + k)) : 0; oval(c, ['#f0c49a', '#a86c48', '#e8b088'][(i + k) % 3], u + 28, 118 - h, 12, 14); c.fillStyle = ['#5a3a24', '#2a1c18', '#c8903a'][(i * 2 + k) % 3]; c.beginPath(); c.ellipse(u + 28, 111 - h, 13, 9, 0, Math.PI, 0); c.fill(); for (const d of [-4, 4]) oval(c, '#2a2430', u + 28 + d, 117 - h, 1.7); c.strokeStyle = '#2a2430'; c.lineWidth = 1.8; c.beginPath(); c.arc(u + 28, 120 - h, 5, 0.3, 2.8); c.stroke(); } } for (const d of [50, 200]) oval(c, '#2a2830', r + d, 204, 15); if (!k) oval(c, '#fff4c0', x - 10, 176, 9); }
}
function land(c: Ctx, s: AnagramShot, t: number, b: number): void {
  if (s.kit) {
    box(c, '#f4e4cc', -60, -60, 1120, 820, 0); for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(200,70,60,.16)'; c.fillRect(-60 + i * 112, -60, 56, 820); if (i < 9) c.fillRect(-60, -60 + i * 100, 1120, 50); }
    oval(c, 'rgba(80,40,30,.22)', 508, 306, 338, 126); oval(c, '#fbfaf6', 500, 294, 338, 124); oval(c, '#d8dce6', 500, 294, 318, 112); oval(c, '#fbfaf6', 500, 292, 312, 109); oval(c, '#c85a24', 500, 294, 296, 100); oval(c, '#e8803a', 500, 292, 290, 97); for (let i = 0; i < 16; i++) { const a = i * 2.4 + 0.02 * t, r = 0.25 + ((i * 7) % 16) / 21; oval(c, i % 3 ? 'rgba(255,206,110,.55)' : '#6aa04a', 500 + 285 * r * Math.cos(a), 292 + 92 * r * Math.sin(a), i % 3 ? 9 : 5, i % 3 ? 6 : 2.6, a); }
    for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1; c.globalAlpha = 0.3 * Math.sin(u * Math.PI); oval(c, '#fff', 290 + i * 140 + 14 * Math.sin(u * 6 + i), 210 - u * 150, 20 + 14 * u, 26 + 12 * u); c.globalAlpha = 1; }
    c.save(); c.translate(880, 250); c.rotate(0.12); oval(c, '#b8c0cc', 0, -60, 22, 32); oval(c, '#dce2ea', -2, -62, 16, 25); line(c, '#b8c0cc', 9, 0, -30, 0, 120); c.restore(); return;
  }
  const g = c.createLinearGradient(0, -60, 0, 220); g.addColorStop(0, '#7a94b8'); g.addColorStop(1, '#f4d8b0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 300); for (let i = 0; i < 7; i++) oval(c, i % 2 ? 'rgba(90,104,140,.55)' : 'rgba(240,236,240,.5)', ((i * 190 + t * 12) % 1300) - 150, -10 + ((i * 37) % 60), 90, 18); for (let i = 0; i < 6; i++) oval(c, i % 2 ? '#7a9a62' : '#8fae6e', i * 210 - 40, 214, 170, 50);
  box(c, '#8a7a68', -60, 196, 1120, 24, 0); for (let i = 0; i < 30; i++) box(c, '#5a4a3c', -50 + i * 38, 200, 20, 6, 1); line(c, '#c0c8d4', 4, -60, 204, 1060, 204);
  if (s.what === 'word') train(c, 1010 - 1250 * (1 - ease(b, 0.1, 1.3)), t, b > 1.3); else if (s.what === 'end') train(c, 1010, t, true); else train(c, 92, t, false);
  box(c, '#c8b8a4', -60, 214, 1120, 560, 0); box(c, '#f4f0e4', -60, 214, 1120, 7, 0); for (let i = 0; i < 12; i++) for (let r = 0; r < 5; r++) box(c, (i + r) % 2 ? 'rgba(255,255,255,.12)' : 'rgba(90,70,50,.07)', -60 + i * 96, 226 + r * 60, 92, 56, 2); oval(c, 'rgba(130,170,210,.7)', 730, 420, 90, 12); oval(c, 'rgba(130,170,210,.7)', 260, 372, 60, 9);
  for (let i = 0; i < 9; i++) { const u = (t * 0.16 + i / 9) % 1; oval(c, i % 2 ? '#d08a3a' : '#b8a040', -40 + u * 1100, 230 + ((i * 53) % 170) + 16 * Math.sin(u * 14 + i), 7, 3.6, u * 14 + i); }
}
const LOOSE = ['R', 'E', 'M', 'A', 'S', 'O', 'T', 'L'];
export function drawAnagram(c: Ctx, s: AnagramShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const kit = s.kit; land(c, s, t, b); const joy = s.what === 'word' || s.what === 'end', up = joy ? 0.85 + 0.15 * Math.sin(t * 8) : s.bad !== undefined && b < 0.9 ? 0.6 : 0.12 + 0.05 * Math.sin(t * 2);
  if (s.what === 'end') {
    const n = s.n ?? 1; glow(c, 'rgba(255,240,180,.6)', 500, 250, 260); (s.words ?? []).forEach((w, r) => { const y = 184 + r * 74, x = w.length * 40 + 44; c.save(); c.translate(500, y); c.rotate(0.03 * Math.sin(t * 1.5 + r) * (n < 2 ? 2.4 : 1)); box(c, 'rgba(20,24,40,.25)', -x / 2 + 5, -29, x, 70, 9); box(c, kit ? '#fffaf0' : '#f8f6ee', -x / 2, -35, x, 70, 9); box(c, kit ? '#fff2d8' : '#2456a4', -x / 2 + 5, -30, x - 10, 60, 6); [...w].forEach((ch, i) => letter(c, ch, (i - (w.length - 1) / 2) * 40, 0, 0.82, kit ? '#8a3a20' : '#ffffff')); c.restore(); });
    for (let i = 0; i < 12 * n; i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 230 + ((i * 131) % 540) + 12 * Math.sin(t * 3 + i), 390 * u - 20, 7, 10, 1); }
  } else if (s.what === 'scene') { board(c, { ...s, tiles: [], size: 5 }, t, b); LOOSE.forEach((ch, i) => { const [x, y, a] = spot(i, 8), u = kit ? 0 : Math.max(0, 1 - b / (0.7 + i * 0.12)); tile(c, kit, ch, x - 500 * u, y - 260 * u * u + (kit ? 4 * Math.sin(t * 1.4 + i) : 0), a + u * 9, 0.94); }); }
  else board(c, s, t, b);
  figure(c, 214, 398, 1.36, kit ? { coat: '#f4f4f0', skin: '#c88a5e', hair: '#3a2418', up, mood: s.bad !== undefined ? 'oh' : 'glad', i: 0, hat: '#ffffff', legs: '#4a5a78' } : { coat: '#2a3c6a', skin: '#e8b890', hair: '#8a5a30', up, mood: s.bad !== undefined ? 'oh' : 'glad', i: 0, hat: '#c8382e' });
  figure(c, 796, 398, 1.3, { coat: kit ? '#7a4a9a' : '#d89a3a', skin: '#8a5636', hair: '#1c1412', up: joy ? up : 0.1, mood: 'glad', i: 1 }); c.restore();
}
export function anagramCard(c: WinCtx): string {
  const { s, esc } = c, x = s.anagram!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'abcsoup' : 'anagram', 'play:anagram')}<b>${esc(say('ana_t' + k))}</b><p>${esc(say('ana_in' + k))}</p><div class="aims"><button data-a="film" data-v="${ANAGRAM_FILM}">${c.icon('Play')}<span>${esc(say('ana_go' + k))}<small>${esc(say('ana_go_s', { a: SIGN_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'anagram', miss: null }))}">${esc(say('ana_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
