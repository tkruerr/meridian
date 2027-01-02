// Ausbrechen: der nächste sichere Ort für eine eingekesselte Armee, wenn man ihn nicht selbst auf der Karte suchen will.
import { atWar, isFleet, supplied, supplyMap, type Army, type GameState } from '../sim';
import { cellDistance, neighbor } from '../sim/grid';

const REACH = 40; // weiter weg hilft kein Ausbruch mehr
const CLEAR = 3; // so nah darf am Ziel kein Feind stehen

/** Nächstes eigenes Feld mit Nachschub und ohne Feind in der Nähe, sonst -1. ok prüft, ob die Armee dorthin kommt. */
export function safeCell(s: GameState, a: Army, ok: (cell: number) => boolean = () => true): number {
  const map = supplyMap(s), foes = s.armies.filter((b) => !isFleet(b) && !b.retreating && atWar(s, a.owner, b.owner) && cellDistance(b.cell, a.cell, s.W) < REACH + CLEAR);
  let tries = 0;
  for (let r = 1; r <= REACH; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx += Math.abs(dy) === r ? 1 : 2 * r) {
    const c = neighbor(a.cell, dx, dy, s.W, s.H);
    if (c < 0 || s.terrain[c] === 0 || s.owner[c] !== a.owner) continue;
    if (foes.some((b) => cellDistance(b.cell, c, s.W) < CLEAR) || !supplied(s, { ...a, cell: c }, map)) continue;
    if (ok(c)) return c;
    if (++tries >= 5) return -1; // eine Insel oder ein abgeriegeltes Gebiet: nicht hunderte Wege suchen
  }
  return -1;
}
