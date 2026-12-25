// Alarm im Frieden: Zieht jemand Truppen an unserer Grenze zusammen (ein Bot mit Kriegsplan oder der Spieler), rüstet das
// Land auf, stellt sein Heer dem Aufmarsch gegenüber und sucht dringender Verbündete. Wird der Angriff dadurch unattraktiv,
// gibt der andere seinen Plan auf (ai-war.ts: warPlan).

import { orderMove } from './actions';
import { power } from './ai-diplomacy';
import { linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { hasTruce } from './state';
import type { GameState } from './types';
import { massed } from './ultimatum';
import { isFleet } from './units';

const ALERT_MASS = 0.35; // Anteil des fremden Heeres an der Grenze
const ALERT_POWER = 0.5; // schwächere Länder sind keine Gefahr
const HOME = 3;
const ALERT_NOTE = 90; // erst nach so langer Ruhe meldet die Aufklärung dem Spieler den Alarm erneut
const POST = 3; // so weit hinter dem Aufmarsch steht das Heer

/** Wer marschiert gerade gegen `id` auf? -1: niemand. */
export function alertBy(s: GameState, id: number): number {
  for (const x of s.countries) {
    if (!x.alive || x.id === id || (x.id === s.player ? relation(s, x.id, id) >= 25 : x.plan?.target !== id)) continue;
    if (x.id === s.player && !s.stats[id].neighbors.includes(x.id)) continue;
    if (linked(s, id, x.id) || hasTruce(s, id, x.id) || power(s, x.id) < ALERT_POWER * power(s, id)) continue;
    // Truppen an der eigenen Hauptstadt sind kein Aufmarsch, auch wenn sie nahe der Grenze liegt (Berlin)
    if (massed(s, x.id, id, (cell) => cellDistance(cell, x.capital, s.W) <= HOME) >= ALERT_MASS || (x.plan?.target === id && near(s, x.id, x.plan.cell) >= ALERT_MASS)) return x.id;
  }
  return -1;
}
/** Anteil des Heeres von `x` nahe einer Zelle. */
function near(s: GameState, x: number, cell: number): number {
  let all = 0, n = 0;
  for (const a of s.armies) if (a.owner === x && !isFleet(a)) { all += a.strength; if (cellDistance(a.cell, cell, s.W) <= 4) n += a.strength; }
  return all > 0 ? n / all : 0;
}

/** Heer hinter der bedrohten Grenze sammeln. */
export function manBorder(s: GameState, id: number, foe: number): void {
  // Schwerpunkt des Aufmarschs: die stärkste fremde Armee, die unserer Hauptstadt am nächsten steht
  const cap = s.countries[id].capital;
  let from = -1, bv = 0;
  for (const a of s.armies) if (a.owner === foe && !isFleet(a)) { const v = a.strength / (5 + cellDistance(a.cell, cap, s.W)); if (v > bv) { bv = v; from = a.cell; } }
  if (from < 0) return;
  const c = s.countries[id];
  if (foe === s.player && (c.nextAlert ?? 0) <= s.day) s.events.push({ type: 'alert', by: id, to: foe });
  if (foe === s.player) c.nextAlert = s.day + ALERT_NOTE;
  let post = -1, bd = Infinity;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    if (s.owner[i] !== id) continue;
    const d = Math.abs(cellDistance(i, from, s.W) - POST) + 0.05 * cellDistance(i, cap, s.W); // im Zweifel auf dem Weg zur Hauptstadt
    if (d < bd) { bd = d; post = i; }
  }
  let paths = 2;
  for (const a of s.armies) {
    if (a.owner !== id || isFleet(a) || a.next >= 0 || a.battle || a.retreating || (a.wait ?? 0) > s.day || cellDistance(a.cell, post, s.W) <= 2.5) continue;
    if (paths-- <= 0) return;
    if (!orderMove(s, a, post, 6000)) a.wait = s.day + 60;
  }
}
