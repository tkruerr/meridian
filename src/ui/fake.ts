// Falsches Bild im Museum: links das alte Foto, rechts das Gemälde an der Wand (1000 breit, das Handy zeigt etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).
// Drei Gemälde zu je 252 mal 288, geteilt in 3 mal 4 Felder. Jedes Feld hat ein Motiv in zwei Fassungen: echt und gefälscht.

import { FAKE_MISS, FAKE_N, FAKE_STAB, FAKE_W } from '../sim/fake';
import type { Fake } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const FAKE_FILM = 25; // Platz in FILMS (main.ts)
/** hit: gerade gefundenes Feld; oops: gerade falsch getippt; end: n Stellen gefunden */
export interface FakeShot { x: Pick<Fake, 'pic' | 'cells' | 'found' | 'tried' | 'miss'>; what: 'look' | 'hit' | 'oops' | 'end'; at?: number }
const CW = 84, CH = 72, PW = 252, PH = 288, LX = 232, RX = 516, PY = 76, INK = '#0b1220', GOLD = '#d9a82e', IVORY = '#f4ead2', RED = '#e8583f', SKIN = '#f0c9a4';
/** Fläche eines Feldes im Bild, zum Antippen; side 0: Foto, 1: Gemälde. */
export const fakeSpot = (i: number, side: number): [number, number, number, number] => [(side ? RX : LX) + (i % FAKE_W) * CW, PY + Math.floor(i / FAKE_W) * CH, CW, CH];

