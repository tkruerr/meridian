// Testgelände: Der eigene Entwurf dreht seine Runden (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import type { ForgeKind } from '../sim';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const FORGE_FILM = 16; // Platz in FILMS (main.ts)
export interface ProvingShot { unit: ForgeKind; what: 'idle' | 'run' | 'boom'; lap: number }
const INK = '#0b1220', STEEL = '#5d6b52', DARK = '#3b4636', LIGHT = '#7f8f6e', SKIN = '#e8b98c', FLOOR = 366;

function engineer(c: Ctx, x: number, y: number, t: number, sad: boolean): void {
  c.save(); c.translate(x, y); oval(c, 'rgba(0,0,0,.25)', 0, 0, 24, 5); line(c, '#2f3b52', 11, -7, -30, -7, -4); line(c, '#2f3b52', 11, 7, -30, 7, -4); box(c, '#f1f3f5', -20, -88, 40, 64, 9); line(c, '#c9d0d8', 2, 0, -80, 0, -28); oval(c, SKIN, 0, -104, 18, 19);
  c.fillStyle = '#8a8f98'; c.beginPath(); c.arc(0, -108, 19, Math.PI, 0); c.fill(); for (const d of [-6, 7]) { oval(c, '#fff', d, -104, 5.4); c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(d, -104, 6, 0, 7); c.stroke(); oval(c, INK, d + 1.6, -103, 2); }
  c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); if (sad) c.arc(1, -88, 5, Math.PI + 0.4, -0.4); else c.arc(1, -96, 6, 0.4, Math.PI - 0.4); c.stroke();
  const w = sad ? 0 : Math.sin(t * 5) * 7; line(c, '#f1f3f5', 11, 16, -74, 30, -62, 34, -80 + w); oval(c, SKIN, 34, -84 + w, 6); line(c, '#f1f3f5', 11, -14, -72, -22, -54, -6, -48); box(c, '#a9763f', -16, -66, 26, 32, 3); box(c, '#fff', -13, -61, 20, 24, 1); for (let i = 0; i < 3; i++) line(c, '#7c8796', 1.6, -10, -55 + i * 6, 3, -55 + i * 6); c.restore();
}
const puff = (c: Ctx, x: number, y: number, r: number, a: number, col = '214,205,186'): void => { if (a > 0) oval(c, `rgba(${col},${a})`, x, y, r); };
/** Geländehöhe an der Stelle x der laufenden Strecke. */
const hill = (x: number, k: number): number => k * (13 * Math.sin(x * 0.0125) + 6 * Math.sin(x * 0.031 + 1));

