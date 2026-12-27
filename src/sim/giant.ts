// Bund der Nachbarn (nur Spieler): Ist er der Riese seiner Gegend, wagt ihn niemand allein anzugreifen, und jahrelang geschieht nichts.
// Dann tun sich die Kleinen zusammen. Drei Runden lang rüsten sie, und in jeder hat der Spieler einen Zug: ein Land gewinnen, Zwietracht
// säen oder mit Manövern Eindruck machen. Sind sie am Ende zusammen stark genug, stellen sie ein Ultimatum, sonst zerfällt der Bund und
// schickt seine Soldaten heim. Ohne Zufallsstrom.

import { canDeclareWar, declareWar, disbandArmy, makePeace, recruitFree } from './actions';
import { power } from './ai-diplomacy';
import { seaTargets } from './ai-war';
import { ARMY_SIZE } from './balance';
import { bump } from './counters';
import { addRelation, linked, relation, vassalsOf } from './diplomacy';
import { grim, weighty } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, hasTruce, updateStats } from './state';
import type { GameState, GiantAct } from './types';

export const GIANT_MIN = 3, GIANT_MAX = 5, GIANT_ROUND = 75, GIANT_ROUNDS = 3, GIANT_LAST = 20, GIANT_REL = 45, GIANT_SOLO = 0.6, GIANT_BASE = 0.7;
/** Ab diesem Anteil an der Stärke des Spielers trauen sie sich, je Schwierigkeit; so stark wollen sie bis zum Ende werden. */
export const GIANT_DARE = [0.7, 0.65, 0.6] as const, GIANT_AIM = [0.72, 0.95, 1.2] as const;
export const WOO_DAYS = 14, WOO_REL = 20, WOO_TRUCE = 730, RUMOR_ODDS = 0.55, RUMOR_MEN = 1, AWE_DAYS = 12, AWE = 0.15, PAYOFF_DAYS = 70, PAYOFF_STAB = -4, PAYOFF_REL = 15, PAYOFF_TRUCE = 900;
export const GIANT_PAUSE = 2, GIANT_STAB = 6, GIANT_WON = 8, GIANT_KEEP = 0.9, GIANT_WAR = 365;
export const GIANT_ACTS: readonly GiantAct[] = ['woo', 'rumor', 'awe', 'wait'], LAST_ACTS: readonly GiantAct[] = ['stand', 'yield'];
const MAX_NEW = 6; // so viele Armeen stellt ein Land höchstens je Runde auf

