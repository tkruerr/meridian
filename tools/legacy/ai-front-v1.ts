// Einfache KI für Haltung, Ausbruch aus Kesseln und Operationen (siehe front.ts).

import { orderMove } from '../../src/sim/actions';
import { cpOf, opArmies, opBlock, startOp } from '../../src/sim/front';
import { cellDistance } from '../../src/sim/grid';
import { rand } from '../../src/sim/rng';
import { atWar } from '../../src/sim/state';
import { isFleet } from '../../src/sim/units';
import type { Army, GameState } from '../../src/sim/types';

/** Haltungen der KI: Wer angreift, stürmt (wenn er angriffslustig ist), wer im eigenen Land steht, hält die Stellung. */
export function aiFront(s: GameState, id: number, enemies: number[]): void {
  const own = s.armies.filter((a) => a.owner === id && !isFleet(a));
  if (!enemies.length) { for (const a of own) delete a.stance; return; }
  const bold = s.countries[id].aggression > 0.55;
  for (const a of own) {
    if (a.next >= 0 || s.owner[a.cell] !== id) { if (bold && a.morale > 0.6 && !a.cut) a.stance = 'assault'; else delete a.stance; }
    else a.stance = 'hold';
  }
  if (cpOf(s, id) < 45 || rand(s) > 0.15) return;
  const ids = (l: Army[]) => l.map((a) => a.id);
  const cut = own.filter((a) => a.cut);
  if (cut.length && opBlock(s, id, 'airlift', ids(cut)) === '') { startOp(s, id, 'airlift', ids(cut)); return; }
  const home = own.filter((a) => a.battle && a.morale < 0.45 && s.core[a.cell] === id);
  if (home.length && opBlock(s, id, 'laststand', ids(home)) === '') { startOp(s, id, 'laststand', ids(home)); return; }
  const guns = own.filter((a) => a.kind === 'art' && a.battle);
  if (guns.length && opBlock(s, id, 'barrage', ids(guns)) === '') { startOp(s, id, 'barrage', ids(guns)); return; }
  if (rand(s) < 0.35) for (const e of enemies) if (opArmies(s, id, 'partisans', [], e).length >= 2 && opBlock(s, id, 'partisans', [], e) === '') { startOp(s, id, 'partisans', [], e); return; }
  const go = own.filter((a) => a.next >= 0 && a.morale > 0.8 && atWar(s, id, s.owner[a.next]));
  if (go.length >= 2 && opBlock(s, id, 'blitz', ids(go)) === '') { startOp(s, id, 'blitz', ids(go)); return; }
  const tired = own.filter((a) => !a.battle && a.morale < 0.6);
  if (tired.length >= 2 && opBlock(s, id, 'regroup', ids(tired)) === '') startOp(s, id, 'regroup', ids(tired));
}

/** Eingeschlossene Armee: zum nächsten versorgten Kameraden oder zur Hauptstadt durchbrechen. */
export function breakout(s: GameState, a: Army): boolean {
  if (!a.cut) return false;
  let best = s.countries[a.owner].capital, bestD = cellDistance(a.cell, best, s.W);
  for (const b of s.armies) {
    if (b.owner !== a.owner || b.cut || isFleet(b)) continue;
    const d = cellDistance(a.cell, b.cell, s.W);
    if (d > 1.5 && d < bestD) { bestD = d; best = b.cell; }
  }
  return best !== a.cell && orderMove(s, a, best, 6000);
}
