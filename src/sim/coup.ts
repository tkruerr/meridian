// Putsch (nur Spieler): Murrt das Militär lange, tuscheln Offiziere in der Kaserne. Der Spieler hat COUP_DAYS Tage, ihre Treue
// zurückzugewinnen. Reicht das nicht, kommt die Nacht der Entscheidung: Rede im Radio, treue Truppen oder ein teurer Handel.
// Verliert er sie, regiert ein Jahr lang ein Militärrat mit. Auswahl ohne Zufallsstrom der Simulation.

import { addRelation, addThreat, alliesOf } from './diplomacy';
import { bump } from './counters';
import { cellDistance } from './grid';
import type { Fx } from './mods';
import { asking, jitter, weighty } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { CoupAct, CoupNight, FactionId, GameState } from './types';

export const COUP_FROM = 420, COUP_MOOD = 45, COUP_GRUDGE = 150, COUP_DAYS = 45, COUP_SAFE = 60, COUP_START = 26, COUP_NIGHT_DAYS = 8;
export const COUP_REST = 1500, COUP_JUNTA = 365, COUP_NEAR = 3;
export const JUNTA_FX: Fx = { dmg: 0.05, income: -0.1, upkeep: 0.1, research: -0.05 };
/** pay: Tage Einkommen; v: Treue der Offiziere; army/people: Stimmung; morale: Kampfmoral aller Armeen. */
export const COUPS: Record<CoupAct, { pay: number; v: number; army: number; people: number; morale: number }> = {
  pay: { pay: 22, v: 20, army: 10, people: 0, morale: 0 },
  medal: { pay: 6, v: 9, army: 5, people: -5, morale: 0 },
  shuffle: { pay: 0, v: 15, army: -4, people: 0, morale: -0.25 },
  watch: { pay: 7, v: 4, army: 0, people: 0, morale: 0 },
};
export const COUP_ACTS = Object.keys(COUPS) as CoupAct[], COUP_NIGHTS: readonly CoupNight[] = ['radio', 'guard', 'deal'];
export const COUP_WATCH = 0.1, DEAL_PAY = 40, DEAL_STAB = -8, DEAL_ARMY = 20;
export const COUP_WIN = { stab: 8, army: 20 }, COUP_LOSS = { stab: -18, gold: 0.4, people: -12, ally: -12 };
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
const live = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
function feel(s: GameState, f: FactionId, d: number): void { const m = s.factions?.mood; if (m) m[f] = clamp(m[f] + d, 0, 100); }

