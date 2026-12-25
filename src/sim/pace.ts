// Spieltempo für den Spieler: Entscheidungen sollen weder im Pulk kommen noch monatelang ausbleiben. Jede Frage an den
// Spieler wird vermerkt; alles, was warten kann, hält danach Abstand, und nach langer Stille kommt die nächste früher.

import type { GameEvent, GameState } from './types';

export const ASK_GAP = 12, ASK_IDLE = 50, IDLE_PULL = 60;

function asks(e: GameEvent, p: number): boolean {
  switch (e.type) {
    case 'dilemma': case 'motion': return true;
    case 'demand': return e.how === 'new';
    case 'showdown': case 'need': case 'plot': case 'clash': return ('how' in e ? e.how : e.what) === 'start';
    case 'chance': return e.how === 'open';
    case 'massing': return e.on && e.to === p; // Karte zum Aufmarsch (loom.ts)
    case 'squeeze': return e.how === 'hit' || e.how === 'leak';
    case 'bubble': return e.how === 'start' || e.how === 'sign';
    case 'captive': return e.how === 'lost' || e.how === 'caught';
    case 'lore': return e.how === 'lost';
    case 'forge': return e.how === 'test';
    case 'convoy': return e.how === 'start' || e.how === 'spotted';
    case 'wedge': return e.how === 'start';
    case 'pinch': return e.how === 'start';
    case 'peril': return e.how === 'start';
    case 'ring': return e.how === 'out';
    case 'polar': return e.how === 'offer' || e.how === 'card' || e.how === 'pole' || e.how === 'second';
    case 'frost': return e.how === 'ask';
    case 'road': return e.how === 'ask';
    case 'cold': return e.how === 'brink';
    case 'cabinet': return e.how === 'affair';
    case 'agent': return e.how === 'ask' || e.how === 'caught';
    case 'war': return e.a === p || e.b === p;
    case 'cityTaken': return e.by === p;
    default: return false;
  }
}
/** Wurde der Spieler heute etwas gefragt? Läuft mehrmals am Tag, damit auch Fragen vom selben Tag zählen. */
export function paceStep(s: GameState): void {
  if (s.player >= 0 && s.events.some((e) => asks(e, s.player))) s.asked = s.day;
}
/** Ist seit der letzten Frage genug Zeit vergangen? */
export const quiet = (s: GameState): boolean => s.day - (s.asked ?? -ASK_GAP) >= ASK_GAP;
export const idle = (s: GameState): boolean => s.day - (s.asked ?? 0) >= ASK_IDLE;