const DRAW: Record<ForgeKind, (c: Ctx, t: number, go: number, broke: number) => void> = {
  tank: (c, t, go, broke) => {
    box(c, DARK, -98, -36, 196, 36, 18); for (let i = 0; i < 5; i++) { if (broke && i === 4) continue; const x = -74 + i * 37; oval(c, INK, x, -17, 16); oval(c, '#8b96a4', x, -17, 11); const a = t * 9 * go; line(c, INK, 3, x - 8 * Math.cos(a), -17 - 8 * Math.sin(a), x + 8 * Math.cos(a), -17 + 8 * Math.sin(a)); }
    for (let i = 0; i < 12; i++) line(c, INK, 3, -88 + ((i * 16 + t * 90 * go) % 184), -38, -84 + ((i * 16 + t * 90 * go) % 184), -34);
    c.fillStyle = STEEL; c.beginPath(); c.moveTo(-104, -38); c.lineTo(-88, -66); c.lineTo(76, -66); c.lineTo(106, -38); c.fill(); c.fillStyle = LIGHT; c.fillRect(-88, -67, 164, 5); box(c, STEEL, -48, -104, 92, 40, 13); box(c, LIGHT, -40, -105, 72, 6, 3); line(c, DARK, 13, 42, -86, 138, -91 - 3 * go * Math.sin(t * 8)); box(c, INK, 130, -99, 16, 16, 3); box(c, DARK, -24, -114, 34, 11, 4); line(c, INK, 2, -38, -104, -46, -152); oval(c, '#fff', 0, -84, 12); oval(c, '#d9483a', 0, -84, 7);
  },
  art: (c, t, go, broke) => {
    const k = go ? Math.max(0, 1 - ((t * 0.8) % 1) * 3) : 0; line(c, DARK, 11, -10, -30, -96, -2); line(c, DARK, 11, 4, -30, -78, 2); c.save(); c.translate(-26 * k, 6 * k); c.rotate(broke ? 0.12 : -0.42); box(c, STEEL, -36, -56, 172, 22, 7); box(c, LIGHT, -36, -57, 172, 6, 3); box(c, INK, 130, -59, 20, 28, 4); box(c, DARK, -56, -62, 34, 34, 5); c.restore();
    c.fillStyle = STEEL; c.beginPath(); c.moveTo(22, -104); c.lineTo(46, -98); c.lineTo(42, -18); c.lineTo(12, -18); c.fill(); if (!broke) { oval(c, INK, 6, -26, 29); oval(c, '#8b96a4', 6, -26, 21); for (let i = 0; i < 4; i++) line(c, INK, 4, 6 - 20 * Math.cos(i * 0.785), -26 - 20 * Math.sin(i * 0.785), 6 + 20 * Math.cos(i * 0.785), -26 + 20 * Math.sin(i * 0.785)); oval(c, INK, 6, -26, 6); }
    if (k > 0.2) { glow(c, `rgba(255,196,90,${k})`, 138, -122, 80); oval(c, '#fff1c4', 138, -122, 15 * k); }
  },
  inf: (c, t, go, broke) => {
    const a = Math.sin(t * 9) * go, b = go ? Math.abs(Math.cos(t * 9)) * 9 : 0; c.translate(0, -b); line(c, '#4b5a3a', 17, -4, -52, -4 + 22 * a, -28, -8 + 34 * a - 10 * go * (a < 0 ? 1 : 0), -4); line(c, '#5d6e48', 17, 6, -52, 6 - 22 * a, -28, 4 - 34 * a - 10 * go * (a > 0 ? 1 : 0), -4);
    box(c, '#5d6e48', -26, -116, 50, 70, 14); box(c, '#3a472d', -42, -110, 20, 44, 7); oval(c, SKIN, 6, -134, 21, 22); oval(c, '#4b5a3a', 3, -144, 27, 18); box(c, '#3a472d', -26, -143, 60, 7, 3); for (const d of [6, 18]) { oval(c, '#fff', d, -132, 4.4, 5); oval(c, INK, d + 1.6, -131, 2.3); }
    c.save(); c.translate(14, -88); c.rotate(-0.16 + 0.05 * a); box(c, '#7a4a2c', -40, -8, 56, 15, 4); box(c, '#39424e', 8, -8, 66, 10, 3); if (!broke) { line(c, '#39424e', 5, 72, -4, 112, -4); box(c, '#39424e', 12, -20, 34, 8, 3); box(c, '#2b333e', 24, 2, 11, 25, 3); } c.restore(); line(c, '#5d6e48', 13, -8, -98, 12, -76, 30, -86); oval(c, SKIN, 32, -88, 7);
  },
  fleet: (c, t, go, broke) => {
    c.fillStyle = '#6f7f92'; c.beginPath(); c.moveTo(-150, -46); c.lineTo(160, -56); c.lineTo(122, 12); c.lineTo(-126, 12); c.fill(); c.fillStyle = '#b8453a'; c.beginPath(); c.moveTo(-134, -4); c.lineTo(132, -4); c.lineTo(122, 12); c.lineTo(-126, 12); c.fill(); c.fillStyle = '#93a3b6'; c.beginPath(); c.moveTo(-150, -46); c.lineTo(160, -56); c.lineTo(157, -50); c.lineTo(-149, -40); c.fill();
    box(c, '#8595a8', -56, -92, 100, 46, 5); box(c, '#a5b4c5', -34, -122, 58, 32, 5); for (let i = 0; i < 4; i++) box(c, '#ffe6a0', -28 + i * 13, -114, 8, 9, 1); for (const x of [-70, -98]) { box(c, '#55647a', x, -100, 20, 56, 3); box(c, '#d9483a', x, -90, 20, 9, 0); }
    line(c, '#39424e', 4, -4, -122, -4, -162); box(c, '#6f7f92', 62, -74, 38, 22, 6); if (!broke) line(c, '#39424e', 8, 94, -66, 134, -78); for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; puff(c, -74 - 60 * q * (0.4 + go), -106 - 40 * q, 9 + 18 * q, 0.45 * (1 - q), '70,76,90'); }
  },
};
const MARK: Record<ForgeKind, string> = { tank: '#c8553d', art: '#c8553d', inf: '#c8553d', fleet: '#e6b93f' };