export const coupCost = (s: GameState, act: CoupAct): number => COUPS[act].pay * inc(s);
export const coupDeal = (s: GameState): number => Math.min(DEAL_PAY * inc(s), Math.max(0, s.countries[s.player].treasury));
export const coupOpen = (s: GameState): boolean => live(s) && !!s.coup && !s.coup.night;
export const coupNight = (s: GameState): boolean => live(s) && !!s.coup?.night;
/** Die Karte zu Beginn: Danach steht alles im Staatsfenster. */
export const coupAsk = (s: GameState): boolean => coupOpen(s) && !s.coup!.seen;
export function coupBlock(s: GameState, act: CoupAct): '' | 'none' | 'done' | 'gold' {
  if (!coupOpen(s) || !COUPS[act]) return 'none';
  if (s.coup!.done.includes(act)) return 'done';
  return s.countries[s.player].treasury < coupCost(s, act) ? 'gold' : '';
}
/** Anteil der Landtruppen, der bei der Hauptstadt steht: Nur wer da ist, kann in der Nacht helfen. */
export function coupGuard(s: GameState): number {
  const p = s.player, cap = s.countries[p].capital;
  let all = 0, near = 0;
  for (const a of s.armies) if (a.owner === p && a.kind !== 'fleet') { all += a.strength; if (cellDistance(a.cell, cap, s.W) <= COUP_NEAR) near += a.strength; }
  return all > 0 ? near / all : 0;
}
export function coupChance(s: GameState, how: CoupNight): number {
  const x = s.coup; if (!x) return 0; // die Nacht ist schon vorbei, während die Szene noch läuft
  const plus = x.done.includes('watch') ? COUP_WATCH : 0;
  if (how === 'deal') return 1;
  if (how === 'radio') return clamp(0.12 + (s.factions?.mood.people ?? 50) / 160 + (s.countries[s.player].stab ?? 60) / 500 + plus + (x.tune === 1 ? TUNE_GOOD : x.tune === 0 ? -TUNE_BAD : 0), 0.1, 0.92);
  return clamp(0.1 + 0.4 * coupGuard(s) + x.v / 170 + plus, 0.1, 0.92);
}
// ---------- Der freie Sender: nur in der Szene, vor der Rede im Radio ----------
export const TUNES = 5, TUNE_GOOD = 0.15, TUNE_BAD = 0.06;
export const tuneOpen = (s: GameState): boolean => coupNight(s) && s.coup!.tune === undefined;
export const tuneFree = (s: GameState): number => (s.coup ? Math.abs(Math.floor(s.coup.until) * 7 + s.player * 3 + (s.relSeed ?? 0)) % TUNES : 0);
export function tuneCoup(s: GameState, n: number): boolean {
  if (!tuneOpen(s) || !Number.isInteger(n) || n < -1 || n >= TUNES) return false;
  s.coup!.tune = n < 0 ? -1 : n === tuneFree(s) ? 1 : 0; return true;
}
function end(s: GameState, how: 'calm' | 'won' | 'deal' | 'lost'): void {
  delete s.coup;
  s.coupNext = s.day + COUP_REST;
  s.grudge = 0;
  s.events.push({ type: 'coup', how });
}
export function meetCoup(s: GameState, act: CoupAct | CoupNight | 'later'): boolean {
  const p = s.player, x = s.coup;
  if (!live(s) || !x) return false;
  const k = s.countries[p];
  if (act === 'later') { if (!coupAsk(s)) return false; x.seen = true; return true; }
  if (act === 'radio' || act === 'guard' || act === 'deal') {
    if (!x.night) return false;
    if (act === 'deal') { k.treasury -= coupDeal(s); addStab(s, p, DEAL_STAB); feel(s, 'army', DEAL_ARMY); end(s, 'deal'); return true; }
    if (jitter(s, 211 + (act === 'radio' ? 1 : 2), 999) / 1000 < coupChance(s, act)) {
      addStab(s, p, COUP_WIN.stab); feel(s, 'army', COUP_WIN.army); bump(s, 'coups'); end(s, 'won');
      return true;
    }
    k.treasury -= Math.max(0, k.treasury) * COUP_LOSS.gold;
    addStab(s, p, COUP_LOSS.stab); addThreat(s, p, 5); feel(s, 'people', COUP_LOSS.people); feel(s, 'army', COUP_WIN.army);
    for (const a of alliesOf(s, p)) addRelation(s, p, a, COUP_LOSS.ally);
    s.junta = s.day + COUP_JUNTA;
    end(s, 'lost');
    return true;
  }
  if (coupBlock(s, act)) return false;
  const q = COUPS[act];
  k.treasury -= coupCost(s, act);
  x.done.push(act); x.seen = true;
  x.v = clamp(x.v + q.v, 0, 100);
  feel(s, 'army', q.army); feel(s, 'people', q.people);
  if (q.morale) for (const a of s.armies) if (a.owner === p) a.morale = Math.max(0.2, a.morale + q.morale);
  if (x.v >= COUP_SAFE) { addStab(s, p, 3); end(s, 'calm'); }
  return true;
}
export const juntaFx = (s: GameState): Fx | null => (s.junta !== undefined && s.junta > s.day ? JUNTA_FX : null);
export function coupStep(s: GameState): void {
  const p = s.player, x = s.coup;
  if (s.junta !== undefined && s.junta <= s.day) { delete s.junta; s.events.push({ type: 'coup', how: 'free' }); }
  if (!live(s)) { if (x) delete s.coup; return; }
  if (x) {
    if (x.night) { if (s.day > x.until) meetCoup(s, 'guard'); return; }
    if (s.day < x.until) return;
    x.night = true; x.until = s.day + COUP_NIGHT_DAYS;
    s.events.push({ type: 'coup', how: 'night' });
    return;
  }
  if (s.day % 10 !== 4 || s.day < COUP_FROM - COUP_GRUDGE || s.junta !== undefined) return;
  const mood = s.factions?.mood.army ?? 50, stab = s.countries[p].stab ?? 60;
  s.grudge = clamp((s.grudge ?? 0) + (mood < COUP_MOOD || stab < 35 ? 10 : -20), 0, COUP_GRUDGE + 100);
  if (s.grudge < COUP_GRUDGE || s.day < Math.max(COUP_FROM, s.coupNext ?? 0) || enemiesOf(s, p).length || s.countries[p].overlord >= 0 || !weighty(s) || s.dilemma || s.summit || s.showdown || s.speech) return;
  s.coup = { until: s.day + COUP_DAYS, v: Math.round(clamp(COUP_START + (mood - 38) * 0.6, 15, 34)), done: [] };
  s.events.push({ type: 'coup', how: 'start' });
  asking(s);
}
