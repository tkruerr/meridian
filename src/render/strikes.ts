// Fernschläge auf der Karte: Bomberstaffel, Rakete, Atomrakete und Abwehr.
// Alles in Weltkoordinaten; u ist ein Bildpunkt, q die Größe der Wirkung am Ziel.

import type { Graphics, Texture } from 'pixi.js';
import type { StrikeKind } from '../sim';

export interface Blast { x: number; y: number; t: number; kind?: StrikeKind; fx?: number; fy?: number; flight?: number; shot?: boolean; flag?: number; tag?: string; big?: boolean; point?: boolean }
const INK = 0x0b1624, IVORY = 0xf4efe3, GOLD = 0xe6b93f, FIRE = 0xee4a2c, FLAME = 0xffb060, SMOKE = 0x20242c;
const SHOT_AT = 0.84; // so weit kommt ein abgefangenes Geschoss
const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

/** Dauer der ganzen Darstellung in Millisekunden. */
export const blastTime = (m: Blast): number => (m.flight ?? 0) + (m.shot ? 1300 : m.kind === 'nuke' ? 5200 : m.kind === 'air' ? 2200 : 1900);

const BODY = [12, 0, 7, -3.2, -7, -3.2, -11, -7.5, -11, -2.4, -11, 2.4, -11, 7.5, -7, 3.2, 7, 3.2];
const JET = [12, 0, 4, -2, -3, -10, -6, -10, -3, -2.4, -8, -2, -11, -5.5, -12.5, -5.5, -11, 0, -12.5, 5.5, -11, 5.5, -8, 2, -3, 2.4, -6, 10, -3, 10, 4, 2];

function shape(g: Graphics, pts: number[], x: number, y: number, w: number, s: number, color: number, alpha = 1): void {
  const c = Math.cos(w), n = Math.sin(w), at = (dx: number, dy: number) => pts.map((_, i) => (i % 2 ? y + dy + (pts[i - 1] * n + pts[i] * c) * s : x + dx + (pts[i] * c - pts[i + 1] * n) * s));
  g.poly(at(2.5 * s, 5 * s)).fill({ color: 0x000000, alpha: 0.25 * alpha }); // Schatten: fliegt über der Karte
  g.poly(at(0, 0)).fill({ color, alpha }).stroke({ color: INK, width: 1.3 * s, alpha, join: 'round' });
}

/** Rauchfahne, hinten breit und blass, vorn schmal und dicht; dunkler Saum für helle Länder. */
function trail(g: Graphics, arc: (k: number) => [number, number], from: number, to: number, w: number, alpha: number): void {
  const n = 16;
  for (const [extra, color, a0] of [[1.8, SMOKE, 0.3], [0, IVORY, 0.85]] as const) for (let i = 0; i < n; i++) {
    const a = arc(from + ((to - from) * i) / n), b = arc(from + ((to - from) * (i + 1)) / n), q = (i + 1) / n;
    g.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ color, width: w * (1.7 - q) + extra * w * 0.5, alpha: a0 * q * alpha, cap: 'butt' });
  }
}

/** Einschlag: Blitz, Druckring, Trümmer und Rauch. k läuft von 0 bis 1. */
function burst(g: Graphics, x: number, y: number, k: number, q: number, u: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  const f = Math.min(1, k / 0.32), s = Math.min(1, k * 1.6);
  for (let i = 0; i < 6; i++) {
    const n = noise(seed + i);
    g.circle(x + ((i - 2.5) * 5 + (n - 0.5) * 8) * q * (0.6 + s * 0.6), y - (4 + 24 * s * (0.4 + n)) * q, (5 + 9 * s) * q).fill({ color: i % 2 ? SMOKE : 0x3a3a42, alpha: 0.55 * (1 - k) });
  }
  if (k < 0.75) g.ellipse(x, y, 13 * q, 5.5 * q).fill({ color: 0x2a1512, alpha: 0.5 * (1 - k / 0.75) }); // Brandfleck
  if (f >= 1) return;
  g.circle(x, y, (8 + 26 * f) * q).stroke({ color: 0xffd9a0, width: 2.6 * u * (1 - f), alpha: 1 - f });
  g.star(x, y, 11, (12 + 18 * f) * q, (6 + 9 * f) * q, seed).fill({ color: FIRE, alpha: 0.95 * (1 - f) });
  g.star(x, y, 9, (8 + 10 * f) * q, (4 + 5 * f) * q, seed + 1).fill({ color: FLAME, alpha: 0.95 * (1 - f) });
  g.circle(x, y, (7 - 3 * f) * q).fill({ color: 0xfff0c8, alpha: 1 - f * 0.7 });
  for (let i = 0; i < 10; i++) {
    const w = noise(seed + i * 3.1) * Math.PI * 2, v = (16 + 22 * noise(i + seed)) * f * q;
    g.circle(x + Math.cos(w) * v, y + Math.sin(w) * v * 0.8 + 14 * f * f * q, 1.7 * q).fill({ color: FLAME, alpha: 1 - f });
  }
}

