// Städte aus der Nähe: kleine Stadtbilder nach Einwohnern und Bauten, dazu Straßen zwischen Nachbarstädten.

import { bornName } from '../sim';
import { drawLandmark } from './landmarks';
import { drawRubble, drawRuin, drawScaffold, houseState } from './ruins';
import type { Graphics } from 'pixi.js';
import type { City, GameState } from '../sim';

const INK = 0x0b1624, IVORY = 0xf4efe3, STONE = 0xcfc6b2, SHADE = 0x8d94a0, GOLD = 0xe6b93f;
/** Anfang, Biegepunkt, Ende in Weltkoordinaten. */
export type Road = [number, number, number, number, number, number];

/** Verbindet jede Stadt mit ihren nächsten Nachbarn, soweit der Weg über Land führt. */
export function roadNet(s: GameState, cell: number): Road[] {
  const list = s.cities ?? [], W = s.W, out: Road[] = [], seen = new Set<number>();
  const at = (i: number): [number, number] => [(list[i].cell % W) + 0.5, Math.floor(list[i].cell / W) + 0.5];
  const dry = (x: number, y: number) => s.terrain[Math.floor(y) * W + Math.floor(x)] !== 0;
  for (let i = 0; i < list.length; i++) {
    const [x, y] = at(i), near: [number, number][] = [];
    for (let j = 0; j < list.length; j++) {
      if (j === i) continue;
      const [a, b] = at(j), d = Math.hypot(a - x, b - y);
      if (d < 26) near.push([d, j]);
    }
    near.sort((p, q) => p[0] - q[0]);
    let links = 0;
    for (const [d, j] of near) {
      if (links >= 3) break;
      const [a, b] = at(j), key = Math.min(i, j) * 4096 + Math.max(i, j);
      if (seen.has(key)) { links++; continue; }
      const bend = (((i * 7 + j * 13) % 9) / 9 - 0.45) * 0.28, mx = (x + a) / 2 - (b - y) * bend, my = (y + b) / 2 + (a - x) * bend;
      const n = Math.ceil(d * 2);
      let wet = false;
      for (let k = 0; k <= n && !wet; k++) { const t = k / n, u = 1 - t; wet = !dry(u * u * x + 2 * u * t * mx + t * t * a, u * u * y + 2 * u * t * my + t * t * b); }
      if (wet) continue;
      seen.add(key); links++;
      out.push([x * cell, y * cell, mx * cell, my * cell, a * cell, b * cell]);
    }
  }
  return out;
}

/** Stadt im Aufbau: Kran, Rohbauten und mit jeder Stufe mehr fertige Häuser. */
export function drawBuildSite(g: Graphics, x: number, y: number, u: number, stage: number, own: number): void {
  const ground = y + 2.5 * u, half = 11 * u, box = (l: number, w: number, h: number, color: number) => g.rect(x + l * u, ground - h * u, w * u, h * u).fill({ color }).stroke({ color: INK, width: 0.8 * u });
  g.ellipse(x, ground, half + 4 * u, 3.6 * u).fill({ color: INK, alpha: 0.4 });
  g.ellipse(x, ground, half, 2.4 * u).fill({ color: 0xa88b62 }).stroke({ color: INK, width: 0.8 * u });
  const done: [number, number, number][] = [[-9.5, 3.6, 6], [-5.6, 3.6, 8.5], [4.6, 3.8, 7]];
  done.forEach(([l, w, h], i) => {
    if (i < stage) { box(l, w, h, i % 2 ? STONE : IVORY); for (let k = 1.6; k < h - 1.4; k += 2.1) g.rect(x + (l + 1) * u, ground - (h - k) * u, 1.6 * u, 0.9 * u).fill({ color: 0x5a6a80, alpha: 0.8 }); return; }
    if (i > stage) return;
    // Rohbau: nur Stützen und Decken
    for (const [color, width] of [[INK, 2.2], [0xd9b27a, 0.9]] as const) { for (let k = 0; k <= 3; k++) g.moveTo(x + l * u, ground - (k * h * u) / 3).lineTo(x + (l + w) * u, ground - (k * h * u) / 3); for (const q of [l, l + w / 2, l + w]) g.moveTo(x + q * u, ground).lineTo(x + q * u, ground - (h + 1.2) * u); g.stroke({ color, width: width * u }); }
  });
  for (const [color, width] of [[INK, 3], [own, 1.4]] as const) g.moveTo(x + 1.6 * u, ground).lineTo(x + 1.6 * u, ground - 19 * u).moveTo(x - 9 * u, ground - 16.5 * u).lineTo(x + 6.4 * u, ground - 16.5 * u).moveTo(x - 7.5 * u, ground - 16.5 * u).lineTo(x + 1.6 * u, ground - 19 * u).lineTo(x + 6 * u, ground - 16.5 * u).moveTo(x - 6 * u, ground - 16.5 * u).lineTo(x - 6 * u, ground - 11.5 * u).stroke({ color, width: width * u, cap: 'round' });
  g.rect(x - 7.8 * u, ground - 11.8 * u, 3.6 * u, 1.6 * u).fill({ color: IVORY }).stroke({ color: INK, width: 0.7 * u });
}