const inc = (s: GameState, c = s.player): number => Math.max(0.05, s.stats[c].income);
const skill = (s: GameState): number => s.settings.aiSkill ?? 1;
function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x77a1d, 0x9e3779b1) ^ Math.imul(b + 0x4c1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
export const giantOn = (s: GameState): boolean => !!s.giant && !s.giant.war && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Wartet eine Frage auf den Spieler? */
export const giantOpen = (s: GameState): boolean => giantOn(s) && !!s.giant!.ask;
/** Stärke des Bundes im Verhältnis zum Spieler; Manöver lassen ihn stärker wirken. */
export const giantRatio = (s: GameState): number => s.giant!.foes.reduce((n, c) => n + might(s, c), 0) / Math.max(1, power(s, s.player) * (1 + AWE * (s.giant!.awe ?? 0)));
/** Ein Mitglied zählt samt seinen Vasallen, denn die ziehen mit in den Krieg. */
const might = (s: GameState, c: number): number => power(s, c) + vassalsOf(s, c).filter((v) => v !== s.player).reduce((n, v) => n + power(s, v), 0);
export const giantDare = (s: GameState): number => GIANT_DARE[skill(s)];

const fits = (s: GameState, c: number): boolean => {
  const p = s.player, k = s.countries[c];
  return k.alive && c !== p && k.overlord < 0 && k.neutral === undefined && !linked(s, p, c) && !hasTruce(s, p, c) && !atWar(s, p, c) && relation(s, c, p) < GIANT_REL;
};
/** Wer käme infrage? Nachbarn und Länder jenseits des Meeres, die den Spieler erreichen, die stärksten zuerst. Wer allein stark genug wäre, braucht keinen Bund. */
export function giantPool(s: GameState): number[] {
  const p = s.player, near = new Set(s.stats[p].neighbors);
  return s.countries.filter((c) => fits(s, c.id) && !enemiesOf(s, c.id).length && s.stats[c.id].armies > 0 && might(s, c.id) <= GIANT_SOLO * power(s, p) && (near.has(c.id) || seaTargets(s, c.id).includes(p)))
    .map((c) => ({ id: c.id, v: might(s, c.id) * (near.has(c.id) ? 2 : 1) })).sort((a, b) => b.v - a.v || a.id - b.id).map((x) => x.id);
}
/** Beginnt ein Bund? Aufgerufen, wenn sich allein kein Widersacher traut (feud.ts). */
export function startGiant(s: GameState): boolean {
  const p = s.player;
  if (!s.cities || s.giant || s.plot || s.coal?.foes || s.finale?.path || grim(s) || !weighty(s)) return false;
  // Nicht mehr, als für den Anfang nötig: Sonst stünde schon am ersten Tag eine Übermacht da
  const foes: number[] = [];
  let sum = 0;
  for (const c of giantPool(s)) { const v = might(s, c) / Math.max(1, power(s, p)); if (foes.length < GIANT_MAX && sum + v <= GIANT_BASE) { foes.push(c); sum += v; } }
  if (foes.length < GIANT_MIN) return false;
  s.giant = { foes, round: 1, next: s.day + GIANT_ROUND, ask: true, men: [], cells: s.stats[p].cells };
  arm(s);
  s.events.push({ type: 'giant', how: 'start', foe: foes[0], n: foes.length });
  return true;
}
/** Die Mitglieder rüsten: jede Runde einen Teil dessen, was zum Ziel fehlt. Den Sold zahlt die gemeinsame Kasse. */
function arm(s: GameState, extra = 0): void {
  const g = s.giant!, p = s.player, left = Math.max(1, GIANT_ROUNDS + 1 - g.round);
  let need = Math.max(0, GIANT_AIM[skill(s)] * power(s, p) - g.foes.reduce((n, c) => n + might(s, c), 0)) / left;
  const had = new Set(s.armies.map((a) => a.id));
  const each = Math.min(MAX_NEW, Math.ceil(need / ARMY_SIZE / Math.max(1, g.foes.length)));
  for (const c of g.foes) {
    const n = Math.min(MAX_NEW, (need > 0 ? each : 0) + extra);
    if (n <= 0) continue;
    recruitFree(s, c, n, ARMY_SIZE); need -= n * ARMY_SIZE;
    s.countries[c].treasury += inc(s, c) * 10;
  }
  for (const a of s.armies) if (!had.has(a.id) && g.foes.includes(a.owner)) g.men.push(a.id);
  updateStats(s);
}
function release(s: GameState, only?: number): void {
  const g = s.giant!;
  for (const id of g.men) { const a = s.armies.find((x) => x.id === id); if (a && !a.battle && (only === undefined ? g.foes.includes(a.owner) : a.owner === only) && !enemiesOf(s, a.owner).length) disbandArmy(s, a.owner, id); }
}
function leave(s: GameState, c: number): void {
  release(s, c);
  s.giant!.foes = s.giant!.foes.filter((x) => x !== c);
  (s.giant!.out ??= []).push(c);
  s.events.push({ type: 'giant', how: 'left', foe: c });
  updateStats(s);
}
/** Wer lässt sich am ehesten gewinnen? */
export const giantSoft = (s: GameState): number => [...s.giant!.foes].sort((a, b) => relation(s, b, s.player) - relation(s, a, s.player) || a - b)[0] ?? -1;
/** Wen träfe ein Gerücht am härtesten? */
export const giantHead = (s: GameState): number => [...s.giant!.foes].sort((a, b) => might(s, b) - might(s, a) || a - b)[0] ?? -1;
export function giantCost(s: GameState, act: GiantAct): number {
  return act === 'woo' ? inc(s) * WOO_DAYS + inc(s, giantSoft(s)) * 10 : act === 'awe' ? inc(s) * AWE_DAYS : act === 'yield' ? inc(s) * PAYOFF_DAYS : 0;
}
export const giantBlock = (s: GameState, act: GiantAct): '' | 'gold' => (giantCost(s, act) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '');
function end(s: GameState, how: 'broke' | 'yield' | 'off'): void {
  release(s);
  const n = s.giant!.foes.length;
  delete s.giant;
  if (how === 'broke') { addStab(s, s.player, GIANT_STAB); bump(s, 'feuds'); }
  s.events.push({ type: 'giant', how, n });
  updateStats(s);
}
function strike(s: GameState): void {
  const g = s.giant!, p = s.player, foes = g.foes.filter((c) => canDeclareWar(s, c, p));
  if (!foes.length) { end(s, 'broke'); return; }
  s.events.push({ type: 'giant', how: 'war', foe: foes[0], n: foes.length });
  for (const c of foes) declareWar(s, c, p);
  g.war = true; g.next = s.day + GIANT_WAR; g.foes = foes; g.cells = s.stats[p].cells; delete g.ask;
}
export function meetGiant(s: GameState, act: GiantAct): boolean {
  if (!giantOpen(s) || !(s.giant!.last ? LAST_ACTS : GIANT_ACTS).includes(act) || giantBlock(s, act)) return false;
  const g = s.giant!, p = s.player, gold = giantCost(s, act);
  s.countries[p].treasury -= gold;
  delete g.ask;
  if (act === 'stand') { strike(s); return true; }
  if (act === 'yield') {
    for (const c of g.foes) { s.countries[c].treasury += gold / g.foes.length; addRelation(s, p, c, PAYOFF_REL); s.truces.push({ a: p, b: c, until: s.day + PAYOFF_TRUCE }); }
    addStab(s, p, PAYOFF_STAB);
    end(s, 'yield');
    return true;
  }
  if (act === 'woo') { const c = giantSoft(s); s.countries[c].treasury += gold; addRelation(s, p, c, WOO_REL); s.truces.push({ a: p, b: c, until: s.day + WOO_TRUCE }); leave(s, c); }
  else if (act === 'rumor') {
    if (odd(g.next, giantHead(s)) < RUMOR_ODDS) leave(s, giantHead(s));
    else { arm(s, RUMOR_MEN); s.events.push({ type: 'giant', how: 'caught', foe: giantHead(s) }); }
  } else if (act === 'awe') { g.awe = (g.awe ?? 0) + 1; s.events.push({ type: 'giant', how: 'awe' }); }
  if (s.giant && s.giant.foes.length < 2) end(s, 'broke'); // einer allein ist kein Bund
  return true;
}
export function giantStep(s: GameState): void {
  const g = s.giant, p = s.player;
  if (!g) return;
  if (p < 0 || !s.countries[p].alive || s.exile || s.countries[p].overlord >= 0) { delete s.giant; return; }
  if (g.war) {
    const won = s.stats[p].cells >= GIANT_KEEP * g.cells, on = g.foes.filter((c) => s.countries[c].alive && atWar(s, c, p));
    if (on.length && s.day < g.next) return;
    // Ein Jahr standgehalten: Wer nichts gewonnen und nichts verloren hat, geht nach Hause
    // Auch die Freunde, die mit dem Bund gekommen sind
    const came = s.wars.filter((w) => (w.a === p || w.b === p) && Math.abs(w.start - (g.next - GIANT_WAR)) <= 10).map((w) => (w.a === p ? w.b : w.a));
    if (won) for (const c of new Set([...on, ...came])) if (!s.landCells.some((i) => (s.owner[i] === p && s.core[i] === c) || (s.owner[i] === c && s.core[i] === p))) makePeace(s, c, p);
    delete s.giant;
    if (won) { addStab(s, p, GIANT_WON); bump(s, 'feuds'); }
    s.events.push({ type: 'giant', how: won ? 'won' : 'over' });
    return;
  }
  for (const c of [...g.foes]) if (!fits(s, c)) leave(s, c);
  if (g.foes.length < 2) { end(s, 'broke'); return; }
  if (s.day < g.next) return;
  if (g.last) { strike(s); return; } // keine Antwort auf das Ultimatum ist auch eine
  if (g.round >= GIANT_ROUNDS) {
    if (giantRatio(s) < giantDare(s)) { end(s, 'broke'); return; }
    g.last = true; g.next = s.day + GIANT_LAST; g.ask = true;
    s.events.push({ type: 'giant', how: 'last', foe: giantHead(s), n: g.foes.length });
    return;
  }
  g.round++; g.next = s.day + GIANT_ROUND; g.ask = true;
  // Wer noch zusah, setzt sich dazu: Mit einem einzigen Geschenk ist der Bund nicht erledigt
  const more = skill(s) > 0 && g.foes.length < GIANT_MAX ? giantPool(s).find((c) => !g.foes.includes(c) && !g.out?.includes(c)) : undefined;
  if (more !== undefined) { g.foes.push(more); s.events.push({ type: 'giant', how: 'join', foe: more }); }
  arm(s);
  s.events.push({ type: 'giant', how: 'round', foe: giantHead(s), n: g.foes.length });
}