const tri = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const arc = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a: number, b: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const puff = (c: Ctx, f: string, x: number, y: number, k: number): void => { oval(c, f, x, y, 24 * k, 8 * k); oval(c, f, x - 8 * k, y - 7 * k, 11 * k); oval(c, f, x + 8 * k, y - 5 * k, 9 * k); };
const gull = (c: Ctx, x: number, y: number): void => { c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 10, y - 4); c.quadraticCurveTo(x - 4, y - 8, x, y); c.quadraticCurveTo(x + 4, y - 8, x + 10, y - 4); c.stroke(); };
const bloom = (c: Ctx, f: string, x: number, y: number, k = 1): void => { for (let i = 0; i < 5; i++) oval(c, f, x + 5 * k * Math.cos(i * 1.257 - 1.57), y + 5 * k * Math.sin(i * 1.257 - 1.57), 3.8 * k); oval(c, '#ffe08a', x, y, 3 * k); };
const cat = (c: Ctx, f: string, x: number, y: number): void => { oval(c, f, x, y, 15, 12); oval(c, f, x - 11, y - 14, 9.5, 8.5); tri(c, f, x - 20, y - 17, x - 18, y - 28, x - 11, y - 21); tri(c, f, x - 11, y - 21, x - 5, y - 28, x - 3, y - 16); };
type Motif = (c: Ctx, v: boolean) => void; // v: vom Fälscher geändert
interface Canvas { base: (c: Ctx) => void; parts: readonly Motif[] }
const PICS: readonly Canvas[] = [
  { // Hafen am Morgen
    base: (c) => {
      const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#5f9fc6'); g.addColorStop(1, '#f6cf9a'); c.fillStyle = g; c.fillRect(0, 0, PW, 132); c.fillStyle = '#3f86a0'; c.fillRect(0, 128, PW, 90); for (let i = 0; i < 16; i++) line(c, 'rgba(255,255,255,.28)', 2, (i * 67) % 240, 138 + ((i * 29) % 74), ((i * 67) % 240) + 16, 138 + ((i * 29) % 74));
      c.fillStyle = '#a97a4c'; c.fillRect(0, 216, PW, 72); for (const y of [216, 240, 264]) line(c, 'rgba(60,34,16,.45)', 2, 0, y, PW, y); for (let i = 0; i < 7; i++) line(c, 'rgba(60,34,16,.3)', 1.5, 20 + i * 38, 216 + (i % 3) * 24, 20 + i * 38, 240 + (i % 3) * 24);
      tri(c, '#5c6b56', 0, 216, 0, 168, 30, 160, 78, 178, 84, 216); tri(c, IVORY, 25, 190, 31, 84, 55, 84, 61, 190); tri(c, RED, 30, 108, 31, 92, 55, 92, 56, 108); tri(c, RED, 28, 140, 29, 124, 57, 124, 58, 140);
    },
    parts: [
      (c, v) => { oval(c, '#ffe9a8', 42, 30, v ? 12 : 17); for (let i = 0; i < 8; i++) { const a = i * 0.785, r = v ? 16 : 22; line(c, '#ffe9a8', 3, 42 + r * Math.cos(a), 30 + r * Math.sin(a), 42 + (r + 7) * Math.cos(a), 30 + (r + 7) * Math.sin(a)); } },
      (c, v) => { puff(c, 'rgba(255,255,255,.85)', 126, 32, 1.1); if (!v) puff(c, 'rgba(255,255,255,.7)', 144, 57, 0.6); },
      (c, v) => { gull(c, 192, 24); gull(c, 222, 38); if (!v) gull(c, 198, 54); },
      (c, v) => { box(c, v ? '#3b4a6b' : '#ffe08a', 34, 74, 18, 12, 1); tri(c, RED, 30, 75, 43, 73, 56, 75, 56, 79, 30, 79); },
      (c, v) => { line(c, '#5a3a20', 3, 126, 143, 126, 80); tri(c, v ? '#3f6fb0' : '#c8433a', 123, 84, 123, 132, 96, 132); tri(c, IVORY, 129, 90, 129, 132, 156, 132); },
      (c, v) => { oval(c, '#54705a', 212, 130, 34, 11); if (v) { tri(c, '#2f5a40', 196, 126, 206, 98, 216, 126); tri(c, '#2f5a40', 210, 126, 220, 104, 230, 126); } else { line(c, '#7a5230', 4, 208, 124, 214, 98); for (const a of [-2.9, -2.2, -0.9, -0.2]) line(c, '#3f8a4a', 4, 214, 97, 214 + 17 * Math.cos(a), 99 + 13 * Math.sin(a) + 5); } },
      (c, v) => { box(c, '#6b4526', 35, 162, 16, 28, v ? 0 : 8); if (v) box(c, '#8fc6e0', 38, 167, 10, 9, 1); else oval(c, '#ffe08a', 47, 178, 2); },
      (c, v) => { tri(c, '#7a3f22', 94, 145, 160, 145, 150, 164, 104, 164); line(c, IVORY, 3, 97, 150, 157, 150); if (v) line(c, IVORY, 3, 100, 157, 154, 157); else for (const x of [114, 127, 140]) oval(c, '#ffe08a', x, 157, 3); },
      (c, v) => { tri(c, '#4a6b3a', 178, 178, 240, 178, 230, 194, 188, 194); oval(c, SKIN, 210, 160, 7, 8); box(c, '#2f4a78', 202, 167, 16, 14, 4); if (v) { oval(c, '#e0c070', 210, 154, 13, 3.4); box(c, '#e0c070', 204, 146, 12, 8, 3); } else { c.fillStyle = '#c8433a'; c.beginPath(); c.arc(210, 156, 7.4, Math.PI, 0); c.fill(); oval(c, '#fff', 210, 148, 2.6); } line(c, '#d9b27a', 3, 196, 162, 184, 200); },
      (c, v) => { if (v) { box(c, '#7a5230', 26, 236, 32, 40, 10); line(c, '#3a4456', 3, 26, 246, 58, 246); line(c, '#3a4456', 3, 26, 266, 58, 266); } else { box(c, '#c08a50', 24, 240, 36, 36, 1); line(c, '#7a5230', 3, 25, 241, 59, 275); line(c, '#7a5230', 3, 59, 241, 25, 275); c.strokeStyle = '#7a5230'; c.lineWidth = 3; c.strokeRect(25, 241, 34, 34); } },
      (c, v) => { cat(c, '#d98a3a', 128, 266); if (v) line(c, '#d98a3a', 5, 141, 268, 156, 270, 160, 262); else line(c, '#d98a3a', 5, 141, 266, 153, 256, 150, 238); oval(c, INK, 114, 252, 1.6); oval(c, INK, 120, 252, 1.6); },
      (c, v) => { c.strokeStyle = '#2f3a4e'; c.lineWidth = 5; line(c, '#2f3a4e', 5, 210, 240, 210, 274); arc(c, '#2f3a4e', 5, 210, 258, 17, 0.2, Math.PI - 0.2); arc(c, '#2f3a4e', 3.4, 210, 234, 5, 0, 7); if (!v) line(c, '#2f3a4e', 5, 199, 246, 221, 246); },
    ],
  },
  { // Dame mit Papagei
    base: (c) => {
      const g = c.createLinearGradient(0, 0, PW, PH); g.addColorStop(0, '#5a3b34'); g.addColorStop(1, '#2f3a34'); c.fillStyle = g; c.fillRect(0, 0, PW, PH); box(c, '#7a5230', 176, 8, 68, 60, 2); box(c, '#27406b', 181, 13, 58, 50, 1);
      tri(c, '#2f6b66', 72, 288, 84, 196, 108, 168, 144, 168, 168, 196, 180, 288); oval(c, '#4a2a1c', 126, 104, 33, 38); tri(c, SKIN, 114, 128, 138, 128, 144, 172, 126, 184, 108, 172); oval(c, SKIN, 126, 108, 23, 29); c.fillStyle = '#6b4526'; c.fillRect(0, 248, 84, 40); c.fillRect(168, 248, 84, 40); line(c, '#8a5f38', 4, 0, 248, 84, 248); line(c, '#8a5f38', 4, 168, 248, 252, 248);
      for (const x of [116, 136]) { oval(c, '#fff', x, 104, 5, 4); oval(c, '#3a2a22', x, 104, 2.4); } line(c, '#c98f6a', 2, 126, 106, 123, 116, 127, 117);
    },
    parts: [
      (c, v) => { tri(c, '#a03440', 0, 0, 62, 0, 50, 30, v ? 58 : 24, 70, 0, 72); line(c, '#7a2430', 3, 16, 0, 14, 68); line(c, '#7a2430', 3, 36, 0, v ? 38 : 22, 66); if (!v) line(c, GOLD, 5, 0, 60, 26, 64); },
      (c, v) => { oval(c, '#e8c98a', 126, 60, 40, 9); box(c, '#e8c98a', 106, 28, 40, 32, 12); box(c, '#a03440', 105, 48, 42, 8, 1); if (v) bloom(c, '#e88aa0', 148, 42, 1.4); else { c.fillStyle = '#5fae8c'; c.beginPath(); c.moveTo(144, 52); c.quadraticCurveTo(164, 40, 156, 10); c.quadraticCurveTo(140, 22, 144, 52); c.fill(); line(c, '#2f6b52', 2, 145, 50, 154, 18); } },
      (c, v) => { oval(c, '#ffe9a8', 206, 34, 12); if (!v) oval(c, '#27406b', 213, 30, 11); line(c, '#7a5230', 4, 210, 12, 210, 64); oval(c, '#ffe9a8', 230, 24, 1.8); oval(c, '#ffe9a8', 190, 54, 1.8); },
      (c, v) => { box(c, GOLD, 30, 134, 22, 6, 2); box(c, GOLD, 38, 128, 6, 8, 1); box(c, IVORY, 36, v ? 112 : 98, 10, v ? 18 : 32, 2); const y = v ? 104 : 90; oval(c, '#ffb84a', 41, y, 4, 8); oval(c, '#fff1b8', 41, y + 2, 2, 4); },
      (c, v) => { arc(c, '#a03440', 3.4, 126, v ? 131 : 116, 9, v ? Math.PI + 0.5 : 0.5, v ? -0.5 : Math.PI - 0.5); for (const d of [-1, 1]) line(c, '#4a2a1c', 2.6, 126 + d * 5, 94, 126 + d * 15, 95.5); oval(c, 'rgba(226,96,74,.3)', 110, 115, 5, 4); oval(c, 'rgba(226,96,74,.3)', 142, 115, 5, 4); },
      (c, v) => { const f = v ? '#4f8fd0' : '#58a94a'; oval(c, f, 210, 108, 13, 19, 0.2); oval(c, f, 206, 88, 10); tri(c, '#3a3a44', 197, 84, 188, 92, 198, 96); oval(c, '#fff', 204, 86, 3.4); oval(c, INK, 204, 86, 1.7); oval(c, '#e8583f', 217, 108, 5, 13, 0.3); line(c, f, 6, 214, 124, 220, 141); line(c, GOLD, 4, 182, 128, 240, 128); },
      (c, v) => { for (const [x, y] of [[26, 170], [42, 160], [58, 172]]) { line(c, '#3f8a4a', 2.4, 42, 196, x, y); bloom(c, v ? '#f0c040' : '#e2604a', x, y, 1.3); } c.fillStyle = '#5a86b0'; c.beginPath(); c.moveTo(30, 188); c.lineTo(54, 188); c.quadraticCurveTo(62, 210, 50, 215); c.lineTo(34, 215); c.quadraticCurveTo(22, 210, 30, 188); c.fill(); },
      (c, v) => { if (v) { arc(c, GOLD, 2.6, 126, 152, 18, 0.3, Math.PI - 0.3); oval(c, GOLD, 126, 174, 6, 7); oval(c, '#a03440', 126, 174, 3); } else for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 8) * (Math.PI - 0.7); oval(c, '#fff', 126 + 19 * Math.cos(a), 153 + 18 * Math.sin(a), 3.3); } },
      (c, v) => { box(c, '#8a5f38', 180, 208, 64, 6, 1); [['#a03440', 24], ['#2f6b8a', 30], ['#d9a82e', 22], ['#5a7a4a', 28]].forEach(([f, h], i) => { if (v && i === 2) { tri(c, String(f), 206, 208, 215, 208, 226, 186, 218, 184); return; } box(c, String(f), 186 + i * 11, 208 - Number(h), 10, Number(h), 1); line(c, 'rgba(255,255,255,.5)', 1.6, 188 + i * 11, 212 - Number(h), 194 + i * 11, 212 - Number(h)); }); },
      (c, v) => { oval(c, '#d8dde6', 42, 268, 30, 7); if (v) { oval(c, '#b8c04a', 42, 259, 9.5, 10); oval(c, '#b8c04a', 43, 247, 6, 8); } else { oval(c, '#c8433a', 37, 256, 10); oval(c, '#c8433a', 44, 256, 10); } line(c, '#5a3a20', 2.4, 42, v ? 240 : 247, 45, v ? 234 : 239); oval(c, '#6fa04a', 61, 262, 5); oval(c, '#6fa04a', 24, 262, 5); },
      (c, v) => { line(c, '#2f6b66', 17, 92, 240, 118, 262); line(c, '#2f6b66', 17, 160, 240, 134, 262); line(c, '#234f4c', 2, 126, 220, 126, 288); oval(c, SKIN, 122, 262, 12, 7, 0.3); oval(c, SKIN, 132, 264, 12, 7, -0.3); if (!v) { oval(c, GOLD, 133, 261, 4.4); oval(c, '#6fd0e8', 133, 260, 2.6); } },
      (c, v) => { cat(c, '#3a3a44', 214, 262); line(c, '#3a3a44', 5, 228, 266, 240, 262, 238, 256); for (const x of [200, 207]) { if (v) { oval(c, '#ffe08a', x, 247, 2.6); oval(c, INK, x, 247, 1, 2.2); } else line(c, '#ffe08a', 1.8, x - 2.6, 247, x + 2.6, 247); } },
    ],
  },
  { // Dorffest im Gebirge
    base: (c) => {
      const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#7ab8d8'); g.addColorStop(1, '#dff0e4'); c.fillStyle = g; c.fillRect(0, 0, PW, 140); tri(c, '#7f8fa6', -30, 140, 42, 14, 110, 140); tri(c, '#94a2b6', 170, 140, 250, 60, 300, 140); c.fillStyle = '#7fae5c'; c.fillRect(0, 128, PW, 160); oval(c, '#8fbc68', 60, 146, 130, 22); c.fillStyle = '#d8c090'; c.beginPath(); c.moveTo(104, 144); c.lineTo(148, 144); c.lineTo(214, 288); c.lineTo(38, 288); c.fill();
      box(c, IVORY, 112, 46, 28, 98, 0); tri(c, '#8a4a3a', 106, 48, 126, 4, 146, 48); box(c, '#efe2c2', 98, 110, 56, 36, 0); tri(c, '#8a4a3a', 92, 112, 104, 92, 148, 92, 160, 112); box(c, IVORY, 112, 72, 28, 40, 0); box(c, '#efdcb8', 14, 108, 52, 40, 0); tri(c, '#b0553a', 6, 110, 40, 86, 74, 110); box(c, '#6b4526', 34, 126, 13, 22, 1);
      line(c, '#7a5230', 7, 212, 146, 212, 112); oval(c, '#4a8a44', 212, 104, 27, 24);
    },
    parts: [
      (c, v) => { tri(c, '#fff', 29, 37, 42, 14, 55, 37, 47, 33, 42, 41, 36, 33); if (v) tri(c, '#fff', 27, 40, 42, 14, 57, 41, 63, 53, 52, 47, 42, 58, 34, 47, 20, 54); },
      (c, v) => { oval(c, '#fff', 126, 58, 10); arc(c, '#5a3a20', 2.6, 126, 58, 10, 0, 7); line(c, INK, 2.4, 126, 58, 126, 51); line(c, INK, 2.4, 126, 58, v ? 119 : 133, 58); line(c, GOLD, 3, 126, 6, 126, 0); },
      (c, v) => { for (let i = 0; i < 5; i++) { c.fillStyle = [v ? '#5a86c0' : '#e2604a', '#ffe9a8'][i % 2]; c.beginPath(); c.ellipse(208, 27, 21 - i * 4.4, 22, 0, 0, 7); c.fill(); } line(c, '#5a3a20', 1.6, 198, 46, 203, 57); line(c, '#5a3a20', 1.6, 218, 46, 213, 57); box(c, '#a9743c', 202, 56, 12, 10, 2); },
      (c, v) => { box(c, '#8a4a3a', 54, 84, 9, 18, 0); if (!v) { oval(c, 'rgba(240,240,245,.85)', 60, 79, 5); oval(c, 'rgba(240,240,245,.7)', 67, 77, 4); } box(c, '#8fc6e0', 18, 118, 11, 12, 1); box(c, '#8fc6e0', 52, 118, 11, 12, 1); },
      (c, v) => { if (v) box(c, '#7a5fb0', 119, 78, 14, 20, 1); else { box(c, '#7a5fb0', 119, 84, 14, 14, 0); oval(c, '#7a5fb0', 126, 84, 7); } box(c, '#6b4526', 118, 124, 16, 20, 1); line(c, '#efe2c2', 1.6, 126, 124, 126, 143); },
      (c, v) => { for (const [x, y] of v ? [[200, 98], [222, 95], [210, 114]] : [[200, 98], [222, 95], [210, 114], [226, 112], [210, 88]]) oval(c, '#e2405a', x, y, 4.4); },
      (c, v) => { oval(c, '#fff', 42, 186, 17, 11); oval(c, '#fff', 30, 180, 8); oval(c, '#fff', 52, 180, 8); for (const x of [33, 50]) line(c, '#3a3a44', 3.4, x, 194, x, 205); oval(c, v ? '#fff' : '#3a3a44', 22, 180, 7, 8); oval(c, v ? INK : '#fff', 20, 178, 1.6); oval(c, '#6b9a4a', 66, 206, 12, 4); },
      (c, v) => { box(c, '#6b4526', 116, 196, 8, 18, 1); box(c, '#6b4526', 128, 196, 8, 18, 1); box(c, '#3f6b3a', 112, 172, 28, 26, 6); oval(c, SKIN, 126, 164, 8, 9); box(c, '#e2604a', 104, 178, 13, 17, 2); box(c, '#e2604a', 135, 178, 13, 17, 2); for (let i = 0; i < 4; i++) box(c, i % 2 ? '#fff' : '#3a3a44', 117 + i * 4.5, 179, 4.5, 15, 0); oval(c, '#3f6b3a', 126, 157, 12, 3); box(c, '#3f6b3a', 119, 148, 14, 9, 4); if (!v) line(c, '#fff', 3.4, 132, 156, 138, 147); else line(c, '#5a3a20', 3, 120, 169, 126, 167, 132, 169); },
      (c, v) => { for (const x of [174, 246]) line(c, '#7a5230', 3.4, x, 160, x, 214); line(c, '#5a3a20', 1.6, 174, 164, 210, 174, 246, 164); ['#e2604a', '#f0c040', '#5aa7e0', '#f0c040', '#e2604a'].forEach((f, i) => { const x = 184 + i * 13, y = 172 - 1.4 * Math.abs(i - 2) ** 1.5; if (v && i === 3) return; tri(c, f, x - 5, y - 2, x + 5, y - 2, x, y + 11); }); oval(c, '#e88aa0', 194, 206, 5); oval(c, '#f0e060', 226, 208, 5); },
      (c, v) => { for (const [x, y] of [[20, 252], [42, 240], [64, 256]]) { line(c, '#3f8a4a', 2.6, x, y, x, y + 24); bloom(c, x === 42 && v ? '#a06fd0' : '#fff', x, y, 1.5); } line(c, '#4a8a44', 3, 10, 284, 14, 274); line(c, '#4a8a44', 3, 76, 284, 73, 274); },
      (c, v) => { box(c, '#8a5f38', 92, 262, 68, 7, 2); line(c, '#8a5f38', 5, 102, 268, 98, 286); line(c, '#8a5f38', 5, 150, 268, 154, 286); if (v) { c.strokeStyle = '#a9642c'; c.lineWidth = 5; c.beginPath(); c.ellipse(119, 249, 7, 9, 0, 0, 7); c.ellipse(133, 249, 7, 9, 0, 0, 7); c.stroke(); } else { box(c, '#f3c9c2', 108, 246, 36, 16, 3); box(c, '#fff4e6', 108, 243, 36, 7, 3); for (const x of [116, 126, 136]) oval(c, '#e2405a', x, 241, 3.4); } },
      (c, v) => { oval(c, SKIN, 218, 250, 8); c.fillStyle = '#b5622c'; c.beginPath(); c.arc(218, 248, 8.6, Math.PI, 0); c.fill(); tri(c, '#5aa7e0', 208, 278, 218, 254, 228, 278); line(c, SKIN, 3.4, 213, 262, 200, 250); line(c, '#5a3a20', 1.4, 200, 250, 192, 238); if (v) tri(c, '#f0c040', 190, 218, 202, 228, 192, 241, 180, 230); else oval(c, '#e2405a', 191, 229, 9, 11); line(c, SKIN, 3.4, 214, 278, 214, 285); line(c, SKIN, 3.4, 222, 278, 222, 285); },
    ],
  },
];
/** Ein Gemälde auf der Fläche 0 0 252 288; cells: Felder in der gefälschten Fassung. */
function paint(c: Ctx, pic: number, cells: readonly number[]): void {
  const p = PICS[pic] ?? PICS[0]; c.save(); c.beginPath(); c.rect(0, 0, PW, PH); c.clip(); c.lineCap = c.lineJoin = 'round'; p.base(c); p.parts.forEach((f, i) => f(c, cells.includes(i)));
  c.fillStyle = 'rgba(214,150,60,.07)'; c.fillRect(0, 0, PW, PH); c.restore();
}
function person(c: Ctx, x: number, y: number, k: number, coat: string, hair: string, skin: string): void { // von hinten, schaut zur Wand
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = coat; c.beginPath(); c.moveTo(-34, 110); c.quadraticCurveTo(-38, 30, 0, 26); c.quadraticCurveTo(38, 30, 34, 110); c.fill(); box(c, skin, -7, 14, 14, 18, 4); oval(c, hair, 0, 0, 20, 23); oval(c, skin, -20, 3, 4, 6); oval(c, skin, 20, 3, 4, 6); c.restore();
}
export function drawFake(c: Ctx, s: FakeShot, t: number, b: number): void {
  const x = s.x, end = s.what === 'end', n = x.found.length, won = end && n === FAKE_N; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#27434a'); g.addColorStop(1, '#3a6068'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 470); for (let i = 0; i < 12; i++) line(c, 'rgba(255,255,255,.05)', 3, 30 + i * 86, -40, 30 + i * 86, 384);
  c.fillStyle = '#e4d8bf'; c.fillRect(-60, 384, 1120, 16); c.fillStyle = '#7a5230'; c.fillRect(-60, 400, 1120, 310); for (let i = 0; i < 9; i++) line(c, 'rgba(40,20,8,.35)', 2, 500 + (i - 4) * 90, 400, 500 + (i - 4) * 250, 700); for (const y of [440, 500, 590]) line(c, 'rgba(40,20,8,.25)', 2, -60, y, 1060, y);
  for (const px of [100, 900]) { box(c, '#c9bda0', px - 24, 300, 48, 100, 2); box(c, IVORY, px - 32, 292, 64, 12, 2); oval(c, '#d8d2c4', px, 262, 17, 21); box(c, '#d8d2c4', px - 9, 278, 18, 15, 3); oval(c, '#c2bbab', px + 4, 266, 3, 5); }
  // Foto links: Abzug mit Klebestreifen; Gemälde rechts: Goldrahmen im Lampenlicht
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16; box(c, '#fbf7ec', LX - 9, PY - 9, PW + 18, PH + 18, 2); box(c, GOLD, RX - 14, PY - 14, PW + 28, PH + 28, 4); c.restore();
  for (const [tx, ty, r] of [[LX - 4, PY - 6, -0.7], [LX + PW + 4, PY - 6, 0.7]] as const) { c.save(); c.translate(tx, ty); c.rotate(r); box(c, 'rgba(240,226,160,.85)', -19, -7, 38, 14, 1); c.restore(); }
  c.strokeStyle = '#f6d98a'; c.lineWidth = 3; c.strokeRect(RX - 11, PY - 11, PW + 22, PH + 22); c.strokeStyle = '#8a6418'; c.strokeRect(RX - 3, PY - 3, PW + 6, PH + 6);
  c.save(); c.translate(LX, PY); paint(c, x.pic, []); c.restore();
  c.save(); if (won) { const u = ease(b, 0.4, 1.3); c.translate(RX + PW / 2, PY); c.scale(Math.max(0.02, Math.abs(1 - 2 * u)), 1); c.translate(-PW / 2, 0); paint(c, x.pic, u > 0.5 ? [] : x.cells); } else { c.translate(RX, PY); paint(c, x.pic, x.cells); } c.restore();
  glow(c, `rgba(255,232,170,${won ? 0.3 + 0.1 * Math.sin(t * 3) : 0.12})`, RX + PW / 2, PY + 60, 210);
  const ring = (i: number, side: number, f: string, k: number): void => { const [a, d, w, h] = fakeSpot(i, side); c.save(); c.translate(a + w / 2, d + h / 2); c.rotate(-0.12); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 37 * k, 31 * k, 0, 0, 7); c.stroke(); c.strokeStyle = f; c.lineWidth = 4.6; c.stroke(); c.restore(); };
  if (!won || b < 0.6) {
    for (const i of x.found) { const k = s.what === 'hit' && s.at === i ? 1 + 0.7 * (1 - ease(b, 0, 0.35)) : 1; ring(i, 0, '#7fe08a', k); ring(i, 1, '#7fe08a', k); }
    if (end) for (const i of x.cells) if (!x.found.includes(i)) for (const d of [0, 1]) ring(i, d, '#ffb84a', 1 + 0.06 * Math.sin(t * 5)); // was übrig blieb, wird aufgelöst
    if (!end) for (const i of x.tried) for (const d of [0, 1]) { const [a, e, w, h] = fakeSpot(i, d), now = s.what === 'oops' && s.at === i, k = now ? 14 + 8 * (1 - ease(b, 0, 0.3)) : 9, X = a + w / 2, Y = e + h / 2; c.globalAlpha = now ? 1 : 0.65; line(c, INK, 9, X - k, Y - k, X + k, Y + k); line(c, INK, 9, X + k, Y - k, X - k, Y + k); line(c, RED, 5, X - k, Y - k, X + k, Y + k); line(c, RED, 5, X + k, Y - k, X - k, Y + k); c.globalAlpha = 1; }
  }
  // Zwischen den Bildern: fünf Punkte für Funde, Herzen für übrige Irrtümer
  if (!end) { for (let i = 0; i < FAKE_N; i++) { oval(c, INK, 500, 118 + i * 24, 8.6); oval(c, i < n ? '#7fe08a' : '#4a646c', 500, 118 + i * 24, 6); } for (let i = 0; i < FAKE_MISS; i++) { const y = 262 + i * 24, on = i < FAKE_MISS - x.miss; c.fillStyle = on ? RED : 'rgba(11,18,32,.55)'; c.beginPath(); c.moveTo(500, y + 8); c.bezierCurveTo(484, y - 3, 492, y - 12, 500, y - 4); c.bezierCurveTo(508, y - 12, 516, y - 3, 500, y + 8); c.fill(); } }
  // Vorn: Absperrung, Direktorin und Besucher
  for (const px of [214, 500, 786]) { box(c, GOLD, px - 4, 404, 8, 62, 3); oval(c, GOLD, px, 402, 8); oval(c, '#8a6418', px, 468, 18, 5); } for (const px of [214, 500]) { c.strokeStyle = '#a03440'; c.lineWidth = 8; c.beginPath(); c.moveTo(px, 414); c.quadraticCurveTo(px + 143, 462, px + 286, 414); c.stroke(); }
  const hop = (i: number): number => (won && b > 1 ? 10 * Math.abs(Math.sin(t * 5 + i)) : 0), who: readonly (readonly [number, string, string, string])[] = [[300, '#6b3f5c', '#d8dde6', SKIN], [404, '#33466b', '#3a2a22', '#8a5a3c'], [600, '#3f6b5c', '#b5622c', '#f0c9a4'], [706, '#8a5a34', '#15161c', '#d9a274']];
  who.forEach(([px, coat, hair, skin], i) => { person(c, px, 478 - hop(i), 0.95, coat, hair, skin); if (won && b > 1) for (const d of [-1, 1]) line(c, coat, 12, px + d * 28, 520 - hop(i), px + d * 40, 462 - hop(i)); });
  if (won && b > 1) for (let i = 0; i < 26; i++) { const u = (t * 0.3 + i / 26) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - u)); c.translate(210 + ((i * 97) % 580) + 12 * Math.sin(t * 3 + i), 50 + 420 * u); c.rotate(t * 3 + i); box(c, ['#ffd36b', '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
  c.restore();
}
export function fakeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.fake!, run = x.found.length + x.miss > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('gallery', 'play:fake')}<b>${esc(t('fak_t'))}</b><p>${esc(t('fak_in'))}</p><div class="aims"><button data-a="film" data-v="${FAKE_FILM}">${c.icon('Eye')}<span>${esc(t(run ? 'fak_on' : 'fak_go'))}<small>${esc(t('fak_go_s', { a: FAKE_STAB[FAKE_N], n: FAKE_N }))}</small></span></button></div>${run ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'fake', at: -1 }))}">${esc(t('fak_no'))}</button>`}<small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
