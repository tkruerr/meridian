// Tiere auf der nahen Karte: kleine Herden in ihrer Heimat, die langsam hin und her ziehen.
// Alle stehen in einer Ebene mit einem Bilderbogen. Bewegt wird nur, wenn sie zu sehen sind.

import { Particle, ParticleContainer, Rectangle, Texture } from 'pixi.js';
import type { GameState } from '../sim';

export const FAUNA_ZOOM = 1.9; // ab hier blenden die Tiere ein
export const FAUNA = ['elephant', 'giraffe', 'lion', 'camel', 'dromedary', 'kangaroo', 'reindeer', 'bison', 'bear', 'polar', 'panda', 'llama', 'horse', 'tiger', 'deer', 'sheep', 'cow'] as const;
export type FaunaKind = (typeof FAUNA)[number];

/** Heimat der Herden: Breite, Länge. */
export const HERDS: Record<FaunaKind, readonly (readonly [number, number])[]> = {
  elephant: [[-2.5, 37.2], [-19.5, 23.5], [-8, 36], [13.5, 77], [16.5, 100], [3, 18]],
  giraffe: [[-3.5, 34.5], [-23, 31], [13.5, 3.5], [-19, 16.5]],
  lion: [[-1.5, 35.4], [-24.5, 21], [9, 21], [-13, 31.5]],
  camel: [[43, 104], [44, 63], [40, 90]],
  dromedary: [[25, 3], [22, 27], [20, 50], [29, 42], [20, -8], [27, 71.5], [9, 46]],
  kangaroo: [[-24, 133], [-30, 144], [-28, 122], [-20, 143], [-32, 137]],
  reindeer: [[67, 24], [68.5, 70], [67, 110], [65, -150], [64, -105], [66, 145]],
  bison: [[44, -106], [41, -100], [52, -112], [37, -98]],
  bear: [[56, -122], [61, 92], [58, 48], [45.8, 25], [57, 158], [63, -145]],
  polar: [[72, -92], [73, 100], [71, -53], [72, 58]],
  panda: [[31.5, 104], [33, 107.5]],
  llama: [[-16.5, -69.5], [-12.5, -74.5], [-23, -66.5]],
  horse: [[47, 100], [49, 68], [-36, -64], [46, 109], [47.3, 20]],
  tiger: [[22, 80.5], [48, 135], [1, 102], [25, 95]],
  deer: [[51.2, 9.3], [53.4, 17], [47, 4.5], [57.2, 14.5], [42, -76]],
  sheep: [[53.2, -7.8], [57, -4.4], [-44, 170.5], [40, -4.6], [39, 34], [44.6, 2.6]],
  cow: [[47.9, 10.6], [52.9, 6.4], [46.6, -0.4], [-19, -51], [-33.5, -60], [41, -92], [50.4, 31.5]],
};

export interface Herd { x: number; y: number; kind: FaunaKind; at: number }
/** Standorte in Zellen. Wo Wasser, eine Stadt oder ein Vorkommen ist, rückt die Herde ein Stück; findet sie nichts, bleibt sie weg. */
export function herds(s: Pick<GameState, 'W' | 'H' | 'terrain' | 'cities' | 'deposits'>): Herd[] {
  const { W, H, terrain } = s, out: Herd[] = [], towns = [...(s.cities ?? []).map((c) => c.cell), ...(s.deposits ?? []).map((d) => d[1])].map((c) => [c % W, Math.floor(c / W)] as const);
  const free = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) if (y + dy < 0 || y + dy >= H || !(terrain[(y + dy) * W + ((x + dx + W) % W)] > 0)) return false;
    return out.every((h) => Math.abs(h.x - x) > 7 || Math.abs(h.y - y) > 3) && towns.every(([a, b]) => Math.abs(a - x) > 4 || Math.abs(b - y) > 2);
  };
  for (const kind of FAUNA) for (const [lat, lon] of HERDS[kind]) {
    const x0 = Math.round(((lon + 180) * W) / 360), y0 = Math.round(((90 - lat) * W) / 360);
    let best: [number, number] | null = null, far = 99;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -9; dx <= 9; dx++) { const d = Math.hypot(dx, dy); if (d < far && free(x0 + dx, y0 + dy)) { far = d; best = [x0 + dx, y0 + dy]; } }
    if (best) out.push({ x: best[0] + 0.5, y: best[1] + 0.5, kind, at: out.length });
  }
  return out;
}