/** Stadtbild; u = ein Bildpunkt in Weltkoordinaten. Der Boden liegt knapp unter der Mitte der Zelle. */
export function drawCityscape(g: Graphics, c: City, x: number, y: number, u: number, capital: boolean, own: number, wonders: readonly string[] = [], site = false, hurt = 0, works = true): void {
  const r = (i: number) => Math.abs(Math.sin((c.cell + i * 17) * 12.9898) * 43758.5453) % 1;
  const big = Math.min(1, Math.sqrt(c.pop / 12000)), n = 3 + Math.round(big * 6), w = 3.1 * u, half = (n * w) / 2, ground = y + 2.5 * u;
  g.ellipse(x, ground, half + 5 * u, 3.6 * u).fill({ color: INK, alpha: 0.4 });
  const box = (l: number, wide: number, h: number, color: number) => g.rect(l, ground - h, wide, h).fill({ color }).stroke({ color: INK, width: 0.8 * u });
  const hill = bornName(c) === 'Kapstadt'; // der Tafelberg steht hinter den Häusern
  let mark = hill ? drawLandmark(g, bornName(c), x, ground, u * 1.25) : 0;
  // hintere Reihe im Schatten, vordere hell
  for (let i = 0; i < n - 1; i++) {
    const l = x - half + (i + 0.5) * w, h = (4 + 7 * big + 6 * r(i + 40) * (0.4 + big)) * u * (1 - Math.abs(i - (n - 2) / 2) / n);
    if (houseState(r(i + 60), hurt) === 'ruin') drawRuin(g, l, ground, w, h, u, r(i + 80), false); else box(l, w, h, SHADE);
  }
  for (let i = 0; i < n; i++) {
    const h = (3 + (2 + 8 * big) * r(i)) * u * (1.1 - Math.abs(i - (n - 1) / 2) / n), l = x - half + i * w, state = houseState(r(i + 70), hurt, works);
    if (state === 'ruin') { drawRuin(g, l, ground, w, Math.max(h, 5 * u), u, r(i + 90), true); continue; }
    box(l, w, h, r(i + 9) > 0.5 ? IVORY : STONE);
    if (h > 6 * u) for (let k = 1.6 * u; k < h - 1.5 * u; k += 2 * u) g.rect(l + 0.8 * u, ground - h + k, 1.4 * u, 0.8 * u).fill({ color: 0x5a6a80, alpha: 0.8 });
    if (state === 'repair') drawScaffold(g, l, ground, w, h, u);
  }
  let left = x - half, right = x + half;
  if (!hill) mark = drawLandmark(g, bornName(c), x, ground + 2 * u, u * 1.05);
  if (hurt > 0) drawRubble(g, x, ground, half, u, hurt, r);
  if (c.b.factory) { // Sägedach und Schornsteine
    left -= 8 * u;
    for (let i = 0; i < Math.min(3, c.b.factory); i++) g.rect(left + (1 + i * 2.4) * u, ground - 9 * u, 1.3 * u, 7 * u).fill({ color: 0xb4583f }).stroke({ color: INK, width: 0.6 * u });
    g.poly([left, ground, left, ground - 3 * u, left + 2.6 * u, ground - 5 * u, left + 2.6 * u, ground - 3 * u, left + 5.2 * u, ground - 5 * u, left + 5.2 * u, ground - 3 * u, left + 7.8 * u, ground - 5 * u, left + 7.8 * u, ground]).fill({ color: 0xa9adb3 }).stroke({ color: INK, width: 0.8 * u });
  }
  if (c.b.university) { // Kuppelbau
    box(right, 6 * u, 3 * u, IVORY);
    g.moveTo(right + 0.6 * u, ground - 3 * u).arc(right + 3 * u, ground - 3 * u, 2.4 * u, Math.PI, 0).closePath().fill({ color: 0x79b0a2 }).stroke({ color: INK, width: 0.7 * u });
    right += 7 * u;
  }
  const wall = right; // die Festungsmauer umschließt nur die Stadt, nicht Flugplatz und Hafen
  if (c.b.airbase) { // Kontrollturm
    box(right + 0.8 * u, 1.6 * u, 6 * u, STONE);
    g.poly([right - 0.4 * u, ground - 9 * u, right + 3.6 * u, ground - 9 * u, right + 2.8 * u, ground - 6 * u, right + 0.4 * u, ground - 6 * u]).fill({ color: 0x7fb7d6 }).stroke({ color: INK, width: 0.7 * u });
    // geparkter Jet auf dem Rollfeld
    const j = right + 5.4 * u, k = ground + 0.6 * u;
    g.poly([j - 1 * u, k + 0.6 * u, j + 9.6 * u, k + 0.6 * u, j + 9 * u, k + 1.9 * u, j - 1.6 * u, k + 1.9 * u]).fill({ color: 0x3a4454 });
    g.poly([j, k - 1.1 * u, j - 0.6 * u, k - 4.2 * u, j + 0.9 * u, k - 4.2 * u, j + 2.4 * u, k - 2.4 * u, j + 6 * u, k - 2.4 * u, j + 8.8 * u, k - 1 * u, j + 6 * u, k - 0.4 * u, j, k - 0.4 * u]).fill({ color: 0xdfe6ea }).stroke({ color: INK, width: 0.6 * u });
    right += 15 * u;
  }
  if (c.b.port) { // Kran
    g.moveTo(right + 1.5 * u, ground).lineTo(right + 1.5 * u, ground - 9 * u).lineTo(right + 8 * u, ground - 9 * u).lineTo(right + 8 * u, ground - 5.5 * u).stroke({ color: INK, width: 2.6 * u });
    g.moveTo(right + 1.5 * u, ground).lineTo(right + 1.5 * u, ground - 9 * u).lineTo(right + 8 * u, ground - 9 * u).lineTo(right + 8 * u, ground - 5.5 * u).stroke({ color: 0xe08a4c, width: 1.2 * u });
    // Frachter unter dem Kran
    const b = right + 7.6 * u, d = ground + 2.6 * u;
    g.ellipse(b, d, 8 * u, 1.3 * u).fill({ color: 0x2f6f8c, alpha: 0.9 });
    for (let i = 0; i < 3; i++) g.rect(b + (i * 2.4 - 1.8) * u, d - 4.4 * u, 2.2 * u, 1.9 * u).fill({ color: [0xe0523c, 0x4f86b0, GOLD][i] }).stroke({ color: INK, width: 0.5 * u });
    g.rect(b - 5 * u, d - 5.4 * u, 2.4 * u, 2.9 * u).fill({ color: IVORY }).stroke({ color: INK, width: 0.5 * u });
    g.poly([b - 6.4 * u, d - 2.6 * u, b + 7 * u, d - 2.6 * u, b + 5.4 * u, d, b - 5.4 * u, d]).fill({ color: 0x7a2f2a }).stroke({ color: INK, width: 0.6 * u });
    right += 15 * u;
  }
  for (const w of wonders) { drawLandmark(g, w, right + 11 * u, ground + 2.4 * u, u * 1.1); right += 23 * u; }
  if (site) { // Baustelle eines Weltwunders: Rohbau und Kran
    for (let i = 0; i < 3; i++) g.rect(right + 4 * u, ground - (3 + i * 4) * u, 9 * u, 4 * u).fill({ color: STONE }).stroke({ color: GOLD, width: 0.7 * u });
    g.moveTo(right + 16 * u, ground + u).lineTo(right + 16 * u, ground - 19 * u).moveTo(right + 20 * u, ground - 17 * u).lineTo(right + 6.5 * u, ground - 17 * u).lineTo(right + 16 * u, ground - 20 * u).stroke({ color: INK, width: 2.4 * u });
    g.moveTo(right + 16 * u, ground + u).lineTo(right + 16 * u, ground - 19 * u).moveTo(right + 20 * u, ground - 17 * u).lineTo(right + 6.5 * u, ground - 17 * u).lineTo(right + 16 * u, ground - 20 * u).stroke({ color: GOLD, width: 1.1 * u });
  }
  right = wall;
  if (c.b.fort) { // Mauer mit Zinnen vor der Stadt
    const h = (2 + c.b.fort) * u;
    g.rect(left - u, ground - h * 0.4, right - left + 2 * u, h).fill({ color: 0x8b8272 }).stroke({ color: INK, width: 0.8 * u });
    for (let q = left - u; q < right; q += 3 * u) g.rect(q, ground - h * 0.4 - 1.4 * u, 1.7 * u, 1.5 * u).fill({ color: 0x8b8272 }).stroke({ color: INK, width: 0.5 * u });
  }
  if (c.job) g.poly([left - 3 * u, ground - 1.5 * u, left - 5.5 * u, ground - 4 * u, left - 3 * u, ground - 6.5 * u, left - 0.5 * u, ground - 4 * u]).fill({ color: GOLD }).stroke({ color: INK, width: 0.8 * u });
  if (capital) {
    const top = ground - Math.max(mark, (10 + 12 * big) * u);
    g.star(x, top - 3 * u, 5, 5 * u, 2.2 * u).fill({ color: own }).stroke({ color: INK, width: u });
  }
}

