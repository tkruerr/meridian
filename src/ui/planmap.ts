// Karte zum Kriegsplan: das echte Grenzland auf Papier, mit Rotstift gezeichneten Angriffspfeilen und einem Zeichen je Vorbereitung.

import { NONE, type GameState } from '../sim';
import { cellDistance } from '../sim/grid';
import { onSight } from './lazypic';
import { t } from './i18n';

export const PW = 720;
const PH = 270;
export const INK = '#2a2a33', RED = '#b3261e', BLUE = '#2f5f8f';
/** Ausschnitt in Zellen: Mitte zwischen feindlicher Hauptstadt und nächstem eigenen Land, so groß, dass beides hineinpasst. */
export function planFrame(W: number, H: number, target: number, from: number): Frame {
  const tx = target % W, ty = Math.floor(target / W);
  let dx = (from % W) - tx; if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
  const dy = Math.floor(from / W) - ty, w = Math.round(Math.max(26, Math.min(64, Math.max(Math.abs(dx) * 2.1, Math.abs(dy) * 5) + 10))), h = Math.round((w * PH) / PW);
  const far = Math.max(Math.abs(dx) / (w * 0.42), Math.abs(dy) / (h * 0.42), 1); // Übersee: die Hauptstadt bleibt im Bild
  return { x: Math.round(tx + dx / far / 2 - w / 2), y: Math.max(0, Math.min(H - h, Math.round(ty + dy / far / 2 - h / 2))), w, h };
}
/** Eigene Zelle, die der feindlichen Hauptstadt am nächsten liegt, und bis zu zwei weitere Ausgangspunkte an den Flanken. */
export function planStarts(s: GameState, target: number): number[] {
  const W = s.W, tx = target % W, ty = Math.floor(target / W), l: [number, number, number][] = [];
  for (let c = 0; c < s.owner.length; c++) if (s.owner[c] === s.player) { let dx = (c % W) - tx; if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W; const dy = Math.floor(c / W) - ty; l.push([c, Math.hypot(dx, dy), Math.atan2(dy, dx)]); }
  l.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const out: typeof l = [];
  for (const q of l) { if (out.length === 3 || q[1] > l[0][1] * 1.7 + 2) break; if (out.every((o) => Math.abs(Math.atan2(Math.sin(q[2] - o[2]), Math.cos(q[2] - o[2]))) > 0.42)) out.push(q); }
  return out.map((q) => q[0]);
}

