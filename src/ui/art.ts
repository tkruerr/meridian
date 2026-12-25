// Kleine Bilder für die Fenster: Truppen, Fernwaffen und Weltwunder, gezeichnet aus denselben Silhouetten wie der Startbildschirm.
// Jedes Bild entsteht beim ersten Zeigen und bleibt dann als Daten-URL im Speicher.

import { at, blob, hedgehog, howitzer, jet, limb, poly, Scene, soldier, tank, warship, type Ctx, type SceneKind } from '../render/scenes';

const W = 132, H = 84, INK = '#0c1423', RIM = 'rgba(255,214,150,.6)', GOLD = '#e6b93f', IVORY = '#f4efe3';
type Sky = [string, string, string];
const DUSK: Sky = ['#2c3454', '#a9583f', '#f3bd6b'], SEA: Sky = ['#12344a', '#3a7083', '#b9d3cd'], NIGHT: Sky = ['#0d0f20', '#5a2838', '#d9603c'], DAY: Sky = ['#2f5f80', '#86adb4', '#f2e2b6'], SPACE: Sky = ['#050a16', '#0c1a34', '#1d3a63'];

function sky(c: Ctx, s: Sky, sun = true, x = 92, y = 50, r = 26): void {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s[0]); g.addColorStop(0.6, s[1]); g.addColorStop(1, s[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (sun) { blob(c, '#ffe7b0', x, y, r * 2.2, 0.5); c.fillStyle = 'rgba(255,240,205,.92)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(110,60,30,.28)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, r * 0.45, r, 0, 0, 7); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); }
}
const ground = (c: Ctx, y: number, col = INK) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 4) c.lineTo(x, y + Math.sin(x * 0.06) * 1.8 + Math.sin(x * 0.19) * 0.7); c.lineTo(W, H); c.fill(); };
const water = (c: Ctx, y: number, a: string, b: string) => { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, W, H - y); };
const stars = (c: Ctx) => { for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(244,239,227,${0.25 + ((i * 37) % 60) / 90})`; c.fillRect((i * 53.7) % W, (i * 31.3) % H, i % 7 ? 0.8 : 1.5, i % 7 ? 0.8 : 1.5); } };

const ART: Record<string, (c: Ctx) => void> = {
  inf(c) { sky(c, DUSK); ground(c, 74); for (const [x, p, s] of [[34, 0, 0.9], [66, 0, 2.3], [98, 1, 0]]) at(c, x, 76, 0.86, () => soldier(c, INK, s, p)); },
  mtn(c) { sky(c, DAY, true, 98, 30, 17); c.fillStyle = '#5f7f8d'; poly(c, 0, 84, 0, 52, 26, 22, 48, 48, 74, 10, 108, 52, 132, 36, 132, 84); c.fillStyle = IVORY; poly(c, 74, 10, 63, 26, 71, 24, 76, 30, 82, 23, 87, 26); poly(c, 26, 22, 18, 32, 25, 31, 30, 34, 34, 31); c.fillStyle = INK; poly(c, 0, 84, 0, 80, 60, 70, 100, 56, 132, 48, 132, 84); at(c, 62, 71, 0.72, () => soldier(c, INK, 1.2, 0)); at(c, 100, 58, 0.72, () => soldier(c, INK, 2.2, 2, 1)); },
  art(c) { sky(c, DUSK, true, 60, 56, 27); ground(c, 74); at(c, 50, 76, 1.02, () => howitzer(c, INK, RIM, 0)); c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', 122, 5, 24, 0.8); blob(c, '#ffe7b0', 122, 5, 11, 1); c.globalCompositeOperation = 'source-over'; at(c, 22, 76, 0.62, () => soldier(c, INK, 0.5, 1)); },
  tank(c) { sky(c, DUSK, true, 48, 50, 28); ground(c, 74); at(c, 116, 74, 0.42, () => hedgehog(c, INK)); at(c, 54, 77, 0.94, () => tank(c, INK, RIM)); },
  fleet(c) { sky(c, SEA, true, 94, 44, 24); water(c, 62, '#2a5a6b', '#06131d'); at(c, 64, 66, 0.42, () => warship(c, INK, RIM)); water(c, 68, '#0f3040', '#04101a'); },
  air(c) { sky(c, NIGHT, true, 34, 56, 22); for (const [x, y, s] of [[78, 32, 0.85], [44, 18, 0.5], [40, 48, 0.5]]) { c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a45', x - 48 * s, y, 11 * s, 1); c.globalCompositeOperation = 'source-over'; at(c, x, y, s, () => jet(c, INK), false, -0.08); } ground(c, 78); },
  missile(c) { sky(c, NIGHT, false); for (let i = 0; i < 12; i++) blob(c, '#e9d3b8', 30 + i * 3.1, 80 - i * 4.2, 13 - i * 0.7, 0.34); c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a45', 67, 32, 18, 1); c.globalCompositeOperation = 'source-over'; at(c, 82, 16, 1, () => { c.fillStyle = INK; poly(c, -20, -4, 14, -4, 24, 0, 14, 4, -20, 4); poly(c, -20, -4, -27, -11, -14, -4); poly(c, -20, 4, -27, 11, -14, 4); c.fillStyle = '#ee5a3c'; c.fillRect(6, -4, 4, 8); }, false, -0.9); ground(c, 77); },
  nuke(c) { sky(c, ['#1a0f1c', '#7a2f2a', '#f5a44e'], false); blob(c, '#ffe7b0', 66, 62, 60, 0.8); for (let i = 0; i < 9; i++) blob(c, '#b84a2c', 66 + (i % 2 ? 1 : -1) * i * 0.8, 72 - i * 4.6, 11 - Math.abs(4 - i) * 0.9, 0.75); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.28; blob(c, i % 2 ? '#d9603c' : '#f2a65a', 66 + Math.cos(a) * 23, 25 + Math.sin(a) * 9, 14, 0.85); } blob(c, '#fff0c8', 66, 22, 18, 0.8); blob(c, '#e9b07a', 66, 76, 46, 0.35); ground(c, 77); },

  expo(c) { sky(c, DAY, true, 24, 28, 12); ground(c, 74, '#274a4c'); c.strokeStyle = '#17324a'; c.lineWidth = 1.3; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(76, 72, Math.abs(i) * 9.4, 48, 0, Math.PI, 2 * Math.PI); c.stroke(); } for (const y of [36, 46, 57]) { const q = 37.6 * Math.sqrt(1 - ((72 - y) / 48) ** 2); limb(c, 1.1, 76 - q, y, 76 + q, y); } c.fillStyle = 'rgba(244,239,227,.35)'; c.beginPath(); c.ellipse(76, 72, 37.6, 48, 0, Math.PI, 2 * Math.PI); c.fill(); for (const [x, k] of [[12, '#ee5a3c'], [22, GOLD], [32, IVORY]] as const) { c.strokeStyle = '#17324a'; limb(c, 1, x, 75, x, 46); c.fillStyle = k; poly(c, x, 46, x + 8, 49, x, 53); } },
  canal(c) { sky(c, DAY, true, 102, 26, 11); c.fillStyle = '#5b7b68'; c.fillRect(0, 46, W, 40); c.fillStyle = '#2d6f86'; poly(c, 58, 46, 74, 46, 122, 84, 10, 84); c.fillStyle = '#22404d'; poly(c, 58, 46, 10, 84, 0, 84, 0, 78, 52, 46); poly(c, 74, 46, 122, 84, 132, 84, 132, 78, 80, 46); at(c, 66, 72, 0.86, () => { c.fillStyle = INK; poly(c, -20, -4, 20, -4, 15, 10, -15, 10); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ee5a3c', GOLD, '#8fd3a2', IVORY][i]; c.fillRect(-16 + i * 8, -13, 7, 9); c.fillStyle = [GOLD, IVORY, '#ee5a3c', '#7fb2c9'][i]; c.fillRect(-16 + i * 8, -22, 7, 8.4); } }); },
  seedvault(c) { sky(c, ['#0c1830', '#25506b', '#a7cbd0'], false); for (let i = 0; i < 12; i++) blob(c, '#7be0b4', 10 + i * 11, 18 + Math.sin(i * 0.8) * 7, 13, 0.35); c.fillStyle = '#dfe9ec'; poly(c, 0, 84, 0, 58, 40, 40, 84, 52, 132, 34, 132, 84); c.fillStyle = '#22364f'; poly(c, 54, 78, 54, 30, 78, 26, 82, 78); c.fillStyle = '#7be0d8'; poly(c, 58, 44, 58, 34, 75, 31, 76, 44); c.fillStyle = GOLD; c.fillRect(63, 56, 10, 22); blob(c, '#f3d37b', 68, 68, 18, 0.5); },
  memorial(c) { sky(c, DAY, true, 66, 46, 28); ground(c, 74, '#14283a'); c.fillStyle = '#14283a'; c.fillRect(44, 68, 44, 8); c.fillRect(50, 62, 32, 7); poly(c, 62, 62, 64, 18, 66, 12, 68, 18, 70, 62); c.fillStyle = IVORY; at(c, 90, 26, 0.9, () => { poly(c, -12, 2, -2, -1, 4, -12, 8, -2, 15, -3, 8, 4, -2, 6); }); at(c, 36, 34, 0.65, () => { poly(c, -12, 2, -2, -1, 4, -12, 8, -2, 15, -3, 8, 4, -2, 6); }); },
  accelerator(c) { sky(c, SPACE, false); c.lineWidth = 7; c.strokeStyle = '#22405f'; c.beginPath(); c.ellipse(66, 44, 48, 25, 0, 0, 7); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#7fd4ff'; c.beginPath(); c.ellipse(66, 44, 48, 25, 0, 0, 7); c.stroke(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i * 0.449; c.strokeStyle = i % 3 ? 'rgba(255,214,120,.8)' : 'rgba(127,212,255,.8)'; limb(c, 0.9, 66, 44, 66 + Math.cos(a) * (16 + (i % 4) * 6), 44 + Math.sin(a) * (10 + (i % 3) * 5)); } blob(c, '#ffe7b0', 66, 44, 20, 1); c.globalCompositeOperation = 'source-over'; },
  skycity(c) { sky(c, DUSK, true, 34, 34, 15); c.fillStyle = '#5b3a4b'; for (let i = 0; i < 15; i++) c.fillRect(i * 9.2, 62 - ((i * 7) % 5) * 4, 8, 40); c.fillStyle = INK; poly(c, 72, 84, 75, 40, 79, 10, 80, 2, 81, 10, 85, 40, 88, 84); poly(c, 88, 84, 90, 34, 96, 28, 102, 34, 104, 84); poly(c, 54, 84, 55, 46, 64, 40, 69, 46, 70, 84); c.fillRect(64, 50, 32, 3); c.fillStyle = GOLD; for (let i = 0; i < 34; i++) c.fillRect([58, 64, 78, 82, 93, 99][i % 6], 38 + ((i * 5) % 44), 1.7, 2.2); },
  dome(c) { sky(c, NIGHT, false); ground(c, 74); at(c, 66, 74, 1, () => { c.fillStyle = INK; for (const [x, w, h] of [[-26, 10, 16], [-14, 9, 24], [-3, 12, 18], [11, 9, 28], [22, 9, 14]]) c.fillRect(x, -h, w, h); }); const g = c.createRadialGradient(66, 74, 28, 66, 74, 56); g.addColorStop(0, 'rgba(127,212,255,0)'); g.addColorStop(1, 'rgba(127,212,255,.42)'); c.fillStyle = g; c.beginPath(); c.arc(66, 74, 54, Math.PI, 0); c.fill(); c.strokeStyle = '#a8e2ff'; c.lineWidth = 1.5; c.beginPath(); c.arc(66, 74, 54, Math.PI, 0); c.stroke(); for (const [x, y] of [[29, 34], [100, 31]]) { c.strokeStyle = 'rgba(255,200,140,.7)'; limb(c, 1.4, x + (x < 60 ? -20 : 20), y - 28, x, y); blob(c, '#ffb050', x, y, 13, 1); } },
  telescope(c) { sky(c, SPACE, false); stars(c); c.fillStyle = '#2d6f86'; c.beginPath(); c.arc(16, 96, 46, 0, 7); c.fill(); c.strokeStyle = '#8fd0dc'; c.lineWidth = 1.4; c.beginPath(); c.arc(16, 96, 46.6, 0, 7); c.stroke(); at(c, 80, 40, 1, () => { c.fillStyle = '#8fa3b8'; poly(c, -34, 20, 34, 20, 24, 27, -24, 27); c.strokeStyle = '#8fa3b8'; limb(c, 1.2, -16, 14, 0, -24, 16, 14); c.fillStyle = GOLD; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { if (Math.abs(q + r) > 2 || (!q && !r)) continue; const x = (q + r / 2) * 9.4, y = r * 8.1; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + 4.9 * Math.cos(k * 1.047 + 0.524), y + 4.9 * Math.sin(k * 1.047 + 0.524)); c.fill(); } }, false, -0.35); },
};

const cache = new Map<string, string>();
function make(key: string, w: number, h: number, k: number, draw: (c: Ctx) => void): string {
  let url = cache.get(key);
  if (!url) {
    const cv = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }), c = cv.getContext('2d')!;
    c.scale(k, k); c.lineCap = 'round'; draw(c);
    cache.set(key, (url = cv.toDataURL('image/webp', 0.86)));
  }
  return url;
}
/** Bild zu einer Gattung, Waffe oder einem Weltwunder; leer, wenn es keines gibt. */
export const artHtml = (id: string): string => (ART[id] ? `<img class="art" alt="" src="${make(id, W, H, 2, ART[id])}">` : '');
/** Standbild einer großen Szene für Dialoge (Ergebnis, Niederlage). */
export const sceneHtml = (kind: SceneKind, t = 6.3): string => `<img class="scene" alt="" src="${make(`${kind}${t}`, 600, 230, 1.5, (c) => new Scene(kind, 600, 230, 1.5, 0.62, 0.74).draw(c, t))}">`;
