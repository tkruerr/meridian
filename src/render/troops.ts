// Truppen aus der Nähe: kleine Figuren links und rechts vom Schild einer Armee, je nach Gattung und Stärke.

import type { Graphics } from 'pixi.js';
import type { Army } from '../sim';

const INK = 0x0b1624, IVORY = 0xf4efe3, SKIN = 0xe2bd94, STEEL = 0x4a5868;
type Draw = (g: Graphics, x: number, y: number, u: number, f: number, color: number, step: number) => void;

/** f = Blickrichtung (1 oder -1), u = ein Bildpunkt in Weltkoordinaten, y = Boden. */
const soldier: Draw = (g, x, y, u, f, color, step) => {
  const l = 1.5 * step;
  g.moveTo(x, y - 4.6 * u).lineTo(x + (1.3 + l) * u, y).moveTo(x, y - 4.6 * u).lineTo(x - (1.3 + l) * u, y).stroke({ color: INK, width: 1.7 * u, cap: 'round' });
  g.roundRect(x - 1.9 * u, y - 9.4 * u, 3.8 * u, 5.6 * u, 1.1 * u).fill({ color }).stroke({ color: INK, width: 0.8 * u });
  g.circle(x + 0.3 * f * u, y - 11 * u, 1.7 * u).fill({ color: SKIN }).stroke({ color: INK, width: 0.7 * u });
  g.moveTo(x - 2.4 * u, y - 11.3 * u).arc(x, y - 11.3 * u, 2.4 * u, Math.PI, 0).closePath().fill({ color: 0x3f4f45 }).stroke({ color: INK, width: 0.7 * u });
  g.moveTo(x - 1.4 * f * u, y - 6.2 * u).lineTo(x + 5.4 * f * u, y - 8.4 * u).stroke({ color: INK, width: 1.2 * u, cap: 'round' });
};
const alpine: Draw = (g, x, y, u, f, color, step) => {
  soldier(g, x, y, u, f, color, step);
  g.roundRect(x - (f > 0 ? 4 : -1.4) * u, y - 9.2 * u, 2.6 * u, 4.4 * u, 0.8 * u).fill({ color: IVORY }).stroke({ color: INK, width: 0.7 * u });
};
const tank: Draw = (g, x, y, u, f, color) => {
  g.roundRect(x - 8 * u, y - 4 * u, 16 * u, 4 * u, 2 * u).fill({ color: STEEL }).stroke({ color: INK, width: 0.9 * u });
  for (let i = -2; i <= 2; i++) g.circle(x + i * 2.9 * u, y - 2 * u, 1.05 * u).fill({ color: INK });
  g.poly([x - 7.4 * u, y - 4 * u, x - 5.6 * u, y - 7 * u, x + 5.6 * u, y - 7 * u, x + 7.4 * u, y - 4 * u]).fill({ color }).stroke({ color: INK, width: 0.9 * u });
  g.moveTo(x + 2 * f * u, y - 8.6 * u).lineTo(x + 11.5 * f * u, y - 9.4 * u).stroke({ color: INK, width: 1.7 * u, cap: 'round' });
  g.roundRect(x - 3.8 * u, y - 10.2 * u, 7.6 * u, 3.4 * u, 1.3 * u).fill({ color }).stroke({ color: INK, width: 0.9 * u });
};
const gun: Draw = (g, x, y, u, f, color) => {
  g.moveTo(x, y - 3 * u).lineTo(x - 8 * f * u, y).stroke({ color: INK, width: 1.6 * u, cap: 'round' });
  g.moveTo(x - 2 * f * u, y - 3.6 * u).lineTo(x + 9 * f * u, y - 10 * u).stroke({ color: INK, width: 3 * u, cap: 'round' }).moveTo(x - 2 * f * u, y - 3.6 * u).lineTo(x + 8.6 * f * u, y - 9.8 * u).stroke({ color, width: 1.5 * u, cap: 'round' });
  g.circle(x, y - 3 * u, 3 * u).fill({ color: STEEL }).stroke({ color: INK, width: 1 * u }).circle(x, y - 3 * u, 1 * u).fill({ color: INK });
};
const ship: Draw = (g, x, y, u, f, color, step) => {
  wake(g, x, y, u, f, 11, step);
  g.rect(x - 3.4 * u, y - 7.4 * u, 6 * u, 3.6 * u).fill({ color: 0xc3ccd4 }).stroke({ color: INK, width: 0.8 * u });
  g.moveTo(x - 0.4 * u, y - 7.4 * u).lineTo(x - 0.4 * u, y - 12 * u).stroke({ color: INK, width: 1 * u });
  g.moveTo(x + 5 * f * u, y - 4.6 * u).lineTo(x + 9.4 * f * u, y - 6.4 * u).stroke({ color: INK, width: 1.2 * u, cap: 'round' });
  g.poly([x - 10 * f * u, y - 4 * u, x + 11 * f * u, y - 4 * u, x + 8 * f * u, y, x - 8.6 * f * u, y]).fill({ color }).stroke({ color: INK, width: 0.9 * u });
};
/** Bugwelle und Kielwasser; in Fahrt länger. */
const wake = (g: Graphics, x: number, y: number, u: number, f: number, l: number, step: number): void => {
  g.moveTo(x - l * u, y + 0.8 * u).quadraticCurveTo(x, y + 2.6 * u, x + l * u, y + 0.8 * u).stroke({ color: IVORY, width: 1 * u, alpha: 0.5 });
  if (step > 0.1) for (const [a, w] of [[4, 0.45], [9, 0.25]] as const) g.moveTo(x - f * (l + a) * u, y - 1.4 * u).lineTo(x - f * (l - 2) * u, y).lineTo(x - f * (l + a) * u, y + 1.8 * u).stroke({ color: IVORY, width: 0.9 * u, alpha: w });
};
/** Flugzeugträger als Flaggschiff starker Flotten. */
const carrier: Draw = (g, x, y, u, f, color, step) => {
  wake(g, x, y, u, f, 15, step);
  g.poly([x - 13.6 * f * u, y - 4.4 * u, x + 13 * f * u, y - 4.4 * u, x + 9.4 * f * u, y, x - 11.6 * f * u, y]).fill({ color }).stroke({ color: INK, width: 0.9 * u });
  g.poly([x - 15 * f * u, y - 6 * u, x + 15.6 * f * u, y - 6.6 * u, x + 14 * f * u, y - 4.2 * u, x - 15 * f * u, y - 4.2 * u]).fill({ color: STEEL }).stroke({ color: INK, width: 0.8 * u });
  g.rect(x - (f > 0 ? 3 : 1) * u, y - 11.4 * u, 4 * u, 5.2 * u).fill({ color: 0xc3ccd4 }).stroke({ color: INK, width: 0.8 * u }).moveTo(x - (f > 0 ? 1 : -1) * u, y - 11.4 * u).lineTo(x - (f > 0 ? 1 : -1) * u, y - 15 * u).stroke({ color: INK, width: 1 * u });
  for (const d of [-10.5, 5, 10]) g.poly([x + (d - 2) * f * u, y - 6.4 * u, x + (d - 2) * f * u, y - 9 * u, x + (d - 0.6) * f * u, y - 7.5 * u, x + (d + 2.8) * f * u, y - 6.7 * u]).fill({ color: INK });
};
/** Truppentransporter: Landheere auf See. */
const transport: Draw = (g, x, y, u, f, color, step) => {
  wake(g, x, y, u, f, 11, step);
  for (const [a, k] of [[-1.6, 0x6b7d54], [2.6, color], [6.4, 0x6b7d54]] as const) g.rect(x + (a * f - 1.8) * u, y - 7.4 * u, 3.6 * u, 3.4 * u).fill({ color: k }).stroke({ color: INK, width: 0.7 * u });
  g.rect(x - (f > 0 ? 8.6 : -4) * u, y - 10 * u, 4.6 * u, 6 * u).fill({ color: IVORY }).stroke({ color: INK, width: 0.8 * u }); g.rect(x - (f > 0 ? 7.8 : -4.8) * u, y - 8.8 * u, 3 * u, 1.2 * u).fill({ color: INK });
  g.poly([x - 10.6 * f * u, y - 4.2 * u, x + 11.4 * f * u, y - 5 * u, x + 9 * f * u, y, x - 9 * f * u, y]).fill({ color: STEEL }).stroke({ color: INK, width: 0.9 * u });
};
/** Landungsboot kurz vor dem Strand: flacher Kasten mit Bugklappe, darin die Helme der Truppe. */
const barge: Draw = (g, x, y, u, f, color, step) => {
  wake(g, x, y, u, f, 7.5, step);
  for (const d of [-3, -0.4, 2.2]) g.rect(x + (d - 0.9) * u, y - 5 * u, 1.8 * u, 2 * u).fill({ color }).circle(x + d * u, y - 5.6 * u, 1.35 * u).fill({ color: 0x3f4f45 }).stroke({ color: INK, width: 0.6 * u });
  g.rect(x - (f > 0 ? 7 : -4.2) * u, y - 7.4 * u, 2.8 * u, 4 * u).fill({ color: IVORY }).stroke({ color: INK, width: 0.7 * u });
  g.poly([x - 7.4 * f * u, y - 3.8 * u, x + 5 * f * u, y - 3.8 * u, x + 4.4 * f * u, y, x - 6.4 * f * u, y]).fill({ color: STEEL }).stroke({ color: INK, width: 0.9 * u });
  g.moveTo(x + 4.4 * f * u, y - 0.4 * u).lineTo(x + 7.6 * f * u, y - 5.8 * u).stroke({ color: INK, width: 1.7 * u, cap: 'round' });
};
const KIND: Record<string, [Draw, number, number]> = { inf: [soldier, 8.6, 4], mtn: [alpine, 9.6, 4], tank: [tank, 19, 2], art: [gun, 17, 2], fleet: [ship, 27, 2] };

