// Kriegsschäden an Städten: Nach Eroberung oder Beschuss liegen Häuser in Trümmern und werden nach und nach wieder aufgebaut.

import type { Graphics } from 'pixi.js';
import type { StrikeKind } from '../sim';

export type HurtKind = StrikeKind | 'siege';
export interface Hurt { kind: HurtKind; since: number; shown: number } // Spieltag des Schadens, Uhrzeit der Sichtbarkeit in ms

/** Anteil zerstörter Häuser am ersten Tag und Dauer des Wiederaufbaus in Tagen. */
export const HURT: Record<HurtKind, { share: number; days: number }> = {
  siege: { share: 0.55, days: 180 },
  air: { share: 0.3, days: 90 },
  missile: { share: 0.4, days: 120 },
  nuke: { share: 1, days: 720 },
};

/** Zerstörter Anteil heute in Zehnteln, damit die Karte nur bei sichtbaren Schritten neu zeichnet. */
export function hurtNow(q: Hurt, day: number): number {
  const { share, days } = HURT[q.kind], k = (day - q.since) / days;
  return k < 0 || k >= 1 ? 0 : Math.ceil(share * (1 - k) * 10) / 10;
}

/** So lange brennt eine eroberte Stadt; erst danach beginnt der Wiederaufbau mit Gerüsten. */
export const BURN_DAYS = 45;

/** Zustand eines Hauses: luck ist sein fester Zufallswert von 0 bis 1. Häuser an der Grenze werden gerade aufgebaut, sofern schon gebaut wird. */
export function houseState(luck: number, hurt: number, works = true): 'whole' | 'repair' | 'ruin' {
  return hurt <= 0 || luck >= hurt + (works ? 0.15 : 0) ? 'whole' : luck >= hurt ? 'repair' : 'ruin';
}

const INK = 0x0b1624;

/** Ruine: gestufter Mauerrest mit leeren Fenstern. l = linke Kante, h = frühere Höhe. Wenige klare Formen, sonst wird es in klein schwarz. */
export function drawRuin(g: Graphics, l: number, ground: number, w: number, h: number, u: number, luck: number, front: boolean): void {
  const tall = Math.max(2.6 * u, h * (0.45 + 0.3 * luck)), low = tall * 0.45, flip = luck * 7 % 1 > 0.5, X = (k: number) => l + (flip ? 1 - k : k) * w;
  g.poly([X(0), ground, X(0), ground - tall, X(0.42), ground - tall, X(0.42), ground - (tall + low) / 2, X(0.72), ground - (tall + low) / 2, X(0.72), ground - low, X(1), ground - low, X(1), ground])
    .fill({ color: front ? 0x9b8d7a : 0x6b6f79 }).stroke({ color: INK, width: 0.55 * u, join: 'round' });
  if (front && tall > 3.6 * u) g.rect(X(0.22) - 0.4 * u, ground - tall + u, 0.8 * u, 1.2 * u).fill({ color: INK, alpha: 0.8 });
}

/** Gerüst um ein Haus im Wiederaufbau. */
export function drawScaffold(g: Graphics, l: number, ground: number, w: number, h: number, u: number): void {
  for (const [color, width] of [[INK, 1.3], [0xd9b27a, 0.6]] as const) {
    for (const x of [l - 0.5 * u, l + w + 0.5 * u]) g.moveTo(x, ground).lineTo(x, ground - h - u);
    for (let y = 2 * u; y <= h + u; y += 2.4 * u) g.moveTo(l - 0.5 * u, ground - y).lineTo(l + w + 0.5 * u, ground - y);
    g.stroke({ color, width: width * u });
  }
}

/** Schutthaufen am Fuß der Stadt, damit der Schaden auch vor breiten Wahrzeichen zu sehen ist. */
export function drawRubble(g: Graphics, x: number, ground: number, half: number, u: number, hurt: number, rnd: (i: number) => number): void {
  const n = Math.round(2 + 4 * hurt), wide = Math.max(half, 9 * u);
  for (let i = 0; i < n; i++) {
    const l = x - wide + ((i + 0.25 + 0.5 * rnd(i + 120)) / n) * 2 * wide, y = ground + (1.2 + 1.2 * rnd(i + 130)) * u, q = (2 + 1.2 * rnd(i + 140)) * u;
    g.poly([l - q, y, l - q * 0.5, y - q * 0.7, l + q * 0.25, y - q * 0.9, l + q, y]).fill({ color: i % 2 ? 0xa89a86 : 0x857a6c }).stroke({ color: INK, width: 0.55 * u, join: 'round' });
  }
}
