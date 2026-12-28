// Länderspiel: Elfmeterschießen im Flutlicht, Blick vom Punkt aufs Tor (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import { KICK_MAX, KICK_ROUNDS, KICK_STAB, kickMine } from '../sim/kick';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Team = { tag: string; color: readonly number[] };
export const KICK_FILM = 20; // Platz in FILMS (main.ts)
/** me: der Spieler schießt; lean: wohin der Gegner schaut; at: Schuss, go: Sprung des Torwarts (0 links, 1 Mitte, 2 rechts) */
export interface KickShot { /** 1: Elefanten in der Savanne */ kit?: number; me: boolean; lean: number; own: Team; foe: Team; mine: readonly boolean[]; theirs: readonly boolean[]; what: 'aim' | 'kick' | 'end'; at?: number; go?: number; won?: number }
/** Ecke des Tors im Bild, zum Antippen. */
export const goalSpot = (i: number): [number, number, number, number] => [342 + i * 105, 124, 105, 166];
const INK = '#0b1220', IVORY = '#f4ead2', GOLD = '#e6b93f', SKIN = '#e0ad84', AIM: [number, number][] = [[398, 186], [500, 214], [602, 186]];
const css = (k: readonly number[]): string => `rgb(${k[0]},${k[1]},${k[2]})`;
const WHITE = '#f2f0e8', gap = (a: readonly number[], b: readonly number[]): number => Math.hypot(...[0, 1, 2].map((i) => a[i] - b[i]));
/** Trikots in Landesfarben: Hauttöne werden zu Weiß, und sehen sich beide zu ähnlich, wechseln die Gäste. */
export const shirts = (a: Team, b: Team): [string, string] => {
  const tone = (k: readonly number[]): readonly number[] => (gap(k, [224, 173, 132]) < 75 ? [242, 240, 232] : k), x = tone(a.color), y = tone(b.color);
  return [css(x), gap(x, y) >= 90 ? css(y) : gap(x, [242, 240, 232]) < 120 ? '#2f57a8' : WHITE];
};