const AFLOAT: [Draw, number, number] = [transport, 24, 2], LANDING: [Draw, number, number] = [barge, 16, 4];

/** Wie eine Armee gerade unterwegs ist: zu Fuß, auf dem Transporter oder im Landungsboot. */
export type Way = 'land' | 'sea' | 'landing';
/** Vor dem Strand steigen die Truppen in Boote um, auf dem letzten Stück stehen sie schon am Ufer. */
export function wayOf(a: Army, wet: (cell: number) => boolean): Way {
  if (!wet(a.cell)) return 'land';
  if (a.kind === 'fleet' || a.next < 0 || wet(a.next)) return 'sea';
  return a.progress > 0.65 ? 'land' : 'landing';
}

/** Merkt sich Schilder und Figuren im Bild. Eine Figur bekommt nur Platz, wo sie kein fremdes Schild und keine andere Figur verdeckt. */
export class Crowd {
  private readonly plates: (readonly [number, number, number])[] = [];
  private readonly figures: (readonly [number, number, number])[] = [];
  plate(x: number, y: number, r: number): void { this.plates.push([x, y, r]); }
  /** Platz für eine Figur mit Fußpunkt (x, y) und halber Breite `half`, die zum Schild bei (ox, oy) gehört. */
  take(x: number, y: number, half: number, ox: number, oy: number): boolean {
    for (const [px, py, r] of this.plates) if ((px !== ox || py !== oy) && Math.abs(px - x) < r * 1.5 + half * 0.8 && y > py - r * 0.9 && y - half * 2 < py + r * 0.9) return false;
    for (const [fx, fy, h] of this.figures) if (Math.abs(fx - x) < (h + half) * 0.8 && Math.abs(fy - y) < (h + half) * 0.8) return false;
    this.figures.push([x, y, half]);
    return true;
  }
}

