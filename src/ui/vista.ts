// Blick aus dem Fenster im Büro: Jahreszeit, Tageszeit und Wetter wechseln, damit nicht jeder Besuch gleich aussieht.
import type { GameState } from '../sim/types';

type Ctx = CanvasRenderingContext2D;
/** se: 0 Winter, 1 Frühling, 2 Sommer, 3 Herbst. sky: 0 Tag, 1 Abendrot, 2 Nacht. wet: es regnet oder schneit. */
export interface View { se: 0 | 1 | 2 | 3; sky: 0 | 1 | 2; wet: boolean }

const hash = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** Jahreszeit in der Hauptstadt; südlich des Äquators umgekehrt, in den Tropen immer Sommer. Tag 0 ist der 1. Januar. */
export function seasonAt(day: number, lat: number): View['se'] {
  if (Math.abs(lat) < 24) return 2;
  const month = Math.floor((((day % 365) + 365) % 365) / 30.42), se = Math.floor(((month + 1) % 12) / 3);
  return ((lat < 0 ? se + 2 : se) % 4) as View['se'];
}
/** seed bleibt während einer Szene gleich, sonst spränge das Wetter von Bild zu Bild. */
export function viewFrom(s: GameState, seed: number): View {
  const cap = s.countries[s.player].capital, lat = cap < 0 ? 50 : 90 - (Math.floor(cap / s.W) * 360) / s.W, r = hash(seed % 9973);
  return { se: seasonAt(s.day, lat), sky: r < 0.45 ? 0 : r < 0.75 ? 1 : 2, wet: hash((seed % 9973) + 0.5) < 0.35 };
}
export const viewKey = (v: View): string => `${v.se}${v.sky}${v.wet ? 1 : 0}`;

const SKY = [['#5f9fd8', '#cfe6f2'], ['#2b4a78', '#e8a765'], ['#0c1530', '#2a3c6a']], GREY = [['#66788c', '#a9b5bf'], ['#3a4660', '#b08a78'], ['#0c1222', '#28334c']];
const CROWN = ['', '#f0b6c8', '#4d9455', '#d9822f'], CROWN2 = ['', '#ffdbe6', '#74b567', '#f0b045'], GROUND = ['#e6eef6', '#78ad5c', '#5f9a4b', '#a98a45'];