function player(c: Ctx, f: string, o: { x: number; y: number; k: number; look?: number; arms?: number; tilt?: number; step?: number; back?: boolean; glove?: boolean; joy?: number; t: number; hair?: string }): void {
  const { look = 0, arms = 0.5, tilt = 0, step = 0, t: time } = o;
  c.save(); c.translate(o.x, o.y - 10 * (o.joy ?? 0)); c.rotate(tilt); c.scale(o.k, o.k);
  for (const d of [-1, 1]) { line(c, SKIN, 9, d * 9, -44, d * (13 + 4 * arms) + d * step, -20, d * 14 + (d > 0 ? step * 1.6 : 0), 0); line(c, IVORY, 9, d * (13 + 4 * arms) + d * step * 0.6, -16, d * 14 + (d > 0 ? step * 1.6 : 0), -3); oval(c, INK, d * 16 + (d > 0 ? step * 1.6 : 0), 1, 9, 5); }
  box(c, '#26324f', -19, -58, 38, 22, 6);
  for (const d of [-1, 1]) { const a = 1.25 - 2.5 * arms, ex = d * (17 + 18 * Math.cos(a)), ey = -91 + 18 * Math.sin(a), hx = ex + d * 15 * Math.cos(a * 1.25), hy = ey + 15 * Math.sin(a * 1.25); line(c, f, 12, d * 17, -91, ex, ey); line(c, SKIN, 8, ex, ey, hx, hy); if (o.glove) oval(c, GOLD, hx, hy, 8); }
  c.fillStyle = f; c.beginPath(); c.moveTo(-22, -96); c.quadraticCurveTo(0, -106, 22, -96); c.lineTo(19, -50); c.lineTo(-19, -50); c.fill(); const pale = f === WHITE || f === 'rgb(242,240,232)'; c.fillStyle = pale ? 'rgba(20,34,70,.8)' : 'rgba(255,255,255,.3)'; c.fillRect(-20, -84, 40, 6);
  if (o.back) { c.fillStyle = pale ? '#14224a' : '#fff'; c.font = '700 25px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 0, -65); }
  const hx = look * 7, hy = -120; oval(c, SKIN, hx * 0.6, hy, 17, 18); c.fillStyle = o.hair ?? '#3a2a22';
  if (o.back) { c.beginPath(); c.ellipse(hx * 0.6 - look * 5, hy - 2, 18 - 5 * Math.abs(look), 18, 0, 0, 7); c.fill(); if (look) { oval(c, SKIN, hx * 0.6 + look * 18, hy + 3, 4.5, 3.6); oval(c, '#fff', hx * 0.6 + look * 10, hy - 3, 4.4, 4); oval(c, INK, hx * 0.6 + look * 12, hy - 3, 2); } }
  else { c.beginPath(); c.ellipse(hx * 0.6, hy - 9, 18, 11, 0, Math.PI, 0); c.fill(); for (const d of [-6, 6]) { oval(c, '#fff', hx * 0.6 + d + look * 3, hy, 4.4, time % 3.7 < 0.12 ? 0.6 : 4.8); oval(c, INK, hx * 0.6 + d + look * 5, hy, 2.2); } line(c, '#7a3a2a', 2.4, hx * 0.6 + look * 3 - 5, hy + 9, hx * 0.6 + look * 3, hy + (o.joy ? 13 : 10), hx * 0.6 + look * 3 + 5, hy + 9); }
  c.restore();
}
function ball(c: Ctx, x: number, y: number, r: number, a: number): void {
  c.save(); c.translate(x, y); c.rotate(a); oval(c, '#fff', 0, 0, r); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(Math.cos((i * Math.PI * 2) / 5) * r * 0.36, Math.sin((i * Math.PI * 2) / 5) * r * 0.36); c.fill(); for (let i = 0; i < 5; i++) { const q = (i * Math.PI * 2) / 5; oval(c, INK, Math.cos(q) * r, Math.sin(q) * r, r * 0.3); line(c, INK, r * 0.08, Math.cos(q) * r * 0.36, Math.sin(q) * r * 0.36, Math.cos(q) * r * 0.8, Math.sin(q) * r * 0.8); } c.restore();
}
/** 1: Elefanten in der Savanne. Gleiche Maße wie player, der Rüssel zeigt, wohin es geht */
function elephant(c: Ctx, f: string, o: Parameters<typeof player>[2]): void {
  const { look = 0, arms = 0.5, tilt = 0, step = 0, t: time } = o, G = '#9aa6bc', D = '#7f8ba4', L = '#b4bfd2', pale = f === WHITE || f === 'rgb(242,240,232)';
  c.save(); c.translate(o.x, o.y - 10 * (o.joy ?? 0)); c.rotate(tilt * 0.8); c.scale(o.k, o.k);
  for (const d of [-1, 1]) { const kx = d > 0 ? step * 1.7 : 0; line(c, D, 23, d * 17, -34, d * 18 + kx, -10); for (let i = -1; i < 2; i++) oval(c, IVORY, d * 18 + kx + i * 7, -1, 3.4, 3); }
  oval(c, G, 0, -56, 37, 34); c.fillStyle = f; c.beginPath(); c.ellipse(0, -57, 38, 34, 0, 3.05, 6.37); c.quadraticCurveTo(0, -40, -38, -54); c.fill(); c.strokeStyle = pale ? 'rgba(20,34,70,.8)' : GOLD; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-37, -55); c.quadraticCurveTo(0, -41, 37, -55); c.stroke();
  const hx = look * 8, flap = 0.12 * Math.sin(time * 3 + o.x) + 0.35 * arms; for (const d of [-1, 1]) { c.save(); c.translate(hx + d * 17, -104); c.rotate(-d * flap); oval(c, D, d * 19, 5, 21, 25); oval(c, o.back ? D : '#e8a8b4', d * 19, 6, 14, 18); c.restore(); }
  if (o.back) { c.strokeStyle = D; c.lineWidth = 5; const w = 9 * Math.sin(time * 4); c.beginPath(); c.moveTo(0, -48); c.quadraticCurveTo(w, -36, w * 1.4, -24); c.stroke(); oval(c, INK, w * 1.5, -21, 4.4, 6); c.fillStyle = pale ? '#14224a' : '#fff'; c.font = '700 25px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 0, -66); if (look) { c.strokeStyle = G; c.lineWidth = 11; c.beginPath(); c.moveTo(hx + look * 16, -98); c.quadraticCurveTo(hx + look * 40, -92, hx + look * 50, -118); c.stroke(); } oval(c, G, hx * 0.8, -108, 25, 25); oval(c, L, hx * 0.8 - 6, -121, 9, 5); if (look) { oval(c, '#fff', hx + look * 17, -112, 5, 5.6); oval(c, INK, hx + look * 19, -112, 2.6, 3.2); } }
  else { oval(c, G, hx, -106, 26, 26); oval(c, L, hx - 7, -122, 10, 5); for (const d of [-1, 1]) { oval(c, '#fff', hx + d * 12 + look * 2, -110, 6, time % 3.7 < 0.12 ? 0.7 : 6.8); oval(c, INK, hx + d * 12 + look * 4.5, -109, 3, time % 3.7 < 0.12 ? 0.7 : 3.8); oval(c, 'rgba(240,140,160,.55)', hx + d * 18, -99, 5, 3.4); line(c, IVORY, 6, hx + d * 13, -89, hx + d * 18, -78); } const up = arms > 0.7 && !look, tx = up ? 16 : hx + look * 34 + 4 * Math.sin(time * 2.4), ty = up ? -152 : look ? -84 : -56; c.strokeStyle = G; c.lineWidth = 14; c.beginPath(); c.moveTo(hx, -96); if (up) c.bezierCurveTo(-2, -62, 38, -84, tx, ty); else c.quadraticCurveTo(hx + look * 8, -62, tx, ty); c.stroke(); if (o.glove) oval(c, GOLD, tx, ty, 11, 10); else oval(c, L, tx, ty, 6, 5); }
  c.restore();
}
/** bunter Wasserball mit denselben Maßen wie ball */
function beach(c: Ctx, x: number, y: number, r: number, a: number): void { c.save(); c.translate(x, y); c.rotate(a); r *= 1.25; ['#ff5a4a', '#fff', '#ffd040', '#fff', '#3aa0ff', '#fff'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, (i * Math.PI) / 3, ((i + 1.04) * Math.PI) / 3); c.fill(); }); oval(c, '#fff', 0, 0, r * 0.24); c.restore(); }
function savanna(c: Ctx, t: number, mine: string, his: string, cheer: boolean): void {
  const g = c.createLinearGradient(0, -60, 0, 262); g.addColorStop(0, '#4aa8e8'); g.addColorStop(0.6, '#ffd890'); g.addColorStop(1, '#ffb868'); c.fillStyle = g; c.beginPath(); c.rect(-60, -60, 1120, 330); c.fill(); glow(c, 'rgba(255,240,170,.8)', 780, 84, 120); oval(c, '#fff2b0', 780, 84, 34, 34);
  c.fillStyle = '#c89a68'; c.beginPath(); c.moveTo(-60, 200); c.lineTo(60, 140); c.lineTo(150, 128); c.lineTo(250, 190); c.lineTo(1060, 190); c.lineTo(1060, 270); c.lineTo(-60, 270); c.fill(); for (const [x, k] of [[250, 1], [760, 1.15], [930, 0.8]] as const) { line(c, '#7a5030', 9 * k, x, 250, x + 6 * k, 250 - 90 * k); line(c, '#7a5030', 6 * k, x + 4 * k, 250 - 62 * k, x + 34 * k, 250 - 98 * k); for (const [u, v, w] of [[0, 104, 62], [34, 112, 44], [-30, 96, 36]]) oval(c, '#a8e05a', x + u * k, 250 - v * k, w * k, 15 * k); }
  c.fillStyle = '#e8c070'; c.beginPath(); c.moveTo(-60, 270); c.lineTo(-60, 176); c.quadraticCurveTo(500, 132, 1060, 176); c.lineTo(1060, 270); c.fill();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 27; i++) { const x = -30 + i * 41 + (r % 2) * 20, k = (i * 3 + r * 2) % 5, y = 178 + r * 28 + 14 * Math.abs(x - 500) / 500 - Math.abs(Math.sin(t * (cheer ? 7 : 2) + i * 1.7 + r)) * (cheer ? 9 : 2), f = ['#c08a58', '#f4f0e4', '#ffc858', '#e8a048', '#a8b0c0'][k]; if (k === 2) { line(c, f, 9, x, y + 14, x, y - 10); for (const d of [-4, 4]) { line(c, '#a86a30', 2.6, x + d, y - 16, x + d, y - 24); } oval(c, f, x, y - 12, 10, 8.4); oval(c, '#c8843a', x + 1, y + 2, 2.6, 3); } else { if (k === 3) oval(c, '#a85a28', x, y, 14.6, 14); oval(c, f, x, y + 13, 9, 11); for (const d of [-1, 1]) oval(c, f, x + d * 7, y - 9, k === 1 ? 3 : 4, k === 1 ? 6.4 : 4); oval(c, f, x, y, 10, 9.4); if (k === 1) for (const q of [-5, 0, 5]) line(c, INK, 2, x + q, y - 8, x + q * 0.8, y - 3); } const ey = k === 2 ? y - 13 : y - 1; for (const d of [-3.6, 3.6]) oval(c, INK, x + d, ey, 1.7, 2.1); box(c, x < 500 ? mine : his, x - 9, k === 2 ? y : y + 9, 18, 5, 2); }
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#b8e060' : '#c4f070'; c.beginPath(); c.rect(-60, 256 + i * i * 5 + i * 10, 1120, 20 + i * 11); c.fill(); } c.fillStyle = '#b8e060'; c.beginPath(); c.rect(-60, 640, 1120, 80); c.fill();
}
export function drawKick(c: Ctx, s: KickShot, t: number, b: number, flag: (l: Team, x: number, y: number, w: number, h: number) => void): void {
  const [mine, his] = shirts(s.own, s.foe), end = s.what === 'end', shot = s.what === 'kick', at = s.at ?? 1, go = s.go ?? 1, goal = shot && at !== go, land = shot ? ease(b, 0.55, 1.05) : 0, cheer = end || (goal === s.me && shot && b > 1);
  const pl = s.kit ? elephant : player, round = s.kit ? beach : ball; c.save(); c.lineCap = c.lineJoin = 'round'; if (s.kit) savanna(c, t, mine, his, cheer); else {
  const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#0d1634'); g.addColorStop(1, '#2a3a6e'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 400);
  // Ränge mit hüpfendem Publikum in beiden Farben
  for (let r = 0; r < 5; r++) for (let i = 0; i < 46; i++) { const x = -40 + i * 24 + (r % 2) * 12, own = x < 500, up = cheer || !own ? Math.abs(Math.sin(t * (cheer ? 7 : 2) + i * 1.7 + r)) * (cheer ? 7 : 2) : 0, y = 104 + r * 27 - up; oval(c, (i * 7 + r * 3) % 4 ? (own ? mine : his) : '#c9cfdd', x, y + 13, 9, 10); oval(c, ['#e0ad84', '#8a5a3c', '#f0c9a4', '#b97f56'][(i + r * 2) % 4], x, y, 6.4); }
  c.fillStyle = 'rgba(8,14,34,.42)'; c.fillRect(-60, 60, 1120, 184);
  for (const x of [90, 910]) { line(c, '#5b6a86', 7, x, 250, x, 40); box(c, '#39465f', x - 44, 22, 88, 40, 5); for (let i = 0; i < 8; i++) oval(c, '#fff8d8', x - 32 + (i % 4) * 21, 33 + Math.floor(i / 4) * 18, 7); glow(c, 'rgba(255,248,210,.5)', x, 42, 150); }
  box(c, '#16264a', -60, 236, 1120, 28, 0); for (let i = 0; i < 9; i++) box(c, [mine, IVORY, his][i % 3], -40 + i * 124, 242, 92, 16, 3);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#3f8f4a' : '#48a055'; c.fillRect(-60, 262 + (i * i * 5 + i * 10), 1120, 18 + i * 11); } c.fillStyle = '#3f8f4a'; c.fillRect(-60, 640, 1120, 80);
  }
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, 292); c.lineTo(1060, 292); c.moveTo(250, 292); c.lineTo(190, 352); c.lineTo(810, 352); c.lineTo(750, 292); c.stroke(); oval(c, '#fff', 500, 384, 8, 3.5);
  // Tor mit Netz, das sich beim Treffer beult
  const [bx, by] = AIM[at], push = goal ? 16 * land * Math.exp(-Math.max(0, b - 1.05) * 1.4) * (1 + 0.3 * Math.sin(b * 22)) : 0; c.strokeStyle = 'rgba(235,242,250,.42)'; c.lineWidth = 1.5; const bulge = (x: number, y: number): [number, number] => { const d = Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / 1800) * push; return [x, y - d]; };
  for (let x = 346; x <= 654; x += 17) { c.beginPath(); for (let y = 128; y <= 290; y += 12) c.lineTo(...bulge(x, y)); c.stroke(); } for (let y = 134; y <= 290; y += 15) { c.beginPath(); for (let x = 346; x <= 654; x += 11) c.lineTo(...bulge(x, y)); c.stroke(); }
  line(c, '#fff', 9, 340, 292, 340, 122, 660, 122, 660, 292); line(c, 'rgba(120,140,170,.5)', 2, 344, 292, 344, 126, 656, 126, 656, 292);
  // Anzeigetafel: Punkte je Schuss, Haken für Tor, Kreuz für gehalten
  box(c, INK, 336, 50, 328, 46, 9); box(c, '#1a2748', 340, 54, 320, 38, 7); line(c, '#3a4a78', 2, 500, 58, 500, 88);
  const n = Math.max(KICK_ROUNDS, s.mine.length, s.theirs.length), hide = shot && b < 1.05;
  ([[s.own, s.mine, 350, 1], [s.foe, s.theirs, 650, -1]] as const).forEach(([l, list, x, d], k) => { flag(l, d > 0 ? x : x - 32, 62, 32, 22); for (let i = 0; i < Math.min(n, KICK_MAX); i++) { const px = x + d * (48 + i * (n > KICK_ROUNDS ? 20 : 28)), v = hide && i === list.length - 1 && (k === 0) === s.me ? undefined : list[i]; oval(c, v === undefined ? '#33426c' : v ? '#4fbf6a' : '#d9503f', px, 73, 9); if (v) line(c, '#fff', 2.6, px - 4, 73, px - 1, 77, px + 5, 69); else if (v === false) { line(c, '#fff', 2.6, px - 3.5, 69.5, px + 3.5, 76.5); line(c, '#fff', 2.6, px + 3.5, 69.5, px - 3.5, 76.5); } } });
  if (end) {
    const w = s.won ?? 0; for (let i = 0; i < 6; i++) { const own = w === 0 ? i % 2 === 0 : (i < 3) === (w > 0), j = Math.abs(Math.sin(t * 4.4 + i * 1.1)), front = w === 0 || i < 3, x = w === 0 ? 372 + i * 51 : front ? 430 + i * 70 : [352, 648, 690][i - 3]; pl(c, own ? mine : his, { x, y: front ? 372 : 330, k: front ? 1.05 : 0.8, arms: front ? 0.9 : 0.3, joy: front ? 1.4 * j : 0, t: t + i, look: front ? 0 : i === 3 ? 1 : -1, hair: ['#3a2a22', '#15161c', '#b5622c', '#d9c08a'][i % 4] }); }
    const y = (s.kit ? 176 : 186) + 8 * Math.sin(t * 4.4); if (s.kit) glow(c, 'rgba(60,40,90,.75)', 500, y, 66); c.fillStyle = GOLD; c.beginPath(); c.moveTo(478, y - 26); c.lineTo(522, y - 26); c.quadraticCurveTo(520, y + 8, 504, y + 12); c.lineTo(504, y + 22); c.lineTo(516, y + 28); c.lineTo(484, y + 28); c.lineTo(496, y + 22); c.lineTo(496, y + 12); c.quadraticCurveTo(480, y + 8, 478, y - 26); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 5; for (const d of [-1, 1]) { c.beginPath(); c.arc(500 + d * 23, y - 14, 9, 0, 7); c.stroke(); } if (!s.kit) glow(c, 'rgba(255,220,120,.5)', 500, y, 80);
    for (let i = 0; i < 46; i++) { const q = (t * 0.22 + i * 0.137) % 1; c.save(); c.translate((i * 157) % 1000 + 14 * Math.sin(t * 2 + i), 40 + 460 * q); c.rotate(t * 3 + i); box(c, [mine, his, GOLD, IVORY][i % 4], -4, -6, 8, 12, 1); c.restore(); } c.restore(); return;
  }
  // Torwart: lehnt sich vorher, springt beim Schuss
  const side = go - 1, jump = shot ? ease(b, 0.6, 1.0) : 0, keep = s.me ? his : mine, lean = s.me ? s.lean - 1 : 0, sway = Math.sin(t * 3.2) * 3;
  if (shot) pl(c, keep, { x: 500 + side * 14 * jump, y: 294 - 34 * Math.sin(Math.PI * Math.min(1, jump * 0.8)) * Math.abs(side) - (side ? 26 * jump : 0), k: 1.08, tilt: side * 1.05 * jump, arms: 0.5 + 0.5 * jump, look: side * jump, glove: true, t });
  else pl(c, keep, { x: 500 + lean * 20 + (s.me ? 0 : sway), y: 294, k: 1.08, tilt: lean * 0.17, arms: 0.5 + 0.12 * Math.sin(t * 5), look: lean, glove: true, t });
  // Ball
  const f = shot ? ease(b, 0.4, 1.0) : 0, bounce = shot && !goal ? ease(b, 1.02, 1.7) : 0, drop = goal ? ease(b, 1.1, 1.6) : 0, x = 500 + (bx - 500) * f + bounce * (at === 1 ? 60 : (at - 1) * -30), y = 372 + (by - 372) * f - 26 * Math.sin(Math.PI * f) * (1 - f * 0.4) + bounce * 120 + drop * (276 - by), r = 14 - 6 * f + 5 * bounce;
  if (!shot || b < 0.4) oval(c, 'rgba(0,0,0,.3)', 502, 385, 15, 4);
  // Schütze von hinten: schaut in eine Ecke, läuft an
  const run = shot ? ease(b, 0, 0.4) : 0, look = s.me ? 0 : s.lean - 1, who = s.me ? mine : his;
  if (goal && f > 0.9) round(c, x, y, r, b * 6);
  pl(c, who, { x: 396 + 62 * run, y: 418 - 14 * run, k: 1.22, back: true, look, tilt: look * 0.07 + 0.1 * run, arms: 0.2 + 0.25 * run, step: 12 * Math.sin(Math.PI * Math.min(1, b / 0.55)) * (shot ? 1 : 0), t });
  if (!(goal && f > 0.9)) round(c, x, y, r, shot ? b * 9 : 0);
  if (!s.me && look && s.what === 'aim') for (let i = 0; i < 3; i++) oval(c, `rgba(255,211,107,${0.35 + 0.5 * Math.max(0, Math.sin(t * 5 - i))})`, 404 + look * (44 + i * 17), 262 - i * 9, 4.5);
  c.restore();
}
export function kickCard(c: WinCtx): string {
  const { s, esc } = c, m = s.kick!, run = m.mine.length > 0, kit = m.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${(m.kit ? topicHtml('elekick') : topicHtml('cupFinal', 'play:kick', m.foe))}<b>${esc(t('kck_t' + kit))}</b><p>${esc(t(m.kit ? 'kck_open_1' : 'kck_in', { c: c.name(m.foe) }))}</p><div class="aims"><button data-a="film" data-v="${KICK_FILM}">${c.icon('Trophy')}<span>${esc(t(run ? (kickMine(m) ? 'kck_on' : 'kck_on2') : 'kck_go' + kit))}<small>${esc(t('kck_go_s', { a: KICK_STAB }))}</small></span></button></div>${run ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'kick', at: -1 }))}">${esc(t('kck_no'))}</button>`}<small class="hint">${esc(t('mol_until', { date: c.fdate(m.until) }))}</small></div>`;
}
