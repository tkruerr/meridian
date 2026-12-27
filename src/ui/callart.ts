// Anrufe aus dem Ausland: was Ja, Nein und Feilschen bringt, je Anliegen ein Bild. s.own ist dein Land, s.foe das andere.
// Maße und Hilfen wie in dealart.ts.

import { boss } from './cheek';
import { coin, envoy } from './climb';
import { cloud, crate, pole, say, scroll, tank, type Draw } from './dealart';
import { town, troop } from './frontart';
import { cat, folk, hop, lawn, out, poly, wall } from './intern';
import { party, print, sky } from './newsroom';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const RED = { coat: '#9c5450', hat: '#6c3438' } as const, GREEN = { coat: '#5c7c4c', hat: '#4c6440' } as const;
const phone = (c: Ctx, x: number, y: number, off: boolean, t: number): void => { poly(c, '#c83848', x - 15, y, x - 9, y - 13, x + 9, y - 13, x + 15, y); oval(c, '#ffe8d8', x, y - 6, 4.6, 4.6); c.save(); c.translate(x, y - (off ? 24 + Math.sin(t * 8) : 16)); if (off) c.rotate(-0.3); box(c, '#e8505c', -16, -4, 32, 6, 3); for (const d of [-12, 12]) box(c, '#e8505c', d - 5, -4, 10, 10, 3); c.restore(); };
const shake = (c: Ctx, t: number): void => { const y = 83 + 1.6 * Math.sin(t * 6); line(c, '#34508c', 5, 118, 76, 136, y); line(c, '#2c4438', 5, 164, 76, 146, y); oval(c, '#f0c8a0', 141, y, 7, 5); };
const bang = (c: Ctx, x: number, y: number, r: number): void => { for (const [f, k] of [['#ff8a3c', 1], ['#ffe07c', 0.6]] as const) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.3927, q = r * k * (i % 2 ? 0.5 : 1); c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); } };
const flower = (c: Ctx, x: number, y: number, f: string): void => { line(c, '#4c9c4c', 1.6, x, y, x, y - 12); for (let i = 0; i < 5; i++) oval(c, f, x + 3.4 * Math.cos(i * 1.257), y - 14 + 3.4 * Math.sin(i * 1.257), 2.4, 2.4); oval(c, '#ffe07c', x, y - 14, 2, 2); };