/** Ausschnitt um eine Menge von Zellen herum, auch über den Kartenrand hinweg. */
export function cellsFrame(W: number, H: number, cells: number[], ph = PH, most = 120): Frame {
  const x0 = (cells[0] ?? 0) % W; let l = 0, r = 0, u = H, d = 0;
  for (const c of cells) { let dx = (c % W) - x0; if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W; const y = Math.floor(c / W); l = Math.min(l, dx); r = Math.max(r, dx); u = Math.min(u, y); d = Math.max(d, y); }
  const w = Math.round(Math.max(26, Math.min(most, Math.max((r - l) * 1.25, ((d - u) * 1.35 * PW) / ph) + 7))), h = Math.round((w * ph) / PW);
  return { x: Math.round(x0 + (l + r) / 2 - w / 2), y: Math.max(0, Math.min(H - h, Math.round((u + d) / 2 - h / 2))), w, h };
}
/** Breitester Ausschnitt in Zellen: Russland oder die USA mit Alaska passen hinein. */
export const WIDE = 340;
const GAP = 25; // so viele Zellen Leere trennen ferne Inseln vom Hauptland
/** Nur das zusammenhängende Gebiet rund um `from`: Sonst läge bei Frankreich mit Übersee der Atlantik in der Bildmitte. */
export function mainland(W: number, cells: number[], from: number): number[] {
  const l = cells.map((c) => [c, cellDistance(c, from, W)]).sort((a, b) => a[1] - b[1]), end = l.findIndex(([, d], i) => i > 0 && d - l[i - 1][1] > GAP);
  return (end < 0 ? l : l.slice(0, end)).map(([c]) => c);
}
export interface Frame { x: number; y: number; w: number; h: number }
export type Ctx = CanvasRenderingContext2D;
const canvas = (width: number, height: number) => Object.assign(document.createElement('canvas'), { width, height });
/** Papier, Meer, Küsten und Grenzen. Länder: `foe` rötlich, das eigene grün, übrige wie Papier; `gain` golden und `loss` rot schraffiert. */
export function sheet(s: GameState, f: Frame, foe: number | Set<number>, ph: number, gain?: Set<number>, loss?: Set<number>): { g: Ctx; cv: HTMLCanvasElement; pos: (cell: number) => [number, number] } {
  const q = PW / f.w, at = (cx: number, cy: number) => (f.y + cy) * s.W + (((f.x + cx) % s.W) + s.W) % s.W;
  const pos = (cell: number): [number, number] => { let dx = (cell % s.W) - f.x; if (dx < -s.W / 2) dx += s.W; else if (dx > s.W * 0.75) dx -= s.W; return [(dx + 0.5) * q, (Math.floor(cell / s.W) - f.y + 0.5) * q]; };
  const cv = canvas(PW, ph), g = cv.getContext('2d', { willReadFrequently: true })!;
  // Umrisse: Masken in Zellgröße weich vergrößert und dann geschnitten
  const mask = (test: (c: number) => boolean): Uint8ClampedArray => {
    const m = canvas(f.w + 2, f.h + 2), k = m.getContext('2d')!; k.fillStyle = '#fff';
    for (let cy = -1; cy <= f.h; cy++) for (let cx = -1; cx <= f.w; cx++) { const yy = f.y + cy; if (yy >= 0 && yy < s.H && test(at(cx, cy))) k.fillRect(cx + 1, cy + 1, 1, 1); }
    g.clearRect(0, 0, PW, ph); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, -q, -q, (f.w + 2) * q, (f.h + 2) * q);
    return g.getImageData(0, 0, PW, ph).data;
  };
  const land = mask((c) => !!s.terrain[c]), his = mask((c) => (typeof foe === 'number' ? s.owner[c] === foe : foe.has(s.owner[c]))), my = mask((c) => s.owner[c] === s.player), plus = gain?.size ? mask((c) => gain.has(c)) : null, minus = loss?.size ? mask((c) => loss.has(c)) : null;
  const img = g.createImageData(PW, ph), d = img.data, kind = new Uint8Array(PW * ph);
  for (let i = 0; i < kind.length; i++) { const a = i * 4 + 3; kind[i] = land[a] < 128 ? 0 : plus && plus[a] > 127 ? 4 : minus && minus[a] > 127 ? 5 : his[a] > 127 ? 2 : my[a] > 127 ? 3 : 1; }
  const COL = [[171, 187, 180], [222, 207, 170], [214, 148, 112], [154, 178, 138], [232, 186, 72], [190, 72, 58]];
  for (let y = 0; y < ph; y++) for (let X = 0; X < PW; X++) {
    const i = y * PW + X, k = kind[i], line = (X > 1 && kind[i - 2] !== k) || (y > 1 && kind[i - PW * 2] !== k), hatch = k === 0 && (y % 9 === 0) ? -14 : k === 2 && (X + y) % 13 < 2 ? -20 : k > 3 && (X + PW - (y % PW)) % 12 < 4 ? -34 : 0, grain = ((X * 73 + y * 151 + ((X * y) % 97)) % 11) - 5;
    for (let j = 0; j < 3; j++) d[i * 4 + j] = line ? [58, 50, 50][j] : COL[k][j] + hatch + grain;
    d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // Falze und Gitternetz
  g.strokeStyle = 'rgba(70,58,44,.2)'; g.lineWidth = 1; for (let X = 60; X < PW; X += 120) { g.beginPath(); g.moveTo(X, 0); g.lineTo(X, ph); g.stroke(); } for (let y = 45; y < ph; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(PW, y); g.stroke(); }
  for (const X of [PW / 3, (PW * 2) / 3]) { const z = g.createLinearGradient(X - 14, 0, X + 14, 0); z.addColorStop(0, 'rgba(60,46,30,0)'); z.addColorStop(0.48, 'rgba(60,46,30,.26)'); z.addColorStop(0.52, 'rgba(255,246,220,.4)'); z.addColorStop(1, 'rgba(255,246,220,0)'); g.fillStyle = z; g.fillRect(X - 14, 0, 28, ph); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  return { g, cv, pos };
}
/** Dunkler Rand wie bei altem Papier. */
export function edge(g: Ctx, ph: number): void { const v = g.createRadialGradient(PW / 2, ph / 2, ph * 0.6, PW / 2, ph / 2, PW * 0.62); v.addColorStop(0, 'rgba(40,26,10,0)'); v.addColorStop(1, 'rgba(40,26,10,.42)'); g.fillStyle = v; g.fillRect(0, 0, PW, ph); }
/** Halbe Breite eines Namens. `label` rückt Namen am Rand so weit herein, dass sie ganz im Bild stehen. */
export function labelHalf(g: Ctx, name: string, size: number): number { g.font = `${size}px Marcellus, Georgia, serif`; return g.measureText(name).width / 2 + 8; }
export function label(g: Ctx, name: string, x: number, y: number, size = 26): void { const w = labelHalf(g, name, size), X = Math.max(w, Math.min(PW - w, x)); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(232,218,184,.9)'; g.strokeText(name, X, y); g.fillStyle = INK; g.fillText(name, X, y); }

const landCache = new Map<string, string>(), REDRAW_MS = 3000;
let recent = { key: '', at: 0, url: '' };
/** Karte zu Friedensvertrag und Kriegsbericht: Land, das du bekommst oder abgibst, mit den Städten darin. */
export const landMap = (s: GameState, foe: number, gain: number[], loss: number[], lang: 'de' | 'en'): string => onSight(() => paintLand(s, foe, gain, loss, lang));
function paintLand(s: GameState, foe: number, gain: number[], loss: number[], lang: 'de' | 'en'): string {
  const key = [s.scenarioId, s.player, foe, s.ownerVersion, lang, gain.length, loss.length, gain.reduce((a, c) => (a * 31 + c) >>> 0, 7), loss.reduce((a, c) => (a * 31 + c) >>> 0, 7)].join('|');
  const old = landCache.get(key);
  if (old) return old;
  // Im laufenden Krieg verschiebt sich die Front fast täglich; das Bild neu zu malen dauert spürbar, alle paar Sekunden genügt
  const war = s.wars.some((w) => (w.a === s.player && w.b === foe) || (w.b === s.player && w.a === foe)), rough = war ? [s.scenarioId, s.player, foe, lang, gain.length > 0, loss.length > 0].join('|') : key;
  if (recent.key === rough && performance.now() - recent.at < REDRAW_MS) return recent.url;
  const cap = s.countries[foe].capital, own = s.countries[s.player].capital, all = [...gain, ...loss], near = all.length ? all : [cap, ...planStarts(s, cap).slice(0, 1)], ph = 250;
  const f = cellsFrame(s.W, s.H, mainland(s.W, near, cap), ph, WIDE), plus = new Set(gain), minus = new Set(loss), { g, cv, pos } = sheet(s, f, foe, ph, plus, minus);
  const k = f.w > 160 ? 0.6 : 1; // riesige Länder: kleinere Zeichen, sonst liegt Stadt auf Stadt
  const taken: [number, number, number][] = []; // schon beschriftet: Mitte und halbe Breite. Die größte Stadt zuerst, was nicht mehr passt, bleibt ein Punkt
  for (const c of [...(s.cities ?? [])].sort((a, b) => b.pop - a.pop)) {
    const o = s.owner[c.cell], hit = plus.has(c.cell) || minus.has(c.cell), big = c.cell === cap || c.cell === own; if (o !== foe && o !== s.player) continue;
    const [x, y] = pos(c.cell); if (x < 0 || y < 0 || x > PW || y > ph) continue;
    g.fillStyle = INK; g.beginPath(); g.arc(x, y, (hit || big ? 7 : 4) * k, 0, 7); g.fill(); if (hit) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12.5 * k, 0, 7); g.stroke(); }
    if (!hit && !big) continue;
    const size = (hit ? 38 : 33) * (k < 1 ? 0.76 : 1), half = labelHalf(g, c[lang], size), mid = Math.max(half, Math.min(PW - half, x));
    const Y = (y > ph - 56 ? [y - 20 * k] : [y + 8 + size * 0.95, y - 20 * k]).find((v) => v > size * 0.8 && taken.every(([a, b, w]) => Math.abs(a - mid) > w + half || Math.abs(b - v) > size * 0.9));
    if (Y === undefined) continue;
    taken.push([mid, Y, half]);
    label(g, c[lang], x, Y, size);
  }
  edge(g, ph);
  const url = cv.toDataURL('image/jpeg', 0.94);
  if (landCache.size > 5) landCache.delete(landCache.keys().next().value!);
  landCache.set(key, url);
  recent = { key: rough, at: performance.now(), url };
  return url;
}