/** Alles, was stillsteht: Himmel, Dächer, Baum. Fenster von w mal h ab x, y. */
export function paintView(c: Ctx, x: number, y: number, w: number, h: number, v: View, n: number): void {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y);
  const sky = (v.wet ? GREY : SKY)[v.sky], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const disc = (f: string, a: number, b: number, r: number): void => { c.fillStyle = f; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); };
  if (v.sky === 2 && !v.wet) for (let i = 0; i < 14; i++) disc('rgba(255,255,255,.8)', w * hash(i + n * 31), h * 0.6 * hash(i * 3.3 + n), 0.8 + hash(i * 7) * 0.9);
  if (!v.wet && n === 0) { disc(['#fff3b8', '#ffd28a', '#f4efdc'][v.sky], w * 0.3, h * [0.2, 0.52, 0.18][v.sky], 15); if (v.sky === 2) disc('#101b3a', w * 0.3 + 7, h * 0.18 - 4, 13); }
  // Dächer der Stadt
  for (let i = 0; i < 5; i++) {
    const bw = w * 0.24, bx = i * w * 0.21 - 6, bh = h * (0.2 + 0.16 * hash(i * 2.1 + n * 5)), by = h * 0.86 - bh; c.fillStyle = v.sky === 2 ? '#141d38' : v.sky ? '#4a3f5c' : '#7d8ba3'; c.fillRect(bx, by, bw, bh);
    c.beginPath(); c.moveTo(bx - 3, by); c.lineTo(bx + bw / 2, by - 13); c.lineTo(bx + bw + 3, by); c.fillStyle = v.se === 0 ? '#f2f6fb' : v.sky === 2 ? '#0f162c' : v.sky ? '#3a3049' : '#a45a48'; c.fill();
    if (v.sky) { c.fillStyle = '#ffd98a'; for (let j = 0; j < 3; j++) if (hash(i * 9 + j + n) > 0.35) c.fillRect(bx + 5 + (j % 2) * 11, by + 7 + j * 12, 5, 7); }
  }
  c.fillStyle = GROUND[v.se]; c.beginPath(); c.ellipse(w / 2, h, w * 0.8, h * 0.17, 0, 0, 7); c.fill();
  // Baum: kahl mit Schnee, Blüte, Laub oder bunt
  const tx = w * (n ? 0.3 : 0.68), ty = h * 0.9; c.strokeStyle = '#4a3226'; c.lineCap = 'round'; const line = (lw: number, ...p: number[]): void => { c.lineWidth = lw; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); };
  line(7, tx, ty, tx, ty - 50); for (const [a, b, d] of [[-24, -78, -40], [22, -84, -46], [-2, -94, -50], [-14, -60, -32], [16, -62, -34]]) line(3, tx, ty + d, tx + a, ty + b);
  if (v.se) { for (const [a, b, r] of [[-20, -66, 19], [20, -68, 20], [0, -86, 23], [0, -62, 20]]) disc(CROWN[v.se], tx + a, ty + b, r); for (const [a, b, r] of [[-24, -73, 9], [14, -78, 9], [-4, -96, 10]]) disc(CROWN2[v.se], tx + a, ty + b, r); }
  else { c.strokeStyle = '#ffffff'; for (const [a, b] of [[-24, -78], [22, -84], [-2, -94]]) line(3, tx + a * 0.6, ty - 46 + (b + 46) * 0.6 - 2, tx + a, ty + b - 2); }
  if (v.sky) { c.fillStyle = v.sky === 2 ? 'rgba(8,14,36,.45)' : 'rgba(90,40,50,.18)'; c.fillRect(0, h * 0.5, w, h * 0.5); }
  c.restore();
}

/** Was sich bewegt: Schnee, Regen, Blütenblätter, Laub oder an klaren Sommertagen ein paar Vögel. */
export function moveView(c: Ctx, x: number, y: number, w: number, h: number, v: View, n: number, t: number): void {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y);
  if (v.wet && v.se === 0) { c.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const q = (t * (0.1 + 0.07 * hash(i)) + hash(i * 2.7 + n)) % 1; c.beginPath(); c.arc(w * hash(i * 5.3 + n) + 8 * Math.sin(t + i), h * q, 1.6 + 1.5 * hash(i * 1.9), 0, 7); c.fill(); } }
  else if (v.wet) { c.strokeStyle = 'rgba(205,225,245,.6)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 26; i++) { const q = (t * (1.1 + 0.4 * hash(i)) + hash(i * 2.7 + n)) % 1, a = (w + 20) * hash(i * 5.3 + n) - 10; c.moveTo(a, h * q); c.lineTo(a - 3, h * q + 13); } c.stroke(); }
  else if (v.se === 1 || v.se === 3) { c.fillStyle = v.se === 1 ? '#ffdbe6' : '#f0a03c'; for (let i = 0; i < 7; i++) { const q = (t * (0.07 + 0.04 * hash(i)) + hash(i * 2.7 + n)) % 1; c.save(); c.translate(w * hash(i * 5.3 + n) + 16 * Math.sin(t * 0.9 + i), h * (0.45 + 0.5 * q)); c.rotate(t * 1.4 + i); c.beginPath(); c.ellipse(0, 0, 4.2, 2.2, 0, 0, 7); c.fill(); c.restore(); } }
  else if (v.se === 2 && v.sky < 2) { c.strokeStyle = 'rgba(25,32,55,.75)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = ((t * 11 + i * 17 + n * 80) % (w + 90)) - 30, b = h * 0.24 + i * 9 + 3 * Math.sin(t + i), f = 3 + 3 * Math.sin(t * 7 + i); c.beginPath(); c.moveTo(a - 7, b - f); c.lineTo(a, b); c.lineTo(a + 7, b - f); c.stroke(); } }
  c.restore();
}
