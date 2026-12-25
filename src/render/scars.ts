// Narben: Nach einem Fernschlag bleibt der Boden eine Zeit lang gezeichnet.
// Bomben und Raketen hinterlassen Trichter, eine Atomrakete verbrannte Erde im ganzen getroffenen Umkreis.

import type { Graphics } from 'pixi.js';
import type { StrikeKind } from '../sim';

/** since: Spieltag des Einschlags; shown: Zeit in ms, ab der die Narbe zu sehen ist (nach dem Flug). */
export interface Scar { x: number; y: number; kind: StrikeKind; since: number; shown: number }

/** So viele Spieltage bleibt eine Narbe sichtbar. */
export const SCAR_DAYS: Record<StrikeKind, number> = { air: 60, missile: 75, nuke: 720 };
/** Deckkraft: die erste Hälfte voll, danach wächst der Boden zu. 0 = verschwunden. */
export function scarAlpha(q: Scar, day: number): number {
  const k = (day - q.since) / SCAR_DAYS[q.kind];
  return k < 0 || k >= 1 ? 0 : Math.min(1, (1 - k) * 2);
}
const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

type Land = (x: number, y: number) => boolean;
/** So weit reicht das Land vom Mittelpunkt aus, höchstens d: Auf dem Meer bleibt keine Narbe. */
function ashore(x: number, y: number, w: number, d: number, land: Land): number {
  for (let k = 1; k <= 12; k++) if (!land(x + Math.cos(w) * d * (k / 12), y + Math.sin(w) * d * 0.72 * (k / 12))) return (d * (k - 1)) / 12;
  return d;
}
/** Unregelmäßiger Fleck, flach wie von schräg oben gesehen. */
export function blot(x: number, y: number, r: number, seed: number, n: number, land: Land): number[] {
  const p: number[] = [];
  for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2, d = ashore(x, y, w, r * (0.9 + 0.09 * Math.sin(w * 3 + seed) + 0.07 * Math.sin(w * 7 + seed * 2) + 0.06 * noise(seed + i * 1.7)), land); p.push(x + Math.cos(w) * d, y + Math.sin(w) * d * 0.72); }
  return p;
}
function crater(g: Graphics, x: number, y: number, r: number, a: number): void {
  g.ellipse(x, y, r * 1.7, r * 1.1).fill({ color: 0x2a1a12, alpha: 0.32 * a });
  g.ellipse(x, y, r, r * 0.62).fill({ color: 0x1a120e, alpha: 0.8 * a });
  g.ellipse(x, y + r * 0.16, r * 0.66, r * 0.34).fill({ color: 0x4a372a, alpha: 0.8 * a });
  g.moveTo(x - r, y).quadraticCurveTo(x - r * 0.7, y - r * 0.62, x, y - r * 0.64).stroke({ color: 0xcdb99a, width: r * 0.16, alpha: 0.55 * a, cap: 'round' });
}

/** cell = Größe einer Kartenzelle; reach = Umkreis einer Atomrakete in Zellen. */
export function drawScar(g: Graphics, q: Scar, day: number, cell: number, reach: number, land: Land): void {
  const a = scarAlpha(q, day), seed = q.x * 0.37 + q.y * 0.71;
  if (!a || !land(q.x, q.y)) return;
  if (q.kind !== 'nuke') {
    const n = q.kind === 'air' ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const x = q.x + (noise(seed + i) - 0.5) * cell * 1.7, y = q.y + (noise(seed + i + 40) - 0.5) * cell * 1.2;
      if (land(x, y)) crater(g, x, y, cell * (q.kind === 'air' ? 0.09 : 0.15) * (0.7 + 0.6 * noise(seed + i + 80)), a);
    }
    return;
  }
  const r = (reach + 0.6) * cell;
  // Weicher Verlauf aus vielen Schichten, außen Asche, innen verkohlt
  for (let i = 0; i < 9; i++) g.poly(blot(q.x, q.y, r * (1.2 - i * 0.11), seed + i * 9, 44, land)).fill({ color: 0x1c1512, alpha: (0.07 + i * 0.012) * a });
  // Verkohlte Flecken, dazwischen Glut, die im ersten Jahr verlischt
  const hot = Math.max(0, 1 - (day - q.since) / 200);
  for (let i = 0; i < 70; i++) {
    const w = noise(seed + i * 1.3) * Math.PI * 2, far = Math.sqrt(noise(seed + i * 2.9 + 11)), d = r * 1.1 * far;
    const x = q.x + Math.cos(w) * d, y = q.y + Math.sin(w) * d * 0.72, b = cell * (0.05 + 0.13 * noise(seed + i + 31)) * (1.2 - far * 0.6);
    if (!land(x, y)) continue;
    g.ellipse(x, y, b * 1.3, b * 0.8).fill({ color: 0x0f0b09, alpha: 0.42 * a });
    if (i % 3 === 0 && far < 0.8 && hot > 0) g.ellipse(x, y, b * 0.9, b * 0.5).fill({ color: 0xe8552a, alpha: 0.6 * hot * a }).ellipse(x, y, b * 0.42, b * 0.24).fill({ color: 0xffc56b, alpha: 0.85 * hot * a });
  }
  crater(g, q.x, q.y, cell * 0.55, a);
}
