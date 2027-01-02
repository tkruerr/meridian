// „Die Kasse ist leer“ (nur Spieler): Gibt das Land mehr aus, als es einnimmt, und reicht das Gold nur noch ein paar
// Wochen, fragt Emil, woran gespart wird: Heer in die Kaserne, Soldaten nach Hause, ein Kredit oder eine Sonderabgabe. Ohne Zufallsstrom.

import { disbandArmy } from './actions';
import { MERC_UPKEEP_FACTOR } from './balance';
import { debtsOf, lend, loanBlock, loanRate, loanSum, stretchLoans, stretchSave } from './loan';
import { addStab } from './realm';
import { REST_UPKEEP, resting, restBlock, setRest } from './rest';
import { enemiesOf, updateStats } from './state';
import { dayNet } from './flows';
import { takeWarbond, warbondTakeBlock } from './warbond';
import type { Army, DryAct, GameState } from './types';
import { UNITS } from './units';

export const DRY_START = 60, DRY_LEFT = 20, DRY_DAYS = 30, DRY_REST = 120, DRY_SHARE = 0.8, DRY_ARMY = 0.5; // kostet das Heer weniger als die Hälfte der Einnahmen, liegt es nicht am Heer
export const DRY_HOME_STAB = 3, DRY_TAX = 40, DRY_TAX_STAB = -8;
export const DRY_ACTS: readonly DryAct[] = ['rest', 'stretch', 'home', 'bond', 'loan', 'tax', 'wait'];

/** Was am Tag übrig bleibt, mit Tribut, Reparationen und Schutzgeld. */
export const dryNet = (s: GameState): number => dayNet(s, s.player);
/** Klamm im Frieden: Es bleibt kaum etwas übrig, und in der Truhe liegt fast nichts. Pleite geht so niemand, aber bauen kann man auch nicht. */
export const TIGHT_DAYS = 15, TIGHT_GOLD = 8, TIGHT_NET = 0.12;
export function dryTight(s: GameState): boolean {
  const p = s.player, inc = Math.max(0.05, s.stats[p]?.income ?? 0);
  return !enemiesOf(s, p).length && s.countries[p].treasury < TIGHT_GOLD * inc && dryNet(s) < TIGHT_NET * inc;
}
/** So viele Tage reicht das Gold noch; unendlich, wenn mehr hereinkommt als hinausgeht. */
export function dryLeft(s: GameState): number {
  const k = s.countries[s.player], v = dryNet(s);
  if (k.treasury < 0) return k.treasury + 30 * v < 0 ? 0 : Infinity; // im Minus, aber bald wieder heraus: kein Alarm
  return v < 0 ? k.treasury / -v : Infinity;
}
const raw = (a: Army): number => a.strength * (resting(a) ? REST_UPKEEP : 1) * (a.merc ? MERC_UPKEEP_FACTOR : 1) * (UNITS[a.kind ?? 'inf']?.upkeep ?? 1);
/** Unterhalt des Heeres allein, ohne Verwaltung, Kriegsmüdigkeit und Raten. */
const armyPay = (s: GameState): number => { const x = s.stats[s.player]; return Math.max(0, x.upkeep - (x.admin ?? 0) - (x.weary ?? 0) - debtsOf(s, s.player).reduce((n, l) => n + l.pay, 0)); };
/** Reicht es, wenn das Heer in die Kaserne geht? So viele Armeen, sonst 0. */
export function dryRest(s: GameState): number {
  const p = s.player, mine = s.armies.filter((a) => a.owner === p), all = mine.reduce((n, a) => n + raw(a), 0), can = mine.filter((a) => restBlock(s, a) === '');
  if (!can.length || all <= 0) return 0;
  const save = (can.reduce((n, a) => n + raw(a), 0) / all) * armyPay(s) * (1 - REST_UPKEEP);
  return dryNet(s) + save > 0 ? can.length : 0;
}
/** Armeen, die nach Hause gehen müssten, bis der Rest bezahlbar ist: erst Söldner, dann die schwächsten. */
export function dryHome(s: GameState): Army[] {
  const p = s.player, x = s.stats[p];
  if (enemiesOf(s, p).length) return [];
  const mine = s.armies.filter((a) => a.owner === p), all = mine.reduce((n, a) => n + raw(a), 0);
  const land = mine.filter((a) => a.kind !== 'fleet' && !a.battle).sort((a, b) => Number(!!b.merc) - Number(!!a.merc) || a.strength - b.strength || a.id - b.id);
  const army = armyPay(s), out: Army[] = [];
  let up = x.income - dryNet(s), pay = army;
  for (const a of land) {
    if (up <= DRY_SHARE * x.income || out.length >= land.length - 1) break;
    // Liegt es nicht am Heer, sondern an Schulden oder der Verwaltung, geht höchstens die Hälfte: Sonst steht das Land schutzlos da und ist trotzdem pleite
    if (pay <= DRY_ARMY * x.income && out.length >= Math.max(1, Math.floor(land.length / 2))) break;
    const cost = all > 0 ? (raw(a) / all) * army : 0;
    out.push(a); up -= cost; pay -= cost;
  }
  return out;
}
/** Lohnt es sich, mit den Geldgebern zu reden? Nur, wenn die Raten spürbar drücken. */
export const DRY_STRETCH = 0.08;
export const dryStretch = (s: GameState): number => { const v = stretchSave(s); return v >= DRY_STRETCH * Math.max(0.05, s.stats[s.player].income) ? v : 0; };
/** Wer leiht am günstigsten? Die mittlere Summe, sonst die kleine. */
export function dryLender(s: GameState): { from: number; size: number; gold: number; rate: number } | null {
  for (const size of [1, 0]) {
    const l = s.countries.filter((c) => c.id !== s.player && c.alive && loanBlock(s, c.id, s.player, size) === '').map((c) => ({ from: c.id, size, gold: loanSum(s, s.player, size), rate: loanRate(s, c.id, s.player, size) }));
    if (l.length) return l.sort((a, b) => a.rate - b.rate || a.from - b.from)[0];
  }
  return null;
}
export const dryTax = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * DRY_TAX;
export const dryOpen = (s: GameState): boolean => !!s.dry && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const dryBlock = (s: GameState, act: DryAct): '' | 'war' | 'few' | 'nobody' | 'peace' | 'owed' | 'trust' =>
  act === 'rest' ? (dryRest(s) ? '' : 'few') : act === 'stretch' ? (dryStretch(s) ? '' : 'few') : act === 'home' ? (enemiesOf(s, s.player).length ? 'war' : dryHome(s).length ? '' : 'few') : act === 'bond' ? warbondTakeBlock(s) : act === 'loan' && !dryLender(s) ? 'nobody' : '';

