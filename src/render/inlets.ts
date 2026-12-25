// Enge Buchten: Die Karte glättet Rinnen von ein, zwei Zellen Breite zu Land. Ein Schiff dort stünde scheinbar im Feld.
// Deshalb wird es ein Stück weiter draußen gezeichnet, im nächsten sichtbaren Wasser. Die Regeln rechnen mit der echten Zelle.

const REACH = 4; // Zellen, weiter wird kein Schiff verschoben
const known = new WeakMap<object, Map<number, number>>();

const wet = (terrain: ArrayLike<number>, x: number, y: number, W: number) => y >= 0 && y * W < terrain.length && !terrain[y * W + ((x + W) % W)];
/** Wie viele der neun Zellen ringsum Wasser sind. */
function around(terrain: ArrayLike<number>, x: number, y: number, W: number): number {
  let n = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (wet(terrain, x + i, y + j, W)) n++;
  return n;
}

/** Zelle, in der ein Schiff aus dieser Zelle gezeichnet wird. */
export function seaSpot(terrain: ArrayLike<number> & object, cell: number, W: number): number {
  if (terrain[cell]) return cell;
  let m = known.get(terrain);
  if (!m) known.set(terrain, (m = new Map()));
  const old = m.get(cell);
  if (old !== undefined) return old;
  const x = cell % W, y = Math.floor(cell / W);
  let best = cell;
  if (around(terrain, x, y, W) < 5) {
    // Nur übers Wasser weiter, damit kein Schiff auf der falschen Seite einer Landzunge landet
    const seen = new Set([cell]);
    let edge = [cell], far = Infinity;
    for (let step = 0; step < REACH && far === Infinity; step++) {
      const next: number[] = [];
      for (const c of edge) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = (c % W) + i, cy = Math.floor(c / W) + j, n = cy * W + ((cx + W) % W);
        if (!wet(terrain, cx, cy, W) || seen.has(n)) continue;
        seen.add(n); next.push(n);
        const d = Math.hypot(Math.min(Math.abs(cx - x), W - Math.abs(cx - x)), cy - y);
        if (d < far && around(terrain, n % W, cy, W) >= 6) { far = d; best = n; }
      }
      edge = next;
    }
  }
  m.set(cell, best);
  return best;
}
/** Mitte dieser Zelle in Zellen, bei Schiffen in engen Buchten die Mitte des sichtbaren Wassers davor. */
export function cellSpot(terrain: ArrayLike<number> & object, cell: number, W: number): [number, number] {
  const c = seaSpot(terrain, cell, W);
  return [(c % W) + 0.5, Math.floor(c / W) + 0.5];
}
/** Auf welcher Seite mehr Wasser liegt: 1 rechts, -1 links. Dort liegt das Schiff neben seinem Schild. */
export function seaSide(terrain: ArrayLike<number> & object, cell: number, W: number): 1 | -1 {
  const c = seaSpot(terrain, cell, W), x = c % W, y = Math.floor(c / W);
  let right = 0;
  for (let i = 1; i <= 3; i++) right += Number(wet(terrain, x + i, y, W)) - Number(wet(terrain, x - i, y, W));
  return right < 0 ? -1 : 1;
}