/** Figuren neben dem Schild: volle Armeen zeigen mehr davon, im Gefecht stehen sie hinter dem Schild und blicken zum Gegner. */
export function drawTroops(g: Graphics, a: Army, x: number, y: number, r: number, u: number, color: number, full: number, face: number, fighting: boolean, way: Way = 'land', lead = 1, room: (x: number, y: number, half: number) => boolean = () => true): void {
  const aboard = way !== 'land' && a.kind !== 'fleet', [draw, gap, most] = aboard ? (way === 'landing' ? LANDING : AFLOAT) : KIND[a.kind ?? 'inf'] ?? KIND.inf;
  const n = Math.max(1, Math.round(Math.min(1, a.strength / full) * most)), start = r * 1.6 + gap * 0.62 * u, marching = a.next >= 0;
  for (let i = 0; i < n; i++) {
    const side = fighting ? -face : i % 2 ? -lead : lead, row = fighting ? i : i >> 1;
    const fx = x + side * (start + row * gap * u);
    if (!room(fx, y, gap * 0.5 * u)) continue;
    (draw === ship && i === 0 && n > 1 ? carrier : draw)(g, fx, y + (row % 2 ? 1.6 : 0) * u, u, face, color, marching ? (i % 3) / 2 : 0.1);
  }
}