/** Was gerade zur Wahl steht: Kaserne, wenn sie reicht, im Frieden sonst Entlassungen, im Krieg eine Anleihe beim eigenen Volk. */
export const dryActs = (s: GameState): DryAct[] => { const war = enemiesOf(s, s.player).length > 0, rest = dryRest(s) > 0; return DRY_ACTS.filter((a) => (a === 'rest' ? rest : a === 'stretch' ? dryStretch(s) > 0 : a === 'home' ? !war && !rest : a === 'bond' ? war : true)); };
export function meetDry(s: GameState, act: DryAct): boolean {
  if (!dryOpen(s) || !DRY_ACTS.includes(act) || dryBlock(s, act)) return false;
  const p = s.player;
  let n = 0;
  if (act === 'rest') { n = dryRest(s); setRest(s, p, true); }
  else if (act === 'stretch') n = stretchLoans(s);
  else if (act === 'home') { for (const a of dryHome(s)) if (disbandArmy(s, p, a.id)) n++; addStab(s, p, DRY_HOME_STAB); }
  else if (act === 'bond') { if (!takeWarbond(s)) return false; }
  else if (act === 'loan') { const l = dryLender(s)!; if (!lend(s, l.from, p, l.size)) return false; }
  else if (act === 'tax') { s.countries[p].treasury += dryTax(s); addStab(s, p, DRY_TAX_STAB); }
  delete s.dry;
  if (act !== 'loan') s.events.push({ type: 'dry', how: act, n }); // den Kredit meldet loan.ts
  updateStats(s);
  return true;
}
export function dryStep(s: GameState): void {
  const p = s.player;
  if (s.dry && (!dryOpen(s) || s.day > s.dry || (dryLeft(s) > 3 * DRY_LEFT && !dryTight(s)))) delete s.dry;
  if (p >= 0 && s.countries[p]?.alive && dryTight(s)) s.tightAt ??= s.day; else delete s.tightAt;
  if (!s.cities || p < 0 || s.dry || s.exile || s.day % 3 || s.day < Math.max(DRY_START, s.dryNext ?? 0) || !s.countries[p].alive || s.speech || s.clash || s.need || (dryLeft(s) > DRY_LEFT && s.day - (s.tightAt ?? s.day) < TIGHT_DAYS)) return;
  s.dry = s.day + DRY_DAYS;
  s.dryNext = s.day + DRY_REST;
  s.events.push({ type: 'dry', how: 'start' });
}
