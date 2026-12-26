// Herzen gewinnen: Eine Region im Nachbarland schließt sich freiwillig an. Der Spieler wirbt um eine Stadt; wie schnell das geht,
// hängt davon ab, wie viel besser es den Leuten bei ihm ginge. Auf halbem Weg protestiert der Nachbar, am Ende stimmt die Region
// ab. Ein Weg zu wachsen für alle, denen jeder Nachbar zu stark ist. Zwischen anderen Ländern geschieht es ab und zu von allein.

import { SETTLED } from './occupation';
import { bump } from './counters';
import { addRelation, addThreat, allied, linked, relation } from './diplomacy';
import { stability } from './mods';
import { quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, lacks, updateGeography, updateStats } from './state';
import { borderLand, cityLand } from './treaty';
import type { GameState, HeartsAct } from './types';
import { citiesOf } from './cities';

export const HEARTS_FROM = 90, HEARTS_CELLS = 10, HEARTS_START = 12, HEARTS_PUSH = 8, HEARTS_PUSH_GAIN = 8, HEARTS_PUSH_REST = 90; // Kosten in Tagen Einkommen
export const HEARTS_PROTEST = 45, HEARTS_ASK = 30, HEARTS_VOTE = 60, HEARTS_REST = 540, HEARTS_LOST_REST = 180;
export const HEARTS_CALM = 120, HEARTS_CALM_REL = 10, HEARTS_PAY = 20, HEARTS_DEFY = 1.5, HEARTS_DEFY_REL = -30;
export const HEARTS_JOIN_REL = -45, HEARTS_JOIN_THREAT = 4, HEARTS_BUY_REL = -8, HEARTS_TRUCE = 365 * 3, HEARTS_WAIVE_REL = 35, HEARTS_WAIVE_STAB = 4;
const PRICE = 600; // so viele Tage Ertrag der Region kostet die Entschädigung
const WORLD_EVERY = 60, WORLD_REST = 300, WORLD_CALM = 60, WORLD_SAD = 30;

const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
const wealth = (s: GameState, c: number): number => inc(s, c) / Math.max(1, s.stats[c].pop);
export const heartsCost = (s: GameState, act: HeartsAct): number =>
  act === 'start' ? HEARTS_START * inc(s, s.player) : act === 'push' ? HEARTS_PUSH * inc(s, s.player) : act === 'pay' ? HEARTS_PAY * inc(s, s.player) : act === 'buy' ? buyPrice(s) : 0;
