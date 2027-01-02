// Grenzen begradigen: Nach Kriegen bleiben schmale Schläuche und Splitter quer durch fremde Länder liegen, und nach zehn Jahren sieht die Karte
// zerfranst aus. Jeden Tag ist ein Zehntel der Welt an der Reihe: In besetztem Land geht dann ein Randfeld an den Nachbarn, der ringsum klar mehr hält. Städte bleiben immer bei
// ihrem Herrn und halten Land um sich fest. Wo noch gekämpft wird, ändert sich nichts, und der
// Spieler verliert dabei nie ein Feld. Seine verlorene Heimat fällt ihm auch nicht von selbst zu: Sie zurückzuholen, ist seine Geschichte (regain.ts). Ohne Zufallsstrom.

import { DIRS8 } from './grid';
import { atWar } from './state';
import { NONE, type GameState } from './types';

export const BORDER_EVERY = 10, BORDER_FAR = 4; // so viele Tage dauert ein Durchgang; Umkreis in Feldern
export const BORDER_LEAD = 1.15, BORDER_LEAD_PLAYER = 1.6; // so viel mehr Land ringsum muss der Nachbar halten; der Spieler bekommt nur, was er fast umschließt
export const BORDER_CITY = 8; // so viele Felder zählt eine Stadt

const DISC: [number, number][] = [];
for (let y = -BORDER_FAR; y <= BORDER_FAR; y++) for (let x = -BORDER_FAR; x <= BORDER_FAR; x++) if (x * x + y * y <= (BORDER_FAR + 0.3) ** 2) DISC.push([x, y]);

/** Wem ein Randfeld zufallen soll: abwechselnd Feld und neuer Herr. Ohne `part` für die ganze Welt. */
export function borderSwaps(s: GameState, part = -1): number[] {
  const { W, H, owner, core, terrain, landCells } = s, n = s.countries.length, out: number[] = [];
  const city = new Uint8Array(W * H), sum = new Float32Array(n), war = new Uint8Array(n), seen: number[] = [];
  for (const c of s.cities ?? []) city[c.cell] = 1;
  for (const w of s.wars) war[w.a] = war[w.b] = 1;
  const size = Math.ceil(landCells.length / BORDER_EVERY), from = part < 0 ? 0 : part * size, to = part < 0 ? landCells.length : Math.min(landCells.length, from + size);
  for (let k = from; k < to; k++) {
    const i = landCells[k], x = owner[i], y = core[i];
    if (x === NONE || y < 0 || y >= n || x === s.player || y === s.player || city[i]) continue;
    const cx = i % W, cy = (i / W) | 0;
    // Mitten im Land, ringsum derselbe Herr: der Normalfall
    if (cx > 0 && cx < W - 1 && cy > 0 && cy < H - 1 && owner[i - 1] === x && owner[i + 1] === x && owner[i - W] === x && owner[i + W] === x && owner[i - W - 1] === x && owner[i - W + 1] === x && owner[i + W - 1] === x && owner[i + W + 1] === x) continue;
    if (s.countries[x].capital === i) continue;
    // Nur besetztes Land und sein Rand: Die gewachsenen Grenzen zwischen zwei Ländern bleiben, wie sie sind
    let edge = false;
    for (let d = 0; d < 8 && !edge; d++) {
      const ny = cy + DIRS8[d][1];
      if (ny < 0 || ny >= H) continue;
      const j = ny * W + ((cx + DIRS8[d][0] + W) % W);
      edge = terrain[j] !== 0 && owner[j] !== x && owner[j] !== NONE && (x !== y || core[j] === y);
    }
    if (!edge || (x !== y && war[x] && atWar(s, x, y))) continue;
    for (const [dx, dy] of DISC) {
      const ny = cy + dy;
      if (ny < 0 || ny >= H) continue;
      const j = ny * W + ((cx + dx + W) % W), z = owner[j];
      if (terrain[j] === 0 || z === NONE || (z !== x && z !== y && core[j] !== y)) continue;
      if (!sum[z]) seen.push(z);
      sum[z] += city[j] ? 1 + BORDER_CITY : 1;
    }
    let best = x, top = sum[x], front = false;
    for (const z of seen) {
      if (z === x) continue;
      if (war[x] && war[z] && atWar(s, x, z)) front = true;
      const v = sum[z] / (z === s.player ? BORDER_LEAD_PLAYER : BORDER_LEAD);
      if (v > top) { top = v; best = z; }
    }
    // Mit dem Herrn des Landes im Krieg: Dort bekommt niemand etwas geschenkt
    if (best !== x && !front && !(best !== y && war[best] && atWar(s, best, y))) out.push(i, best);
    for (const z of seen) sum[z] = 0;
    seen.length = 0;
  }
  return out;
}
export function borderStep(s: GameState): void {
  if (!s.cities || s.saga) return;
  const list = borderSwaps(s, s.day % BORDER_EVERY);
  for (let k = 0; k < list.length; k += 2) {
    const i = list[k], x = s.owner[i], z = list[k + 1], y = s.core[i];
    s.owner[i] = z;
    if (s.settled) s.settled[i] = 0;
    // Getauschtes Land macht niemanden bedrohlicher oder harmloser
    for (const [c, v] of [[x, -1], [z, 1]] as const) {
      const q = s.countries[c];
      if (c === y) continue;
      if (q.foreignCells >= 0) q.foreignCells = Math.max(0, q.foreignCells + v);
      if (q.heldForeign !== undefined) q.heldForeign = Math.max(0, q.heldForeign + v);
    }
  }
  if (list.length) s.ownerVersion++;
}
