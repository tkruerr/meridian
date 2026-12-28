// Karte der Südpol-Expedition: das echte Eis von oben, die Längengrade laufen am Pol zusammen, zwei Spuren führen dorthin.

import { onSight } from './lazypic';
import { type GameState } from '../sim';

export const PMW = 640, PMH = 270;
const PX = 470, PY = 138, DEG = 17, LON = 10.8; // Pol im Bild, Punkte je Breitengrad, Länge der Küste, an der die Teams an Land gehen
type P = [number, number];
/** Ort im Bild: links liegt die Startküste. */
const place = (lat: number, lon: number): P => { const r = (90 + lat) * DEG, a = Math.PI + ((lon - LON) * Math.PI) / 180; return [PX + Math.cos(a) * r, PY + Math.sin(a) * r]; };
/** Bogen von der Küste zum Pol: das eigene Team unten, das andere oben. */
const curve = (me: boolean): [P, P, P, P] => { const d = me ? 1 : -1; return [[PX - 318, PY + 46 * d], [PX - 235, PY + 92 * d], [PX - 120, PY + 74 * d], [PX - 8, PY + 5 * d]]; };
export function trailAt(me: boolean, v: number): P {
  const c = curve(me), u = Math.max(0, Math.min(1, v / 100)), w = 1 - u, k = [w * w * w, 3 * w * w * u, 3 * w * u * u, u * u * u];
  return [0, 1].map((i) => c.reduce((n, p, j) => n + p[i] * k[j], 0)) as P;
}
/** Zurückgelegter Weg als Linienzug. */
export function trail(me: boolean, from: number, to: number): string {
  const n = Math.max(2, Math.ceil((to - from) / 4)), pts = Array.from({ length: n + 1 }, (_, i) => trailAt(me, from + ((to - from) * i) / n));
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');
}
let last = { key: '', url: '' };
export const iceMap = (s: GameState): string => onSight(() => paintIce(s));
function paintIce(s: GameState): string {
  const key = `${s.scenarioId}|${s.W}`;
  if (last.key === key) return last.url;
  const q = 2, W = PMW, H = PMH, make = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // Land aus der Weltkarte, von oben gesehen
  const m = make(W / 4, Math.ceil(H / 4)), k = m.getContext('2d')!, id = k.createImageData(m.width, m.height);
  for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) {
    const dx = x * 4 + 2 - PX, dy = y * 4 + 2 - PY, lat = -90 + Math.hypot(dx, dy) / DEG, lon = LON + ((Math.atan2(dy, dx) - Math.PI) * 180) / Math.PI, col = (((Math.round(((lon + 180) / 360) * s.W) % s.W) + s.W) % s.W), row = Math.floor((90 - lat) * (s.W / 360));
    id.data[(y * m.width + x) * 4 + 3] = row >= s.H || s.terrain[row * s.W + col] ? 255 : 0;
  }
  k.putImageData(id, 0, 0);
  const cv = make(W * q, H * q), g = cv.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.filter = 'blur(6px)'; g.drawImage(m, 0, 0, W * q, H * q); g.filter = 'none';
  const land = g.getImageData(0, 0, W * q, H * q), d = land.data, near = (i: number) => d[Math.max(0, Math.min(d.length - 1, i))];
  const out = g.createImageData(W * q, H * q), o = out.data;
  for (let y = 0; y < H * q; y++) for (let x = 0; x < W * q; x++) {
    const i = (y * W * q + x) * 4, a = d[i + 3], ux = x / q, uy = y / q;
    // Windgangeln im Schnee und flache Kuppen, Licht von links oben
    const wave = Math.sin(ux * 0.05 + Math.sin(uy * 0.043) * 2.4) * Math.cos(uy * 0.061 + ux * 0.017) * 5 + Math.sin(uy * 0.62 + Math.sin(ux * 0.031 + uy * 0.02) * 5) * 2.2, grain = ((x * 73 + y * 151 + ((x * y) % 97)) % 7) - 3;
    let c = a > 128 ? [214 + wave + grain, 225 + wave + grain, 234 + wave * 0.7 + grain] : [18 + a * 0.13, 48 + a * 0.24, 74 + a * 0.27];
    if (a > 128 && near(i + 3 + W * q * 4 * 9) < 128) c = [138, 172, 194]; // Eiskante im Schatten
    for (let j = 0; j < 3; j++) o[i + j] = c[j];
    o[i + 3] = 255;
  }
  g.putImageData(out, 0, 0); g.scale(q, q);
  // Schollen vor der Küste
  for (let i = 0; i < 46; i++) { const h = (n: number) => { const v = Math.sin(i * 91.7 + n * 37.3) * 43758.5; return v - Math.floor(v); }, x = h(1) * 210, y = h(2) * H, r = 2 + h(3) * 6, p = (Math.round(y * q) * W * q + Math.round(x * q)) * 4 + 3; if ((d[p] ?? 255) > 20) continue; g.fillStyle = `rgba(214,228,238,${0.35 + h(4) * 0.4})`; g.beginPath(); for (let v = 0; v < 6; v++) { const w = (v / 6) * 6.283, z = r * (0.7 + h(5 + v) * 0.5); g.lineTo(x + Math.cos(w) * z * 1.3, y + Math.sin(w) * z * 0.8); } g.fill(); }
  // Gradnetz: Breitenkreise und Längengrade, der Nullmeridian golden wie im Zeichen des Spiels
  g.lineWidth = 0.8; g.strokeStyle = 'rgba(38,70,104,.3)';
  for (const lat of [-85, -80, -75, -70]) { g.beginPath(); g.arc(PX, PY, (90 + lat) * DEG, 0, 7); g.stroke(); }
  for (let lon = 15; lon < 360; lon += 15) { const [x, y] = place(-60, lon), [u, v] = place(-88.6, lon); g.beginPath(); g.moveTo(u, v); g.lineTo(x, y); g.stroke(); }
  { const [x, y] = place(-55, 0); g.strokeStyle = 'rgba(190,140,30,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(PX, PY); g.lineTo(x, y); g.stroke(); }
  const v = g.createRadialGradient(PX - 120, PY, 120, PX - 120, PY, 460); v.addColorStop(0, 'rgba(8,18,34,0)'); v.addColorStop(1, 'rgba(8,18,34,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  // Der Pol: Stange mit Kugel
  g.fillStyle = 'rgba(20,40,70,.35)'; g.beginPath(); g.ellipse(PX + 9, PY + 3, 13, 3.4, 0.2, 0, 7); g.fill();
  g.strokeStyle = '#8a2d24'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(PX, PY + 2); g.lineTo(PX, PY - 27); g.stroke(); g.strokeStyle = '#f4efe3'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(PX, PY + 2); g.lineTo(PX, PY - 27); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#d9a93a'; g.strokeStyle = '#5b4312'; g.lineWidth = 1; g.beginPath(); g.arc(PX, PY - 31, 6, 0, 7); g.fill(); g.stroke();
  last = { key, url: cv.toDataURL('image/webp', 0.9) };
  return last.url;
}
export const POLE_AT: P = [PX, PY];