let last = { key: '', url: '' };
export const planMap = (s: GameState, foe: number, name: string): string => onSight(() => paintPlan(s, foe, name));
function paintPlan(s: GameState, foe: number, name: string): string {
  const x = s.scheme?.foe === foe ? s.scheme : undefined, target = s.countries[foe].capital;
  const key = [s.scenarioId, s.player, foe, target, s.ownerVersion, name, x?.done.join(), !!x?.out, !!x?.hit].join('|');
  if (last.key === key) return last.url;
  const starts = planStarts(s, target), { g, cv, pos } = sheet(s, planFrame(s.W, s.H, target, starts[0] ?? target), foe, PH);
  const [tx, ty] = pos(target), done = new Set(x?.done ?? []);
  for (const c of s.cities ?? []) { const o = s.owner[c.cell]; if (o === NONE || (o !== foe && o !== s.player) || c.cell === target) continue; const [X, y] = pos(c.cell); g.fillStyle = INK; g.beginPath(); g.arc(X, y, 3.4, 0, 7); g.fill(); if (done.has('scout') && o === foe) { g.strokeStyle = BLUE; g.lineWidth = 2; g.beginPath(); g.arc(X, y, 11, 0, 7); g.stroke(); } }
  /** Pfeil mit dem Stift, leicht gebogen; vom Rand her, wenn das Land außerhalb liegt. */
  const arrow = (cell: number, bend: number, w: number, col: string, dash = false, to: [number, number] = [tx, ty], stop = 26) => {
    let [ax, ay] = pos(cell); const L0 = Math.hypot(to[0] - ax, to[1] - ay) || 1, ux = (to[0] - ax) / L0, uy = (to[1] - ay) / L0, back = Math.max(Math.min(46, L0 * 0.4), 130 - L0);
    ax -= ux * back; ay -= uy * back; ax = Math.max(16, Math.min(PW - 16, ax)); ay = Math.max(16, Math.min(PH - 16, ay));
    const bx = to[0] - ux * stop, by = to[1] - uy * stop, L = Math.hypot(bx - ax, by - ay), mx = (ax + bx) / 2 - uy * L * bend, my2 = (ay + by) / 2 + ux * L * bend, a = Math.atan2(by - my2, bx - mx), n = w * 2.4;
    g.strokeStyle = col; g.fillStyle = col; g.globalAlpha = 0.88; g.lineWidth = w; g.setLineDash(dash ? [w * 2, w * 2.2] : []); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx, my2, bx - Math.cos(a) * n, by - Math.sin(a) * n); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - Math.cos(a - 0.5) * n * 1.7, by - Math.sin(a - 0.5) * n * 1.7); g.lineTo(bx - Math.cos(a + 0.5) * n * 1.7, by - Math.sin(a + 0.5) * n * 1.7); g.closePath(); g.fill(); g.globalAlpha = 1;
    return [ax, ay] as const;
  };
  if (done.has('ruse') && starts.length) { const [sx, sy] = pos(starts[starts.length - 1]), side = sy > ty ? 1 : -1; arrow(starts[starts.length - 1], -0.2, 5, BLUE, true, [tx + (tx > sx ? 40 : -40), ty + side * PH * 0.3], 0); }
  starts.forEach((c, i) => {
    // Flanken treffen seitlich versetzt ein, sonst liegen die Spitzen übereinander
    const [X, y] = pos(c), [x0, y0] = pos(starts[0]), side = Math.sign((x0 - tx) * (y - ty) - (y0 - ty) * (X - tx)) || 1, L = Math.hypot(X - tx, y - ty) || 1;
    const [ax, ay] = arrow(c, i ? 0.2 * side : 0.06, i ? 6 : 10, RED, false, i ? [tx - ((y - ty) / L) * 20 * side, ty + ((X - tx) / L) * 20 * side] : [tx, ty], i ? 32 : 26);
    if (done.has('stock')) { g.fillStyle = '#7b5a34'; g.strokeStyle = INK; g.lineWidth = 1.6; for (const [dx, dy] of [[-9, 3], [3, 3], [-3, -8]]) { g.fillRect(ax + dx, ay + dy, 11, 10); g.strokeRect(ax + dx, ay + dy, 11, 10); } }
  });
  // Ziel: Stern im Doppelkreis mit Namen
  g.strokeStyle = RED; g.lineWidth = 3; for (const r of [15, 21]) { g.beginPath(); g.arc(tx, ty, r, 0.2, 6.4); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4 : 9.5; g.lineTo(tx + Math.cos(a) * r, ty + Math.sin(a) * r); } g.fill();
  label(g, name, tx, ty < PH - 60 ? ty + 46 : ty - 30);
  if (done.has('cause')) { g.save(); g.translate(48, PH - 48); g.fillStyle = '#efe4c6'; g.strokeStyle = 'rgba(60,46,30,.5)'; g.lineWidth = 1; g.rotate(-0.12); g.fillRect(-26, -34, 52, 62); g.strokeRect(-26, -34, 52, 62); g.fillStyle = 'rgba(42,42,51,.6)'; for (let i = 0; i < 5; i++) g.fillRect(-18, -25 + i * 8, i === 4 ? 20 : 36, 2.4); g.fillStyle = RED; g.beginPath(); g.arc(13, 18, 9, 0, 7); g.fill(); g.restore(); }
  // Stempel
  const word = t(x?.out ? 'wp_stamp_out' : 'wp_stamp').toUpperCase(), right = tx < PW / 2; g.save(); g.translate(right ? PW - 110 : 110, 44); g.rotate(-0.1); g.font = '700 30px "Barlow Semi Condensed", sans-serif'; const tw = g.measureText(word).width + 26; g.globalAlpha = 0.8; g.strokeStyle = RED; g.fillStyle = RED; g.lineWidth = 3.5; g.strokeRect(-tw / 2, -21, tw, 42); g.fillText(word, 0, 11); g.restore();
  edge(g, PH);
  last = { key, url: cv.toDataURL('image/jpeg', 0.94) };
  return last.url;
}
