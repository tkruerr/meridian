// Der Maulwurf (nur Spieler): Geheime Akten sind bei einem Rivalen aufgetaucht. Vier Leute im Palast hatten einen Schlüssel, drei
// Zeugen haben nachts etwas gesehen, und nur für zwei bleibt Zeit. Wer klug fragt, weiß danach sicher, wer es war. Zwei Merkmale teilen
// die vier genau in Hälften, das dritte trennt nur eine Person ab. Auswahl ohne Zufallsstrom, damit die übrige Welt unverändert bleibt.

import { addRelation, allied, relation } from './diplomacy';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, MoleClue, MoleRole } from './types';

export const MOLE_FIRST = 260, MOLE_GAP = 520, MOLE_SPREAD = 160, MOLE_DAYS = 25, MOLE_ASKS = 2, MOLE_FOE = -10;
export const MOLE_STAB = 5, MOLE_SWAP = 15, MOLE_WRONG = 4, MOLE_LEAK = 8, MOLE_REL = 8;
export const MOLE_CLUES: readonly MoleClue[] = ['hat', 'glass', 'brolly'];
export const MOLE_ROLES: readonly MoleRole[] = ['car', 'cook', 'word', 'garden', 'files', 'coat', 'band', 'pane', 'mail', 'comb'];

const hash = (a: number, b: number): number => {
  let h = Math.imul(a + 0x71b, 0x9e3779b1) ^ Math.imul(b + 0x4c3, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return (h ^ (h >>> 13)) >>> 0;
};
const inc = (s: GameState) => Math.max(0.05, s.stats[s.player].income);
export const moleOpen = (s: GameState): boolean => !!s.mole && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const moleHas = (look: number, x: MoleClue): boolean => !!(look & (1 << MOLE_CLUES.indexOf(x)));
/** Trug die gesuchte Person das Merkmal? */
export const moleSays = (s: GameState, x: MoleClue): boolean => moleHas(s.mole!.looks[s.mole!.who], x);
/** Wer nach den Aussagen noch infrage kommt. */
export const moleLeft = (s: GameState): number[] => s.mole!.looks.map((_, i) => i).filter((i) => s.mole!.asked.every((x) => moleHas(s.mole!.looks[i], x) === moleSays(s, x)));
export const moleGold = (s: GameState, days: number): number => days * inc(s);

export function openMole(s: GameState, by: number): void {
  const seed = hash(s.day, (s.relSeed ?? 0) + by), odd = seed % 3, lone = (seed >>> 4) % 4, flip = (seed >>> 7) & 1, from = (seed >>> 9) % MOLE_ROLES.length, step = (seed >>> 13) & 1 ? 3 : 1;
  const [a, b] = [0, 1, 2].filter((x) => x !== odd);
  const looks = [0, 1, 2, 3].map((i) => { const j = i ^ ((seed >>> 16) & 3); return ((j & 1) << a) | ((j >> 1) << b) | (((i === lone ? 1 : 0) ^ flip) << odd); });
  s.mole = { by, who: (seed >>> 20) % 4, looks, roles: looks.map((_, i) => MOLE_ROLES[(from + i * step) % MOLE_ROLES.length]), asked: [], until: s.day + MOLE_DAYS };
  began(s, 'mole');
  s.events.push({ type: 'mole', how: 'start', by });
}
export function moleAsk(s: GameState, x: MoleClue): boolean {
  if (!moleOpen(s) || !MOLE_CLUES.includes(x) || s.mole!.asked.length >= MOLE_ASKS || s.mole!.asked.includes(x)) return false;
  s.mole!.asked.push(x);
  return true;
}
function close(s: GameState, how: 'caught' | 'wrong' | 'skip'): boolean {
  s.events.push({ type: 'mole', how, by: s.mole!.by });
  delete s.mole;
  s.moleNext = s.day + MOLE_GAP + jitter(s, 71, MOLE_SPREAD);
  return true;
}
const leak = (s: GameState) => { const k = s.countries[s.player]; k.treasury -= Math.min(Math.max(0, k.treasury), moleGold(s, MOLE_LEAK)); };
/** Gefasst wird die Person ausgetauscht, das bringt Geld. Trifft es die Falsche, ärgert sich der Palast, und die Akten sind trotzdem weg. */
export function moleBlame(s: GameState, i: number): boolean {
  if (!moleOpen(s) || !Number.isInteger(i) || i < 0 || i >= s.mole!.looks.length) return false;
  const p = s.player;
  if (i !== s.mole!.who) { addStab(s, p, -MOLE_WRONG); leak(s); return close(s, 'wrong'); }
  addStab(s, p, MOLE_STAB); s.countries[p].treasury += moleGold(s, MOLE_SWAP); addRelation(s, p, s.mole!.by, -MOLE_REL);
  return close(s, 'caught');
}
export function moleSkip(s: GameState): boolean {
  if (!moleOpen(s)) return false;
  leak(s);
  return close(s, 'skip');
}
/** Wer uns am wenigsten mag, lässt spionieren; -1, wenn uns niemand grollt. */
export function moleFoe(s: GameState): number {
  const p = s.player; let best = -1, low = MOLE_FOE;
  for (let c = 0; c < s.countries.length; c++) { if (c === p || !s.countries[c].alive || s.countries[c].overlord === p || allied(s, c, p)) continue; const r = relation(s, p, c); if (r < low) { low = r; best = c; } }
  return best;
}
export function moleStep(s: GameState): void {
  const p = s.player;
  if (s.mole && (!moleOpen(s) || !s.countries[s.mole.by]?.alive)) { delete s.mole; return; }
  if (s.mole) { if (s.day > s.mole.until) moleSkip(s); return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.moleNext ?? MOLE_FIRST) || !adventure(s, 'mole') || s.dilemma || s.summit || s.showdown || s.speech) return;
  const by = moleFoe(s);
  if (by >= 0) openMole(s, by);
}