type Ctx = CanvasRenderingContext2D;
/** Schrittweise Zeichnung nach rechts blickend, Füße bei y = 54 in einem Feld von 64 Bildpunkten. */
export function drawBeast(c: Ctx, kind: FaunaKind, step: 0 | 1): void {
  c.lineCap = c.lineJoin = 'round';
  const oval = (x: number, y: number, a: number, b: number, col: string, turn = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); c.fill(); };
  const line = (w: number, col: string, ...p: number[]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const legs = (x1: number, x2: number, top: number, w: number, near: string, back: string) => {
    const d = step ? 3.4 : 0.6;
    line(w, back, x1 + 2.5, top, x1 + 2.5 + d, 53); line(w, back, x2 - 2.5, top, x2 - 2.5 - d, 53);
    line(w, near, x1, top, x1 - d, 54); line(w, near, x2, top, x2 + d, 54);
  };
  oval(34, 55, 19, 3.6, 'rgba(9,18,30,.3)');
  switch (kind) {
    case 'elephant':
      legs(21, 37, 40, 6.5, '#7d8189', '#5d626b'); oval(28, 33, 15, 11, '#8b9098'); oval(26, 28, 11, 5, '#a4a9b0');
      oval(45, 29, 7.5, 7.5, '#8b9098'); line(4, '#8b9098', 50, 32, 54, 40, 53, 48); line(2, '#f2ead8', 49, 36, 55, 37.5); oval(40, 30, 5, 7.5, '#6c717a', 0.2); line(1.8, '#5d626b', 13.5, 31, 11, 41); oval(48, 27.5, 1.1, 1.1, '#1a1d22'); break;
    case 'giraffe':
      legs(22, 36, 34, 3, '#c98f45', '#9a6a30'); oval(29, 32, 10.5, 6, '#dba657'); line(5.5, '#dba657', 37, 30, 44, 12); oval(47, 10, 5, 2.8, '#dba657', 0.25); line(1.4, '#7a4f22', 43.5, 8, 43, 4.5);
      for (const [x, y] of [[23, 31], [29, 29], [34, 33], [28, 35], [38, 27], [40.5, 20], [43, 14]]) oval(x, y, 1.9, 1.7, '#8a5524'); line(1.4, '#7a4f22', 19, 31, 16, 40); break;
    case 'lion':
      legs(20, 36, 44, 4, '#c08a45', '#93662f'); oval(28, 41, 13, 6.2, '#d3a05a'); oval(42, 36, 9, 9.5, '#7b4a22'); oval(44.5, 36.5, 5.4, 5.8, '#e0b06a'); line(1.8, '#c08a45', 15.5, 40, 10, 36, 9, 30); oval(9, 29, 2, 2.4, '#7b4a22'); oval(46.5, 35, 1, 1, '#1a1d22'); oval(49, 38, 1.4, 1, '#4a2c16'); break;
    case 'dromedary':
      legs(21, 37, 38, 3.2, '#b98b55', '#8a6338'); oval(29, 35, 13, 6, '#d8ad75'); oval(29.5, 28.5, 6.6, 6.4, '#d8ad75'); oval(28, 26, 3.6, 2.8, '#ecca98'); line(5, '#d8ad75', 41, 35, 47, 34, 50, 23); oval(53, 21.5, 4.8, 2.9, '#d8ad75', 0.1); line(1.6, '#8a6338', 16.5, 33, 14, 42); oval(53, 20.6, 0.9, 0.9, '#1a1d22'); break;
    case 'camel':
      legs(21, 37, 38, 3.2, '#b98b55', '#8a6338'); oval(29, 35, 13, 6.5, '#cfa06a'); oval(25, 28, 5, 6, '#cfa06a'); oval(34, 28.5, 4.6, 5.6, '#cfa06a'); line(5, '#cfa06a', 41, 35, 47, 34, 50, 23); oval(53, 21.5, 4.8, 2.9, '#cfa06a', 0.1); oval(24, 26, 2.6, 2.6, '#e3bd8c'); oval(33, 26.5, 2.4, 2.4, '#e3bd8c'); line(1.6, '#8a6338', 16.5, 33, 14, 42); oval(53, 20.6, 0.9, 0.9, '#1a1d22'); break;
    case 'kangaroo': {
      const u = step ? -6 : 0; // hüpft
      line(4, '#a8683c', 26, 42 + u, 14, 50 + u, 6, 48 + u); oval(29, 38 + u, 8.5, 10.5, '#b9764a', 0.5); oval(31, 40 + u, 4.5, 7, '#dba981', 0.5); line(4.6, '#a8683c', 27, 45 + u, 33, 49 + u * 0.7, step ? 24 : 36, step ? 53 : 54);
      line(5, '#b9764a', 34, 31 + u, 38, 23 + u); oval(41, 21 + u, 5, 3.2, '#b9764a', 0.3); line(2.4, '#b9764a', 38, 19 + u, 36, 12 + u); line(2.4, '#a8683c', 40, 18 + u, 40, 11 + u); line(2.6, '#a8683c', 36, 33 + u, 41, 37 + u); oval(42, 20 + u, 0.9, 0.9, '#1a1d22'); break;
    }
    case 'reindeer':
      legs(21, 36, 39, 2.8, '#6d5140', '#4e3a2e'); oval(28, 36, 12, 6.4, '#86654f'); line(6, '#d9cdbd', 38, 34, 43, 26); oval(47, 25, 5, 3, '#86654f', 0.3); line(1.7, '#e8dcc4', 43, 22, 38, 15, 40, 7); line(1.7, '#e8dcc4', 39, 15, 34, 12); line(1.7, '#e8dcc4', 44, 21, 46, 13, 51, 9); line(1.7, '#e8dcc4', 46, 14, 43, 9); oval(16.5, 34, 2.4, 2.6, '#e8dcc4'); oval(47, 24.3, 0.9, 0.9, '#1a1d22'); break;
    case 'bison':
      legs(20, 37, 42, 3.6, '#4a3325', '#35241a'); oval(26, 37, 12, 7.5, '#6b4a33'); oval(37, 32, 10.5, 10.5, '#4f3524'); oval(46, 37.5, 6, 6.8, '#3b271b'); line(2, '#e8dcc4', 45, 31, 47.5, 27.5); oval(45, 44, 2.6, 3.6, '#2b1c13'); line(1.8, '#35241a', 14.5, 35, 12, 43); oval(48.5, 36, 0.9, 0.9, '#e8dcc4'); break;
    case 'bear': case 'polar': {
      const [a, b, d] = kind === 'bear' ? ['#7a5236', '#5c3c27', '#96694a'] : ['#e9ecec', '#b9c3c8', '#ffffff'];
      legs(20, 37, 41, 6, a, b); oval(28, 36, 14, 9.5, a); oval(27, 31.5, 10, 4, d); oval(44, 33, 6.8, 6.2, a); oval(50, 35, 3.4, 2.6, d); oval(41, 27.5, 2.3, 2.3, b); oval(52.4, 34.2, 1.2, 1, '#1a1d22'); oval(46, 32, 0.9, 0.9, '#1a1d22'); break;
    }
    case 'panda':
      legs(21, 36, 42, 6.4, '#22262c', '#15181c'); oval(28, 37, 13, 9.5, '#eef0ec'); oval(37, 37, 5, 8.6, '#22262c'); oval(44, 30, 8, 7.4, '#eef0ec'); oval(39, 23.5, 2.9, 2.9, '#22262c'); oval(48.5, 23.8, 2.7, 2.7, '#22262c'); oval(46.5, 29, 2.1, 2.5, '#22262c', 0.4); oval(50.5, 32, 1.4, 1, '#22262c'); break;
    case 'deer':
      legs(21, 36, 39, 2.7, '#8a5230', '#643a21'); oval(28, 36, 11.5, 6, '#a9683d'); oval(27, 39, 8, 2.6, '#c98f62'); line(5.4, '#a9683d', 37, 34, 43, 24); oval(47, 23, 4.8, 2.8, '#a9683d', 0.3); line(1.6, '#d8c39c', 43, 20, 39, 13, 41, 6); line(1.6, '#d8c39c', 39.5, 13, 35, 10); line(1.6, '#d8c39c', 44, 20, 47, 13, 46, 7); line(1.6, '#d8c39c', 47, 13, 51, 10); oval(16.8, 34.5, 2.2, 2.6, '#efe4d0'); oval(47, 22.3, 0.9, 0.9, '#1a1d22'); break;
    case 'sheep':
      legs(22, 35, 44, 3, '#3a3634', '#2a2725'); for (const [x, y, r] of [[21, 38, 6.4], [28, 35, 7.2], [35, 38, 6.4], [28, 42, 7.4], [22, 42, 5.6], [34, 42, 5.6]]) oval(x, y, r, r * 0.92, '#e9e4d6'); oval(26, 34, 5, 3, '#fbf8ef'); oval(42.5, 37, 4.8, 3.8, '#3a3634', 0.3); oval(39.5, 34, 2.6, 1.5, '#2a2725', -0.4); oval(43.5, 36, 0.8, 0.8, '#e9e4d6'); break;
    case 'cow':
      legs(20, 37, 41, 3.8, '#efe9dd', '#b9b1a3'); oval(28, 36.5, 13, 7.6, '#efe9dd'); oval(23, 34, 5, 4.2, '#6a4129', 0.3); oval(33, 38, 4.4, 3.8, '#6a4129', -0.3); oval(27, 44.6, 3, 1.8, '#e2a99a'); line(6, '#6a4129', 39, 33, 43, 29); oval(46.5, 28.5, 5, 4, '#6a4129', 0.4); oval(50.5, 31, 2.6, 2.2, '#e2a99a'); line(1.8, '#f2ead8', 43.5, 24.5, 42.5, 21); line(1.8, '#f2ead8', 46.5, 24.2, 48, 21); line(1.7, '#b9b1a3', 15, 33, 12, 43); oval(47, 27.4, 0.9, 0.9, '#1a1d22'); break;
    case 'llama':
      legs(23, 36, 40, 3.4, '#d8c6a6', '#a8946f'); oval(29, 36, 11, 7.4, '#efe2c8'); line(6, '#efe2c8', 38, 34, 42, 18); oval(45, 16, 4.8, 3.2, '#efe2c8', 0.15); line(2, '#d8c6a6', 41.5, 14, 41, 8.5); line(2, '#d8c6a6', 44, 13, 44.5, 8); c.fillStyle = '#c4483f'; c.fillRect(24, 29, 10, 6); c.fillStyle = '#e8b843'; c.fillRect(24, 31.4, 10, 1.4); oval(18.5, 33, 2.4, 3.2, '#d8c6a6'); oval(46, 15.2, 0.9, 0.9, '#1a1d22'); break;
    case 'horse':
      legs(20, 36, 38, 3, '#6a4129', '#4a2c1b'); oval(28, 34, 12.5, 6.4, '#85543a'); line(6.6, '#85543a', 38, 32, 44, 21); oval(48, 20.5, 5.6, 2.9, '#85543a', 0.5); line(3, '#2b1a11', 36, 27, 42, 16.5); line(3, '#2b1a11', 16, 31, 11, 36, 10, 44); line(1.8, '#6a4129', 44, 17.5, 44.5, 14); oval(47.5, 19.3, 0.9, 0.9, '#1a1d22'); break;
    case 'tiger':
      legs(20, 37, 43, 4.2, '#d8803a', '#a55c25'); oval(28, 40, 14, 6.6, '#e58f45'); oval(29, 43.5, 10, 2.6, '#f4e6d0'); oval(44, 35, 6.6, 6, '#e58f45'); oval(47.5, 37.5, 3, 2.3, '#f4e6d0'); oval(40.5, 29.8, 1.9, 1.9, '#a55c25'); line(2.8, '#e58f45', 15, 39, 9, 36, 8, 29);
      for (const x of [19, 24, 29, 34]) line(1.7, '#2b1a11', x, 34.5, x - 1.4, 39.5); line(1.5, '#2b1a11', 41, 32, 43, 30.5); line(1.8, '#2b1a11', 8, 31, 8, 29); oval(46, 34, 0.9, 0.9, '#1a1d22'); break;
  }
}