/** Atomexplosion: Blitz, Druckwelle, Staubkranz und Pilz mit Licht- und Schattenseite. */
function mushroom(g: Graphics, x: number, y: number, t: number, q: number, u: number): void {
  const k = Math.min(1, t / 5200), rise = 1 - (1 - Math.min(1, k * 1.25)) ** 3, a = Math.min(1, (1 - k) * 2.4), glow = Math.max(0, 1 - k * 1.5);
  for (const lag of [0, 0.07]) { const r = Math.max(0, 1 - (1 - Math.max(0, k * 1.6 - lag)) ** 2); if (k * 1.6 - lag < 1) g.ellipse(x, y, (16 + 165 * r) * q, (10 + 104 * r) * q).stroke({ color: 0xffe9b8, width: (lag ? 1.6 : 4.5) * u * (1 - r * 0.7), alpha: 0.85 * (1 - r) }); }
  g.ellipse(x, y, 46 * rise * q, 19 * rise * q).fill({ color: 0x23140f, alpha: 0.4 * a });
  // Staubkranz am Boden
  for (let i = 0; i < 12; i++) { const w = (i / 12) * Math.PI * 2, c = Math.cos(w) * 38 * rise * q, h = Math.sin(w) * 13 * rise * q; g.circle(x + c, y + h - 2 * q, (5 + 6 * rise * (0.7 + 0.5 * noise(i))) * q).fill({ color: h > 0 ? 0x8d6a55 : 0x6a4d42, alpha: 0.7 * a }); }
  const top = y - 78 * rise * q, sw = 5 + 3 * rise;
  // Stiel mit heller Seite
  const stem = (l: number, r: number, color: number, alpha: number) => g.moveTo(x + (l * 2.6) * q, y).quadraticCurveTo(x + l * 0.7 * q, y - 14 * q * rise, x + l * q, top).lineTo(x + r * q, top).quadraticCurveTo(x + r * 0.7 * q, y - 14 * q * rise, x + r * 2.6 * q, y).closePath().fill({ color, alpha });
  stem(-sw, sw, 0x7a3b2c, 0.95 * a); stem(-sw * 0.5, sw * 0.7, 0xe07a42, (0.35 + 0.6 * glow) * a);
  g.ellipse(x, y - 34 * rise * q, 15 * rise * q, 4.4 * rise * q).fill({ color: 0xd9b795, alpha: 0.5 * a }); // Kondensring
  // Hut: hintere Ballen dunkel, vordere hell, von innen glühend
  const ball = (i: number, n: number, rx: number, ry: number, r: number, dy: number, color: number) => { const w = (i / n) * Math.PI * 2 + t / 3200; g.circle(x + Math.cos(w) * rx * rise * q, top + (Math.sin(w) * ry + dy) * rise * q, r * (0.35 + 0.65 * rise) * q).fill({ color, alpha: a }); };
  for (let i = 0; i < 11; i++) ball(i, 11, 28, 9, 12, 2, 0x5e2c26);
  for (let i = 0; i < 9; i++) ball(i, 9, 21, 7, 12, -4, 0xa84b34);
  for (let i = 0; i < 7; i++) ball(i, 7, 13, 5, 10, -9, 0xe08a4c);
  g.ellipse(x - 3 * rise * q, top - 13 * rise * q, 16 * rise * q, 7 * rise * q).fill({ color: 0xffd694, alpha: (0.35 + 0.6 * glow) * a });
  if (t < 520) { const f = t / 520; g.circle(x, y, (40 + 120 * f) * q).fill({ color: 0xfffbe8, alpha: 0.95 * (1 - f) }); g.circle(x, y, (26 + 40 * f) * q).fill({ color: 0xffffff, alpha: 1 - f }); }
}