function buyPrice(s: GameState): number {
  const x = s.hearts!, n = heartsLand(s, x.foe, x.city).length;
  return Math.max(10 * inc(s, s.player), (n / Math.max(1, s.stats[x.foe].cells)) * inc(s, x.foe) * PRICE);
}
/** Das Gebiet, das mitkommt: Umland der Stadt mit Weg zur Grenze, sonst (city −1) Grenzland. */
export const heartsLand = (s: GameState, foe: number, city: number): number[] => (city >= 0 ? cityLand(s, s.player, foe, city) : borderLand(s, s.player, foe));
/** Welche Regionen kommen infrage? Höchstens drei Städte, die größten zuerst, sonst das Grenzland. */
export function heartsChoices(s: GameState, foe: number): number[] {
  const list = citiesOf(s, foe).filter((i) => heartsLand(s, foe, i).length > 0).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b).slice(0, 3);
  return list.length ? list : heartsLand(s, foe, -1).length ? [-1] : [];
}
/** Warum geht es mit diesem Land nicht? '' heißt: Es geht. */
export function heartsBlock(s: GameState, foe: number): '' | 'none' | 'war' | 'friend' | 'rest' | 'small' | 'busy' {
  const p = s.player;
  if (!s.cities || p < 0 || s.exile || foe < 0 || foe === p || !s.countries[foe]?.alive || !s.countries[p].alive || !s.stats[p].neighbors.includes(foe)) return 'none';
  if (s.hearts) return 'busy';
  if (atWar(s, p, foe)) return 'war';
  if (linked(s, p, foe) || allied(s, p, foe)) return 'friend';
  if (Math.max(HEARTS_FROM, s.heartsNext ?? 0) > s.day) return 'rest';
  return s.stats[foe].cells < HEARTS_CELLS || !heartsChoices(s, foe).length ? 'small' : '';
}
export type HeartsWhy = 'calm' | 'rich' | 'war' | 'kind' | 'hate' | 'core' | 'defy';
/** Was die Leute überzeugt und was sie abhält, in Punkten je Tag. */
export function heartsWhy(s: GameState, foe: number, city: number): { id: HeartsWhy; v: number }[] {
  const p = s.player, out: { id: HeartsWhy; v: number }[] = [], land = heartsLand(s, foe, city);
  out.push({ id: 'calm', v: 0.2 * ((stability(s, p) - stability(s, foe)) / 100) });
  out.push({ id: 'rich', v: 0.05 * Math.max(-1, Math.min(1.5, Math.log2(wealth(s, p) / wealth(s, foe)))) });
  if (enemiesOf(s, foe).length) out.push({ id: 'war', v: 0.05 });
  if (s.fame?.id === 'kind' || s.fame?.id === 'friend') out.push({ id: 'kind', v: 0.03 * (s.fame.lvl ?? 1) });
  if (relation(s, p, foe) < -30) out.push({ id: 'hate', v: -0.03 });
  if (land.length && land.filter((i) => s.core[i] !== foe).length * 2 > land.length) out.push({ id: 'core', v: 0.08 });
  return out;
}
export const heartsPace = (s: GameState, foe: number, city: number): number => Math.max(0.03, Math.min(0.4, 0.08 + heartsWhy(s, foe, city).reduce((v, x) => v + x.v, 0))) * (s.hearts?.act === 'defy' ? HEARTS_DEFY : 1);
export const heartsOpen = (s: GameState): boolean => !!s.hearts?.ask && !s.exile && s.player >= 0 && s.countries[s.player].alive;
export function heartsActBlock(s: GameState, act: HeartsAct): '' | 'none' | 'wait' | 'gold' {
  const x = s.hearts;
  if (!x) return 'none';
  if (act === 'push' && ((x.push ?? 0) > s.day || (x.rest ?? 0) > s.day || x.ask)) return 'wait';
  return lacks(s, s.player, heartsCost(s, act)) ? 'gold' : '';
}
/** Gebiet friedlich übergeben: kein Aufstand, keine Unruhe. */
export function cedeLand(s: GameState, to: number, land: readonly number[]): void {
  const k = s.countries[to];
  s.settled ??= new Uint8Array(s.W * s.H);
  for (const i of land) { s.owner[i] = to; if (s.core[i] !== to) { s.settled[i] = SETTLED; if (k.foreignCells >= 0) k.foreignCells++; } }
  for (const x of s.cities ?? []) if (land.includes(x.cell)) delete x.job;
  s.ownerVersion++;
  updateStats(s);
  updateGeography(s);
}
function end(s: GameState, how: 'join' | 'buy' | 'waive' | 'lost' | 'drop'): void {
  const { foe, city } = s.hearts!;
  delete s.hearts;
  s.heartsNext = s.day + (how === 'join' || how === 'buy' ? HEARTS_REST : HEARTS_LOST_REST);
  if (how !== 'drop') s.events.push({ type: 'hearts', how, foe, city });
}
export function doHearts(s: GameState, act: HeartsAct, foe = -1, city = -1): boolean {
  const p = s.player, x = s.hearts;
  if (act === 'start') {
    if (heartsBlock(s, foe) !== '' || !heartsChoices(s, foe).includes(city) || lacks(s, p, heartsCost(s, 'start'))) return false;
    s.countries[p].treasury -= heartsCost(s, 'start');
    s.hearts = { foe, city, since: s.day, v: 0 };
    s.events.push({ type: 'hearts', how: 'start', foe, city });
    return true;
  }
  if (!x || s.exile || heartsActBlock(s, act) !== '') return false;
  if (act === 'drop') { end(s, 'drop'); return true; }
  const k = s.countries[p], cost = heartsCost(s, act);
  if (act === 'push') { k.treasury -= cost; x.v += HEARTS_PUSH_GAIN; x.push = s.day + HEARTS_PUSH_REST; return true; }
  if (act === 'calm' || act === 'pay' || act === 'defy') {
    if (x.ask !== 'protest') return false;
    k.treasury -= cost;
    if (act === 'calm') { x.rest = s.day + HEARTS_CALM; addRelation(s, p, x.foe, HEARTS_CALM_REL); }
    else if (act === 'pay') s.countries[x.foe].treasury += cost;
    else addRelation(s, p, x.foe, HEARTS_DEFY_REL);
    x.act = act; delete x.ask; delete x.until;
    s.events.push({ type: 'hearts', how: act, foe: x.foe, city: x.city });
    return true;
  }
  if (x.ask !== 'vote') return false;
  if (act === 'waive') { addRelation(s, p, x.foe, HEARTS_WAIVE_REL); addStab(s, p, HEARTS_WAIVE_STAB); end(s, 'waive'); return true; }
  const land = heartsLand(s, x.foe, x.city);
  if (!land.length) return false;
  k.treasury -= cost;
  s.countries[x.foe].treasury += cost;
  cedeLand(s, p, land);
  if (act === 'buy') { addRelation(s, p, x.foe, HEARTS_BUY_REL); s.truces.push({ a: p, b: x.foe, until: s.day + HEARTS_TRUCE }); }
  else { addRelation(s, p, x.foe, HEARTS_JOIN_REL); addThreat(s, p, HEARTS_JOIN_THREAT); }
  bump(s, 'hearts');
  end(s, act);
  return true;
}
export function heartsStep(s: GameState): void {
  if (!s.cities) return;
  world(s);
  const x = s.hearts, p = s.player;
  if (!x) return;
  if (p < 0 || s.exile || !s.countries[p].alive || !s.countries[x.foe].alive || atWar(s, p, x.foe) || linked(s, p, x.foe) || !heartsLand(s, x.foe, x.city).length) { end(s, 'lost'); return; }
  if (x.ask) {
    if (s.day >= x.until!) { if (x.ask === 'vote') end(s, 'lost'); else doHearts(s, 'calm'); }
    return;
  }
  if ((x.rest ?? 0) > s.day) return;
  const ask = (what: 'protest' | 'vote', days: number) => { x.ask = what; x.until = s.day + days; s.events.push({ type: 'hearts', how: what, foe: x.foe, city: x.city }); };
  x.v = Math.min(100, x.v + heartsPace(s, x.foe, x.city));
  if (!quiet(s)) return;
  if (!x.act && x.v >= HEARTS_PROTEST) ask('protest', HEARTS_ASK);
  else if (x.v >= 100) ask('vote', HEARTS_VOTE);
}
/** Auch anderswo laufen Regionen über: aus einem zerrütteten Land zum ruhigen, reicheren Nachbarn. */
function world(s: GameState): void {
  if (s.day % WORLD_EVERY !== 35 || s.day < (s.heartsWorld ?? 400)) return;
  let best: { to: number; from: number; v: number } | undefined;
  for (const c of s.countries) {
    if (!c.alive || c.id === s.player || s.stats[c.id].cells < 3 * HEARTS_CELLS || stability(s, c.id) > WORLD_SAD) continue;
    for (const n of s.stats[c.id].neighbors) {
      if (n === s.player || !s.countries[n].alive || stability(s, n) < WORLD_CALM || linked(s, n, c.id) || atWar(s, n, c.id)) continue;
      const v = stability(s, n) - stability(s, c.id) + 20 * Math.log2(wealth(s, n) / wealth(s, c.id));
      if (v > (best?.v ?? 20)) best = { to: n, from: c.id, v };
    }
  }
  if (!best) return;
  const land = borderLand(s, best.to, best.from);
  if (!land.length) return;
  cedeLand(s, best.to, land);
  addRelation(s, best.to, best.from, HEARTS_JOIN_REL);
  s.heartsWorld = s.day + WORLD_REST;
  s.events.push({ type: 'hearts', how: 'world', foe: best.from, city: -1, by: best.to });
}