export const CALL_ART: Record<string, Draw> = {
  'call:peace_yes': (c, t) => { sky(c, t); lawn(c); c.save(); c.globalAlpha = 0.35; tank(c, 188, 104, 0.7); c.restore(); tank(c, 146, 119, 0.9); for (let i = 0; i < 4; i++) flower(c, 130 + i * 11, 95 - (i % 2) * 3, ['#ff7a9a', '#ffd45e', '#ffffff', '#b88cf0'][i]); folk(c, 98, 119, 0.68, 1, { ...GREEN, up: 0.95 }); folk(c, 192, 120, 0.68, 2, { ...RED, up: 0.95 }); },
  'call:peace_no': (c, t) => { box(c, '#6c5c70', -20, -20, 320, 300, 0); cloud(c, 100, 26, 1.2); cloud(c, 176, 20, 1.4); lawn(c, true); tank(c, 98, 118, 0.7); tank(c, 186, 118, 0.7, '#8c5450', true); const u = (t * 0.7) % 1; if (u < 0.5) bang(c, 142, 74, 10 + 20 * u); else for (let i = 0; i < 4; i++) oval(c, `rgba(220,214,224,${1.6 - 1.6 * u})`, 142 + (i - 1.5) * 9, 74 - 14 * u, 9, 8); },
  'call:ally_yes': (c, t, s, T) => { sky(c, t); lawn(c); pole(c, T, s.own, 90, 106, 76, 26); pole(c, T, s.foe, 166, 106, 76, 26); boss(c, 112, 119, 0.76, 0.3); envoy(c, 172, 119, 0.76, 0.3); shake(c, t); party(c, t); },
  'call:ally_no': (c, t) => { sky(c, t); lawn(c); boss(c, 106, 119, 0.76, 0); envoy(c, 184, 119, 0.7, 0); c.setLineDash([5, 5]); line(c, '#8a5438', 2, 144, 36, 144, 122); c.setLineDash([]); cat(c, 144, 120, t); },
  'call:threat_yes': (c, t) => { wall(c, '#7c4c64', '#86566e', '#4c3044'); envoy(c, 176, 119, 0.92, 0.9); boss(c, 104, 119, 0.62, 0.2); box(c, '#fffaf0', 126, 78 + Math.sin(t * 3), 22, 15, 1); crate(c, 128, 119, 18); print(c, say('BRAV!', 'GOOD!'), 112, 56, 46, 12, undefined, '#ffd45e'); },
  'call:threat_no': (c, t) => { wall(c, '#5c6c9c', '#6676a6', '#5c4448'); boss(c, 108, 119, 0.84, 0.85); phone(c, 158, 104, true, t); box(c, '#a86c3c', 132, 104, 60, 6, 1); for (const x of [138, 186]) line(c, '#8a5438', 4, x, 110, x, 122); print(c, say('TUUT TUUT', 'BEEP BEEP'), 160, 62 + Math.sin(t * 6), 64, 11, undefined, '#ffd45e'); },
  'call:help_yes': (c, t, s, T) => { sky(c, t); lawn(c); town(c, 176, 100); troop(c, 88, 119, 4, t, { gap: 17, k: 0.52, march: true, up: 0.4 }); T.flag(s.own, 96, 52, 26, 17); line(c, '#8a5438', 2, 95, 52, 95, 100); if (s.foe) T.flag(s.foe, 170, 18, 20, 13); for (let i = 0; i < 2; i++) folk(c, 168 + i * 20, 120 + hop(t + i * 0.4, 5, 5), 0.5, i + 2, { up: 0.95 }); },
  'call:help_no': (c, t, s, T) => { box(c, '#5c4c5c', -20, -20, 320, 300, 0); glow(c, 'rgba(255,130,80,.4)', 160, 70, 70); lawn(c, true); town(c, 158, 100); if (s.foe) T.flag(s.foe, 150, 18, 20, 13); for (let i = 0; i < 6; i++) { const u = (t * 0.3 + i / 6) % 1; oval(c, `rgba(40,34,44,${0.6 * (1 - u)})`, 150 + (i % 3) * 14, 60 - 50 * u, 6 + 9 * u, 6 + 8 * u); } folk(c, 104, 120, 0.72, 3, { up: 0.1, tilt: -0.05 }); },
  'call:deal_yes': (c, t, s, T) => { wall(c, '#6c8cac', '#7696b6', '#4c4458'); T.flag(s.own, 92, 24, 26, 17); if (s.foe) T.flag(s.foe, 166, 24, 26, 17); boss(c, 112, 119, 0.76, 0.3); envoy(c, 172, 119, 0.76, 0.3); shake(c, t); scroll(c, 141, 48, 0.6); for (let i = 0; i < 3; i++) coin(c, 128 + i * 13, 116 - 5 * Math.abs(Math.sin(t * 3 + i)), 4.6); },
  'call:deal_no': (c, t) => { wall(c, '#6c8cac', '#7696b6', '#4c4458'); boss(c, 106, 119, 0.78, 0); envoy(c, 182, 119, 0.74, 0.1); for (const d of [-1, 1]) { c.save(); c.translate(142 + d * 10, 90 + 2 * Math.sin(t * 2 + d)); c.rotate(d * 0.3); box(c, '#fff4e0', -8, -14, 16, 28, 1); for (let i = 0; i < 4; i++) box(c, '#8a8088', -5, -9 + i * 5, 10, 1.6, 0); c.restore(); } },
  'call:yield_yes': (c, t, s, T) => { sky(c, t); lawn(c); box(c, '#c8b494', 158, 52, 46, 66, 1); poly(c, '#c8605c', 154, 52, 181, 32, 208, 52); T.flag(s.own, 168, 58, 26, 17); boss(c, 108, 119, 0.8, 0.7); folk(c, 144, 119, 0.7, 2, { ...RED, up: 0.6 }); line(c, '#8a5438', 2, 152, 90, 152, 58); poly(c, '#ffffff', 152, 58, 174, 61 + 2 * Math.sin(t * 4), 152, 72); },
  'call:yield_no': (c, t) => { out(c, t, true); lawn(c, true); troop(c, 82, 119, 3, t, { gap: 17, k: 0.52, march: true, up: 0.6 }); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) box(c, r % 2 ? '#a89c90' : '#b8aca0', 152 + q * 17 + (r % 2) * 4, 107 - r * 13, 16, 12, 1); folk(c, 176, 82, 0.56, 2, { ...RED, up: 0.2 }); if (Math.sin(t * 5) > 0.4) bang(c, 144, 62, 13); },
  'call:more': (c, t) => { wall(c, '#7c6ca0', '#8676aa', '#4c4058'); boss(c, 100, 119, 0.74, 0.5 + 0.3 * Math.sin(t * 3)); envoy(c, 182, 119, 0.74, 0.5 + 0.3 * Math.sin(t * 3 + 2)); box(c, '#a86c3c', 118, 96, 46, 5, 1); line(c, '#8a5438', 4, 141, 100, 141, 121); const a = 0.2 * Math.sin(t * 2); line(c, '#e8b83c', 3, 141, 95, 141, 56); c.save(); c.translate(141, 58); c.rotate(a); line(c, '#e8b83c', 2.6, -20, 0, 20, 0); for (const d of [-1, 1]) { line(c, '#e8b83c', 1, d * 20, 0, d * 20, 14); oval(c, '#ffd45e', d * 20, 16, 9, 3); } c.restore(); },
};