/** Ein Fernschlag zum Zeitpunkt ms nach dem Start. */
export function drawStrike(g: Graphics, m: Blast, ms: number, u: number, size: number): void {
  const flight = m.flight ?? 0, fx = m.fx ?? m.x, fy = m.fy ?? m.y, dx = m.x - fx, dy = m.y - fy, d = Math.hypot(dx, dy) || 1, air = m.kind === 'air', nuke = m.kind === 'nuke';
  const end = m.shot ? SHOT_AT : 1, lift = air ? 0.12 : 0.32, q = size * u, seed = m.x + m.y, t = ms - flight;
  const arc = (k: number): [number, number] => [fx + dx * k, fy + dy * k - Math.sin(Math.min(1, k) * Math.PI) * d * lift];
  const heading = (k: number) => { const a = arc(k - 0.012), b = arc(k); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  if (flight) {
    const run = (ms / flight) * end, k = air && !m.shot ? run : Math.min(end, run), fade = t > 0 ? Math.max(0, 1 - t / 900) : 1;
    if (!air) {
      if (ms < 700) for (let i = 0; i < 6; i++) { const z = ms / 700; g.circle(fx + (i - 2.5) * 5 * q * (0.5 + z), fy - 2 * q, (4 + 6 * z) * q).fill({ color: 0xc9c4ba, alpha: 0.6 * (1 - z) }); } // Startwolke
      if (fade > 0) trail(g, arc, Math.max(0, Math.min(k, end) - 0.5), Math.min(k, end), (nuke ? 3.4 : 2.6) * u, fade);
    } else if (fade > 0) {
      // Staffel im Keil; nach dem Abwurf dreht sie ab und verschwindet
      const w = heading(Math.min(k, 1)), c = Math.cos(w), n = Math.sin(w);
      for (let i = m.shot ? 1 : 0; i < 3; i++) {
        const [x0, y0] = arc(Math.min(k, 1)), over = Math.max(0, k - 1) * d, back = i ? 17 : 0, side = i === 1 ? -14 : i ? 14 : 0;
        const x = x0 + c * over - (back * c + side * n) * u, y = y0 + n * over - (back * n - side * c) * u - over * 0.35;
        for (const s of [-3, 3]) g.moveTo(x - (12 * c + s * n) * u, y - (12 * n - s * c) * u).lineTo(x - (42 * c + s * n) * u, y - (42 * n - s * c) * u).stroke({ color: IVORY, width: 1.3 * u, alpha: 0.45 * fade });
        shape(g, JET, x, y, w - Math.min(0.5, over / d), 1.05 * u, IVORY, fade);
      }
    }
    if (ms < flight && !air) {
      const [x, y] = arc(k), w = heading(k), c = Math.cos(w), n = Math.sin(w), flick = 0.8 + 0.4 * noise(Math.floor(ms / 45)), s = nuke ? 1.35 : 1.1;
      g.circle(x - c * 13 * s * u, y - n * 13 * s * u, 9 * s * u * flick).fill({ color: FLAME, alpha: 0.35 });
      g.poly([x - (10 * c - 3 * n) * s * u, y - (10 * n + 3 * c) * s * u, x - 25 * flick * c * s * u, y - 25 * flick * n * s * u, x - (10 * c + 3 * n) * s * u, y - (10 * n - 3 * c) * s * u]).fill({ color: 0xffd27a });
      shape(g, BODY, x, y, w, s * u, nuke ? GOLD : IVORY);
    }
    // Abwehr: eine Abfangrakete steigt vom Ziel auf und trifft
    if (m.shot && !air) {
      const [hx, hy] = arc(end), z = Math.min(1, (ms - flight * 0.55) / (flight * 0.45)), up = (k2: number): [number, number] => [m.x + (hx - m.x) * k2 * k2, m.y + (hy - m.y) * k2];
      if (z > 0 && fade > 0) { trail(g, up, 0, z, 2 * u, fade); if (z < 1) { const [ax, ay] = up(Math.max(0, z - 0.03)), [bx, by] = up(z); shape(g, BODY, bx, by, Math.atan2(by - ay, bx - ax), 0.8 * u, 0x8fd0ff); } }
    }
    if (m.shot && air) {
      // Eine Maschine stürzt brennend ab
      const [x0, y0] = arc(Math.min(k, end)), z = Math.max(0, Math.min(1, t / 900)), w = heading(end) + z * 1.1, x = x0 + Math.cos(heading(end)) * 34 * z * u, y = y0 + 46 * z * z * u;
      for (let i = 0; i < 8 && t > 0; i++) { const b = z * (i / 8); g.circle(x0 + Math.cos(heading(end)) * 34 * b * u, y0 + 46 * b * b * u - (z - b) * 8 * u, (3 + 7 * (z - b)) * u).fill({ color: i > 5 ? FIRE : SMOKE, alpha: 0.6 * fade }); }
      if (z < 1) shape(g, JET, x, y, w, 1.05 * u, IVORY); else burst(g, x, y, (t - 900) / 400, q * 0.7, u, seed);
    }
    if (t < 0) return;
  }
  if (m.shot) {
    const k = Math.min(1, t / 1300), [x, y] = arc(end), f = Math.min(1, t / 380);
    for (let i = 0; i < 5; i++) g.circle(x + (i - 2) * 7 * q * (0.5 + k), y - (noise(seed + i) * 8 + 6 * k) * q, (5 + 8 * k) * q).fill({ color: 0x5a5a66, alpha: 0.45 * (1 - k) });
    g.circle(x, y, (8 + 34 * f) * q).stroke({ color: 0xbfe6ff, width: 3 * u * (1 - f), alpha: 1 - f });
    g.star(x, y, 10, (12 + 16 * f) * q, (5 + 6 * f) * q).fill({ color: 0xffd9a0, alpha: 1 - f }); g.circle(x, y, (8 - 4 * f) * q).fill({ color: 0xffffff, alpha: 1 - f });
    for (let i = 0; i < 9; i++) { const w = noise(i * 2.3 + seed) * 6.3, v = (10 + 18 * noise(i)) * Math.min(1, k * 2) * q; g.rect(x + Math.cos(w) * v, y + Math.sin(w) * v * 0.6 + 40 * k * k * q, 2.2 * q, 2.2 * q).fill({ color: i % 2 ? FLAME : INK, alpha: 1 - k }); }
    return;
  }
  if (nuke) mushroom(g, m.x, m.y, t, q, u);
  else if (air) {
    // Bombenreihe in Flugrichtung
    const w = Math.atan2(dy, dx) * (flight ? 1 : 0), c = Math.cos(w), n = Math.sin(w);
    for (let i = 0; i < 5; i++) { const o = (i - 2) * 13 * q, s = (i % 2 ? 6 : -6) * q; burst(g, m.x + c * o - n * s, m.y + n * o + c * s, (t - i * 130) / 1700, q * 0.62, u, seed + i * 7); }
  } else burst(g, m.x, m.y, t / 1900, q * 1.15, u, seed);
}

export const RAISE_TIME = 5200;
/** Eine Stadt ist gefallen: Ring in der Farbe des neuen Besitzers, dann steigt seine Fahne auf und weht. */
export function drawRaise(g: Graphics, m: Blast, ms: number, u: number, size: number, cloth?: Texture[]): void {
  const k = ms / RAISE_TIME, q = size * u * (m.big ? 1.35 : 1) * (k < 0.93 ? 1 : Math.max(0.05, (1 - k) / 0.07)), r = Math.min(1, ms / 900), up = 1 - (1 - Math.min(1, Math.max(0, ms - 250) / 1100)) ** 3, col = m.flag ?? IVORY;
  if (r < 1) g.circle(m.x, m.y, (8 + 46 * r) * q).fill({ color: col, alpha: 0.35 * (1 - r) }).stroke({ color: IVORY, width: 2.5 * u * (1 - r), alpha: 1 - r });
  const h = 46 * q, x = m.x, y = m.y, top = y - h, w = 27 * q, fh = 20 * q, fy = y - 21 * q - (h - 22 * q) * up;
  g.ellipse(x + 2 * q, y, 6 * q, 2.2 * q).fill({ color: 0x000000, alpha: 0.35 });
  g.moveTo(x, y).lineTo(x, top).stroke({ color: INK, width: 3.6 * q, cap: 'round' }).moveTo(x, y).lineTo(x, top).stroke({ color: 0xd8d2c0, width: 1.7 * q, cap: 'round' });
  g.circle(x, top - 1.5 * q, 2.4 * q).fill({ color: GOLD }).stroke({ color: INK, width: 0.8 * q });
  // Tuch: weht am freien Ende stärker, helle und dunkle Bahnen als Falten
  const n = 8, wave = (i: number) => Math.sin(ms / 170 - i * 0.95) * 2.6 * q * (i / n), at = (i: number): [number, number] => [x + (w * i) / n, fy + wave(i)];
  const edge: number[] = []; for (let i = 0; i <= n; i++) edge.push(...at(i)); for (let i = n; i >= 0; i--) { const [X, Y] = at(i); edge.push(X, Y + fh); }
  g.poly(edge).fill({ color: col }).stroke({ color: INK, width: 2.2 * q, join: 'round' });
  if (cloth) for (let i = 0; i < n; i++) g.texture(cloth[i], 0xffffff, x + (w * i) / n, fy + (wave(i) + wave(i + 1)) / 2, w / n + 0.4 * q, fh);
  for (let i = 0; i < n; i++) { const s = Math.cos(ms / 170 - i * 0.95), [x0, y0] = at(i), [x1, y1] = at(i + 1); g.poly([x0, y0, x1, y1, x1, y1 + fh, x0, y0 + fh]).fill({ color: s > 0 ? 0xffffff : 0x000000, alpha: 0.2 * Math.abs(s) * (i / n) }); }
}
