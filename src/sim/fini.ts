// Fini, die Praktikantin (nur Spieler): Die Tochter der Palastköchin will Präsidentin werden. Jede Lektion macht sie mutiger, schlauer oder
// herzlicher. Dazwischen übernimmt sie eigene Aufträge, die je nach Stärke gelingen. Nach gut zwei Jahren bekommt sie einen echten Posten, der
// umso mehr bringt, je mehr sie auf diesem Gebiet kann. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import type { Fx } from './mods';
import { debut, dire, first, quiet } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import type { FiniJob, FiniTrait, GameState } from './types';

export const FINI_TRAITS: readonly FiniTrait[] = ['brave', 'wit', 'heart'], FINI_JOBS: readonly FiniJob[] = ['brave', 'wit', 'heart', 'vice'];
export const FINI_FIRST = 130, FINI_GAP = 55, FINI_SPREAD = 25, FINI_AGAIN = 420, FINI_OPEN = 25, FINI_PATIENCE = 25, FINI_START = 1, FINI_LEARN = 2;
export const FINI_BASE = 0.3, FINI_STEP = 0.07, FINI_TOP = 0.95, FINI_MEN = 0.08, FINI_BRAIN = 0.15, FINI_GOLD = 8, FINI_REL = 14, FINI_VICE = 5;
/** Ablauf: l Lektion, q Auftrag, j Posten. */
export const FINI_PLAN = 'llqllqllqlj', FINI_LESSONS = 7;
const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 151 + 5, 0x9e3779b1) ^ Math.imul((s.fini?.step ?? 0) * 83 + s.player + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const finiOpen = (s: GameState): boolean => !!s.fini?.card && here(s);
/** Die wievielte Lektion oder der wievielte Auftrag gerade dran ist, ab 0. */
export const finiRound = (s: GameState): number => { const f = s.fini!, k = FINI_PLAN[f.step]; return FINI_PLAN.slice(0, f.step).split(k).length - 1; };
/** Jede Partie beginnt mit einer anderen Lektion. */
export const finiLesson = (s: GameState): number => (finiRound(s) + (s.relSeed ?? 0)) % FINI_LESSONS;
/** Reihenfolge der drei Antworten: Sonst stünde Mut immer oben. */
export const finiOrder = (s: GameState): FiniTrait[] => { const a = Math.floor(odd(s, 1) * 3), l = [FINI_TRAITS[a], FINI_TRAITS[(a + 1) % 3], FINI_TRAITS[(a + 2) % 3]]; return odd(s, 2) < 0.5 ? l : [l[0], l[2], l[1]]; };
export const finiOdds = (s: GameState, t: FiniTrait): number => Math.min(FINI_TOP, FINI_BASE + FINI_STEP * s.fini![t]);
/** Gelingt der Auftrag? Steht fest, sobald die Zettel am Brett hängen. */
export const finiWins = (s: GameState, t: FiniTrait): boolean => odd(s, 9) < finiOdds(s, t);
/** Der unfreundlichste Nachbar, mit dem noch Frieden ist: Dort hilft ein netter Besuch am meisten. */
export const finiHost = (s: GameState): number => s.stats[s.player].neighbors.filter((c) => s.countries[c]?.alive && !atWar(s, s.player, c)).sort((a, b) => relation(s, s.player, a) - relation(s, s.player, b) || a - b)[0] ?? -1;
/** Lohn eines gelungenen Auftrags, jede Runde mehr. */
export function finiPrize(s: GameState, t: FiniTrait): { men: number; brain: number; gold: number; rel: number; stab: number } {
  const k = 1 + finiRound(s) * 0.5, p = s.player, st = s.stats[p], c = s.countries[p], none = { men: 0, brain: 0, gold: 0, rel: 0, stab: 0 };
  if (t === 'brave') return { ...none, men: Math.round(Math.max(0, Math.min(st.manpowerCap * FINI_MEN * k, st.manpowerCap - c.manpower))), stab: 2 };
  if (t === 'wit') return c.research ? { ...none, brain: FINI_BRAIN * k } : { ...none, gold: Math.max(0.05, st.income) * FINI_GOLD * k };
  return finiHost(s) < 0 ? { ...none, stab: 4 } : { ...none, rel: Math.round(FINI_REL * k), stab: 2 };
}
/** Was der Posten bringt, für immer. */
export function finiJobFx(s: GameState, j: FiniJob): Fx {
  const f = s.fini!;
  if (j === 'brave') return { dmg: Math.round(f.brave * 0.4) / 100, def: Math.round(f.brave * 0.4) / 100 };
  if (j === 'wit') return { research: Math.round(f.wit) / 100 };
  if (j === 'heart') return { stab: Math.round(f.heart * 0.5) };
  return { income: Math.round((f.brave + f.wit + f.heart) * 0.25) / 100, stab: 2 };
}
export const finiFx = (s: GameState): Fx => finiJobFx(s, s.fini!.job!);
/** Vizepräsidentin wird nur, wer überall etwas kann. */
export const finiFit = (s: GameState, j: FiniJob): boolean => j !== 'vice' || FINI_TRAITS.every((t) => s.fini![t] >= FINI_VICE);
export function meetFini(s: GameState, act: FiniJob | 'yes' | 'no'): boolean {
  if (!finiOpen(s)) return false;
  const f = s.fini!, p = s.player, k = s.countries[p], card = f.card!;
  if (card === 'meet') {
    if (act !== 'yes' && act !== 'no') return false;
    if (act === 'no') { s.fini = { ...f, next: s.day + FINI_AGAIN }; delete s.fini.card; delete s.fini.until; delete s.fini.met; return true; }
    s.events.push({ type: 'fini', how: 'start' });
  } else if (act === 'yes' || act === 'no') return false;
  else if (card === 'job') {
    if (!finiFit(s, act)) return false;
    f.job = act; delete f.card; delete f.until;
    s.events.push({ type: 'fini', how: 'job', job: act });
    return true;
  } else if (act === 'vice') return false;
  else if (card === 'lesson') { f[act] += FINI_LEARN; f.step++; }
  else {
    const win = finiWins(s, act), x = finiPrize(s, act), host = finiHost(s);
    if (win) {
      addStab(s, p, x.stab); k.manpower += x.men; k.treasury += x.gold;
      if (x.brain) k.research!.left = Math.max(1, k.research!.left - k.research!.total * x.brain);
      if (x.rel) addRelation(s, p, host, x.rel);
    }
    f[act] += FINI_LEARN; f.step++; // aus einem Fehlschlag lernt sie genauso viel
    s.events.push({ type: 'fini', how: win ? 'won' : 'lost', job: act });
  }
  delete f.card; delete f.until;
  f.next = s.day + FINI_GAP + Math.floor(odd(s, 3) * FINI_SPREAD);
  return true;
}
/** Rat für Minister: eine Stärke ausbauen und Aufträge nach der besten Chance vergeben. */
export function finiAdvice(s: GameState): FiniJob | 'yes' {
  if (s.fini!.card === 'meet') return 'yes';
  return [...FINI_TRAITS].sort((a, b) => s.fini![b] - s.fini![a])[0];
}
export function finiStep(s: GameState): void {
  if (!s.cities || s.player < 0) return;
  if (!s.fini) { if (s.day < 5 || !here(s)) return; s.fini = { next: debut(s, 'fini', Math.max(s.day + 25, first(s, FINI_FIRST, 815, 50, 90))), step: 0, brave: FINI_START, wit: FINI_START, heart: FINI_START }; }
  const f = s.fini;
  if (f.job || !here(s)) return;
  if (f.card) { if (s.day >= f.until!) meetFini(s, f.card === 'meet' ? 'no' : f.card === 'job' ? finiAdvice(s) as FiniJob : finiOrder(s)[0]); return; }
  if (s.day < f.next || dire(s) || (s.day < f.next + FINI_PATIENCE && !quiet(s))) return;
  const k = FINI_PLAN[f.step];
  f.card = !f.met ? 'meet' : k === 'l' ? 'lesson' : k === 'q' ? 'quest' : 'job';
  if (f.card === 'meet') f.met = true;
  f.until = s.day + FINI_OPEN;
  s.events.push({ type: 'fini', how: f.card });
}