export function drawProving(c: Ctx, s: ProvingShot, t: number, b: number): void {
  const sea = s.unit === 'fleet', gun = s.unit === 'art', run = s.what === 'run' ? 1 - ease(b, 3.4, 4.2) : s.what === 'boom' ? 1 - ease(b, 1, 1.5) : 0, broke = s.what === 'boom' && b > 1.2 ? b - 1.2 : 0;
  // Zurückgelegter Weg: fährt an, wenn die Runde läuft, und steht sonst
  const way = s.what === 'idle' ? 0 : 430 * Math.min(b, s.what === 'boom' ? 1.35 : 3.9) - 180 * (1 - Math.exp(-b * 2)), rough = 1 + s.lap * 0.35, moved = gun ? 0 : way;
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#6fb0d8'); g.addColorStop(1, '#f2e4c0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 760);
  oval(c, 'rgba(255,250,225,.95)', 800, 80, 32); for (let i = 0; i < 5; i++) { const x = ((i * 270 - moved * 0.08 + t * 5) % 1350 + 1350) % 1350 - 170; for (const [dx, dy, r] of [[0, 0, 30], [32, 6, 24], [-32, 8, 22]]) oval(c, 'rgba(255,255,255,.75)', x + dx, 74 + (i % 3) * 32 + dy, r, r * 0.62); }
  c.fillStyle = '#8fae92'; c.beginPath(); c.moveTo(-60, 700); for (let x = -60; x <= 1060; x += 20) c.lineTo(x, 258 - 26 * Math.sin((x + moved * 0.2) * 0.008) - 10 * Math.sin((x + moved * 0.2) * 0.023)); c.lineTo(1060, 700); c.fill();
  for (let i = 0; i < 4; i++) { const x = ((i * 330 - moved * 0.35) % 1320 + 1320) % 1320 - 160; box(c, '#7c8797', x, 232, 96, 66, 3); c.fillStyle = '#5e6877'; c.beginPath(); c.arc(x + 48, 234, 50, Math.PI, 0); c.fill(); box(c, '#3d4653', x + 26, 252, 44, 46, 2); }
  const y = (x: number): number => (sea ? FLOOR - 26 + 8 * rough * Math.sin((x + moved) * 0.02 + t * 1.8) : FLOOR + hill(x + moved, gun ? 0 : rough));
  c.fillStyle = sea ? '#4c86a5' : '#c2a76f'; c.beginPath(); c.moveTo(-60, 700); for (let x = -60; x <= 1060; x += 12) c.lineTo(x, (sea ? y(x) - 16 : y(x) - 12)); c.lineTo(1060, 700); c.fill();
  // Markierungen am Weg
  for (let i = 0; i < 6; i++) { const x = ((i * 230 - moved) % 1380 + 1380) % 1380 - 180, q = y(x); if (gun) continue; if (sea) { oval(c, MARK.fleet, x, q - 18, 14, 17); box(c, '#fff', x - 14, q - 22, 28, 6, 0); } else { line(c, '#f4ead2', 5, x, q - 10, x, q - 66); c.fillStyle = MARK[s.unit]; c.beginPath(); c.moveTo(x, q - 66); c.lineTo(x + 32, q - 56 + 3 * Math.sin(t * 5 + i)); c.lineTo(x, q - 46); c.fill(); } }
  if (gun) { for (const [x, r] of [[640, 30], [735, 26], [860, 24]]) { line(c, '#8a6434', 6, x, FLOOR - 4, x, 280); for (const [k, col] of [[1, '#f4ead2'], [0.68, '#d9483a'], [0.34, '#f4ead2']] as const) oval(c, col, x, 276, r * k); } if (run) { const q = (t * 0.8) % 1; if (q > 0.05 && q < 0.5) { const e = (q - 0.05) / 0.45; oval(c, INK, 560 + 80 * e, 236 + 40 * e - 80 * e * (1 - e), 8); } if (q >= 0.5) { const e = (q - 0.5) * 2; for (let i = 0; i < 6; i++) puff(c, 640 + 40 * e * Math.cos(i), 276 + 34 * e * Math.sin(i), 12 + 18 * e, 0.8 * (1 - e)); } } }
  const X = gun ? 440 : 500, tilt = gun ? 0 : Math.atan2(y(X + 60) - y(X - 60), 120), hop = run && !sea && !gun ? Math.max(0, Math.sin(b * 5.2)) * 7 * rough : 0;
  if (!run && s.what !== 'run' || (s.what === 'run' && b > 4)) { if (sea) { box(c, '#8a6434', 290, 344, 104, 12, 3); for (const q of [302, 376]) box(c, '#6b4528', q, 350, 11, 90, 2); } engineer(c, 344, sea ? 344 : y(344) - 6, t, !!broke); }
  if (run && !gun) for (let i = 0; i < 9; i++) { const q = (t * 1.3 + i / 9) % 1; puff(c, X - (sea ? 130 : 96) - 130 * q, y(X - 100) - 14 - 30 * q * (i % 3), 9 + 24 * q, 0.7 * (1 - q), sea ? '240,248,252' : undefined); }
  c.save(); c.translate(X, y(X) - (sea ? 2 : 8) - hop); c.rotate(tilt * (s.unit === 'inf' ? 0.35 : 1) + (broke ? 0.07 * Math.min(1, broke * 3) * (sea ? -2 : 1) : 0)); c.save(); DRAW[s.unit](c, s.what === 'idle' || broke ? 0 : t, run, broke); c.restore(); c.restore();
  if (sea) { c.fillStyle = 'rgba(76,134,165,.88)'; c.beginPath(); c.moveTo(-60, 700); for (let x = -60; x <= 1060; x += 12) c.lineTo(x, y(x) + 2); c.lineTo(1060, 700); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); for (let x = -60; x <= 1060; x += 12) c.lineTo(x, y(x) + 2); c.stroke(); }
  if (broke) {
    const f = Math.max(0, 1 - broke * 2.2); if (f) { glow(c, `rgba(255,190,90,${f})`, X + 30, 300, 170); }
    for (let i = 0; i < 10; i++) { const q = (broke * 0.45 + i / 10) % 1; if (broke * 0.45 + i / 10 >= 0.5) puff(c, X + (s.unit === 'inf' ? 92 : 26) + 30 * Math.sin(i * 3 + broke) * q, 296 - 170 * q, 14 + 42 * q, 0.6 * (1 - q), i % 2 ? '58,62,70' : '92,96,104'); }
    const roll = 190 * ease(broke, 0, 2.2), wx = X + 90 + roll * 0.55, wy = (sea ? y(wx) - 8 : y(wx) - 28) - Math.abs(Math.sin(broke * 5)) * 44 * Math.max(0, 1 - broke * 0.55); // ein Teil macht sich selbstständig
    if (sea) { oval(c, '#f4ead2', wx, wy, 21); oval(c, '#d9483a', wx, wy, 21, 7); oval(c, '#4c86a5', wx, wy, 10); } else if (s.unit === 'inf') { c.save(); c.translate(wx, wy); c.rotate(roll / 14); box(c, '#39424e', -30, -5, 60, 9, 3); box(c, INK, 22, -7, 10, 13, 2); c.restore(); } else { oval(c, INK, wx, wy, 20); oval(c, '#8b96a4', wx, wy, 13); const a = roll / 20; line(c, INK, 4, wx - 11 * Math.cos(a), wy - 11 * Math.sin(a), wx + 11 * Math.cos(a), wy + 11 * Math.sin(a)); }
  }
  c.restore();
}