const PX = 64, MANY: Partial<Record<FaunaKind, number>> = { lion: 2, deer: 2, bear: 1, polar: 1, panda: 2, tiger: 1, giraffe: 2 };
/** Alle Herden als eine Ebene. `move` lässt sie ziehen (Sekunden). */
export function faunaLayer(s: GameState, cell: number): { view: ParticleContainer; list: Herd[]; move: (t: number) => void } {
  const cv = document.createElement('canvas'); cv.width = PX * FAUNA.length; cv.height = PX * 2;
  const c = cv.getContext('2d')!;
  FAUNA.forEach((k, i) => { for (const v of [0, 1] as const) { c.save(); c.translate(i * PX, v * PX); drawBeast(c, k, v); c.restore(); } });
  const base = Texture.from(cv); base.source.autoGenerateMipmaps = true; base.source.scaleMode = 'linear';
  const tex = FAUNA.map((_, i) => [0, 1].map((v) => new Texture({ source: base.source, frame: new Rectangle(i * PX, v * PX, PX, PX) })));
  const view = new ParticleContainer({ texture: base, dynamicProperties: { position: true, vertex: true, rotation: false, color: false, uvs: true }, boundsArea: new Rectangle(0, 0, s.W * cell, s.H * cell) });
  view.eventMode = 'none';
  const all: { p: Particle; x: number; y: number; at: number; k: number; t: Texture[] }[] = [];
  const list = herds(s);
  for (const h of list) {
    const n = MANY[h.kind] ?? 3;
    // die hinteren zuerst, damit die vorderen sie verdecken
    for (let i = 0; i < n; i++) {
      const k = ((i === 1 ? 0.72 : 1) * cell * 2.5) / PX, x = (h.x + (i - (n - 1) / 2) * 1.35) * cell, y = (h.y + (i % 2 ? 0.55 : -0.1)) * cell, t = tex[FAUNA.indexOf(h.kind)];
      const p = new Particle({ texture: t[0], x, y, scaleX: k, scaleY: k, anchorX: 0.5, anchorY: 0.85 });
      view.addParticle(p); all.push({ p, x, y, at: h.at * 7.3 + i * 0.35, k, t });
    }
  }
  return { view, list, move(t) {
    for (const a of all) {
      // 24 Sekunden je Runde: hin, grasen, zurück, grasen
      const u = ((t + a.at) / 24) % 1, go = u < 0.32 ? u / 0.32 : u < 0.5 ? 1 : u < 0.82 ? 1 - (u - 0.5) / 0.32 : 0, walks = u < 0.32 || (u >= 0.5 && u < 0.82);
      a.p.x = a.x + (go - 0.5) * cell * 1.7; a.p.scaleX = u < 0.5 ? a.k : -a.k;
      a.p.texture = a.t[walks && Math.floor((t + a.at) * 3) % 2 ? 1 : 0];
    }
  } };
}