/** Anlage auf einem Rohstoffvorkommen: Bauernhof mit Windrad, Ölpumpe, Förderturm oder Tagebau mit Kristallen (Reihenfolge wie RES_COLORS). */
export function drawDeposit(g: Graphics, r: number, x: number, y: number, u: number): void {
  const b = y + 5 * u, line = (w: number, color: number, ...v: number[]) => { g.moveTo(x + v[0] * u, b + v[1] * u); for (let i = 2; i < v.length; i += 2) g.lineTo(x + v[i] * u, b + v[i + 1] * u); g.stroke({ color, width: w * u, cap: 'round', join: 'round' }); };
  const shape = (color: number, ...v: number[]) => g.poly(v.map((q, i) => (i % 2 ? b : x) + q * u)).fill({ color }).stroke({ color: INK, width: 0.8 * u, join: 'round' });
  g.ellipse(x, b, 10 * u, 3 * u).fill({ color: INK, alpha: 0.32 });
  if (r === 0) {
    for (let i = 0; i < 4; i++) line(1.1, 0xf2c94c, -10 + i * 2.6, 2.4 - i * 0.3, -7 + i * 2.6, -1.4);
    shape(0xb4583f, 1, 0, 1, -5, 4.5, -8.5, 8, -5, 8, 0); shape(IVORY, 3.4, 0, 3.4, -3.4, 5.6, -3.4, 5.6, 0);
    line(2, INK, -4, 0, -4, -11); line(1, IVORY, -4, 0, -4, -11);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; line(1.9, INK, -4, -11, -4 + Math.cos(a) * 5.2, -11 + Math.sin(a) * 5.2); line(0.9, IVORY, -4, -11, -4 + Math.cos(a) * 5, -11 + Math.sin(a) * 5); }
  } else if (r === 1) {
    line(2.2, INK, -1, 0, 2, -8, 5, 0); line(1, STONE, -1, 0, 2, -8, 5, 0);
    line(3, INK, -7, -5.6, 8, -10); line(1.7, 0xe08a4c, -7, -5.6, 8, -10);
    shape(0x2c2c34, -9.4, -8, -6, -9.2, -5, -3.4, -7.4, -2.6); line(1, INK, -7.2, -3, -7.2, 0); shape(0x3a3f4a, 6.4, -9.6, 10, -10.6, 10, -5, 6.8, -4.4); shape(STONE, 5.5, 0, 5.5, -3, 10, -3, 10, 0);
  } else if (r === 2) {
    shape(0x8a4a34, -11, 0, -6.4, -5.4, -1.6, 0); shape(0x6d3a2a, -7, 0, -4, -3.4, 0, 0);
    line(2.2, INK, -1, 0, 1.6, -13, 7, 0); line(1, 0xc46242, -1, 0, 1.6, -13, 7, 0); line(0.8, 0xc46242, 0, -5, 5, -5); line(0.8, 0xc46242, 0.8, -9, 3.4, -9);
    g.circle(x + 1.6 * u, b - 13 * u, 2.5 * u).fill({ color: STONE }).stroke({ color: INK, width: 0.9 * u }); shape(STONE, 6, 0, 6, -4.4, 11, -4.4, 11, 0);
  } else {
    shape(0x5c4a6e, -11, 0, -8, -3, 9, -3, 11, 0);
    shape(0x9c6ee0, -6.4, -2, -7, -8, -4.4, -11, -2, -7.4, -2.4, -2); shape(0xc9a8f4, -2.6, -2, -2.4, -11, 0.6, -14, 3, -10, 2.6, -2); shape(0x8557cc, 2.6, -2, 4, -7, 6.4, -9, 8, -6, 7, -2);
  }
}
