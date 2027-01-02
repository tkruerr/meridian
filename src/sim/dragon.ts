// Ein eigener Drache (nur Spieler, einmal je Partie): Ein Schäfer findet ein warmes Ei. Wer es ausbrütet, füttert den Kleinen fünfmal. Das Futter bestimmt, was aus ihm
// wird (Feuer, Wasser oder Stein), und wer ihm gibt, worauf er gerade Appetit hat, gewinnt sein Herz. Ausgewachsen fliegt er Aufträge: Feinde erschrecken, die
// Heimat bewachen oder das Volk begeistern. Einsätze kosten Zuneigung, Leckerbissen bringen sie zurück. Ohne Zufallsstrom.

import { cellDistance } from './grid';
import type { Fx } from './mods';
import { debut, asking, grim, quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { Army, DragonAct, DragonJob, DragonKind, GameState } from './types';

export const DGN_FIRST = 110, DGN_SPREAD = 170, DGN_PATIENCE = 60, DGN_OPEN = 25, DGN_HATCH = 24, DGN_GAP = 26, DGN_MEALS = 5, DGN_LOVE = 10, DGN_START = 3;
export const DGN_KINDS: readonly DragonKind[] = ['fire', 'water', 'stone'];
export const DGN_REST = 75, DGN_REST_LOVE = 4, DGN_FLY = 5, DGN_GUARD = 45, DGN_SNACK_GAP = 12, DGN_SNACK = 2, DGN_BOOST = 1.6, DGN_RANGE = 30;
/** Zuneigung, die ein Auftrag kostet; darunter fliegt er nicht los */
export const DGN_COST: Record<DragonJob, number> = { raid: 4, guard: 2, show: 2 };
/** Welcher Auftrag liegt wem: Feuer greift an, Stein bewacht, Wasser begeistert */
const BEST: Record<DragonKind, DragonJob> = { fire: 'raid', stone: 'guard', water: 'show' };
const PASSIVE: Record<DragonKind, Fx> = { fire: { dmg: 0.012 }, water: { income: 0.008, food: 0.02 }, stone: { def: 0.016 } };

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 233 + 91, 0x9e3779b1) ^ Math.imul(s.player * 41 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const income = (s: GameState): number => Math.max(0.1, s.stats[s.player].income);
const near = (v: number): number => Math.round(v * 10) / 10;
export const dragonEggGold = (s: GameState): number => near(Math.max(3, income(s) * 8));
export const dragonMuseumGold = (s: GameState): number => near(Math.max(6, income(s) * 20));
export const dragonSnackGold = (s: GameState): number => near(Math.max(1.5, income(s) * 4));
export const dragonOpen = (s: GameState): boolean => !!s.dragon?.card && here(s);
/** Auf der Karte zu sehen: vom Schlüpfen an */
export const dragonHere = (s: GameState): boolean => !!s.dragon && s.dragon.n !== undefined && !s.dragon.sold && here(s);
export const dragonGrown = (s: GameState): boolean => dragonHere(s) && !!s.dragon!.kind;
export const dragonBest = (kind: DragonKind): DragonJob => BEST[kind];
/** Welche Art er gerade wird; bei Gleichstand zählt die letzte Mahlzeit */
export function dragonLean(food: readonly number[], last = 0): DragonKind {
  const top = Math.max(...food); return DGN_KINDS[food[last] === top ? last : food.indexOf(top)];
}
/** Stärke 2 bis 5: je einseitiger das Futter, desto mächtiger */
export const dragonFx = (s: GameState): Fx | null => {
  const d = s.dragon; if (!d?.kind || d.sold) return null;
  const out: Fx = Object.fromEntries(Object.entries(PASSIVE[d.kind]).map(([k, v]) => [k, Math.round(v! * d.pow! * 1000) / 1000]));
  if (d.job?.act === 'guard') out.def = (out.def ?? 0) + dragonGuard(s);
  return out;
};
const skill = (s: GameState, act: DragonJob): number => (BEST[s.dragon!.kind!] === act ? DGN_BOOST : 1) * (0.6 + 0.1 * s.dragon!.pow!);
export const dragonHurt = (s: GameState): { men: number; morale: number } => ({ men: Math.round(100 * 0.12 * skill(s, 'raid')) / 100, morale: Math.round(100 * 0.3 * skill(s, 'raid')) / 100 });
export const dragonGuard = (s: GameState): number => Math.round(100 * 0.12 * skill(s, 'guard')) / 100;
export const dragonShow = (s: GameState): { stab: number; gold: number } => ({ stab: Math.round(4 * skill(s, 'show')), gold: near(Math.max(3, income(s) * 10 * skill(s, 'show'))) });
export const dragonRest = (s: GameState): number => DGN_REST - DGN_REST_LOVE * s.dragon!.love!;
/** Bots überlegen es sich zweimal: Wer einen Drachen hat, wirkt stärker */
export const dragonAwe = (s: GameState, c: number): number => (c === s.player && s.dragon?.kind && !s.dragon.sold ? 1 + 0.03 * s.dragon.pow! + 0.03 * Math.min(4, s.dragon.wins ?? 0) : 1);

/** Ziel eines Angriffs: das stärkste feindliche Heer in Reichweite des eigenen Landes */
export function dragonPrey(s: GameState): Army | null {
  const p = s.player, foes = enemiesOf(s, p); if (!foes.length) return null;
  const cap = s.countries[p].capital, own = s.armies.filter((a) => a.owner === p && a.kind !== 'fleet').map((a) => a.cell); let best: Army | null = null;
  for (const a of s.armies) {
    if (!foes.includes(a.owner) || a.kind === 'fleet' || (best && a.strength <= best.strength)) continue;
    if (s.owner[a.cell] === p || cellDistance(a.cell, cap, s.W) <= DGN_RANGE || own.some((c) => cellDistance(c, a.cell, s.W) <= 6)) best = a;
  }
  return best;
}
export type DragonBlock = 'busy' | 'rest' | 'love' | 'calm';
export function dragonBlock(s: GameState, act: DragonJob): DragonBlock | null {
  const d = s.dragon!;
  if (d.job || d.joust) return 'busy';
  if ((d.rest ?? 0) > s.day) return 'rest';
  if (d.love! < DGN_COST[act]) return 'love';
  return act === 'raid' && !dragonPrey(s) ? 'calm' : null;
}
/** Bereit für einen Auftrag, der sich gerade lohnt */
export const dragonReady = (s: GameState): boolean => dragonGrown(s) && !dragonBlock(s, enemiesOf(s, s.player).length ? 'raid' : 'show');
export const dragonHungry = (s: GameState): boolean => dragonGrown(s) && s.dragon!.love! < DGN_LOVE && (s.dragon!.snack ?? 0) <= s.day;

const say = (s: GameState, how: 'egg' | 'hatch' | 'grown' | 'sold' | 'go' | 'hit' | 'miss' | 'show' | 'guard', x: { c?: number; n?: number; act?: DragonJob } = {}): void => {
  s.events.push({ type: 'dragon', how, c: x.c ?? s.player, ...(x.n === undefined ? {} : { n: x.n }), ...(x.act ? { act: x.act } : {}) });
};
export function meetDragon(s: GameState, act: DragonAct): boolean {
  if (!here(s) || !s.dragon) return false;
  const d = s.dragon, k = s.countries[s.player];
  if (d.card === 'egg') {
    if (act === 'museum') { k.treasury += dragonMuseumGold(s); addStab(s, s.player, 2); d.sold = true; delete d.card; say(s, 'sold'); return true; }
    if (act !== 'hatch' || k.treasury < dragonEggGold(s)) return false;
    k.treasury -= dragonEggGold(s); delete d.card; d.egg = true; d.next = s.day + DGN_HATCH; return true;
  }
  if (d.card === 'feed') {
    const i = DGN_KINDS.indexOf(act as DragonKind); if (i < 0) return false;
    d.liked = i === d.want; d.food![i]++; d.last = i; d.love = Math.min(DGN_LOVE, d.love! + (d.liked ? 2 : 0)); d.n!++; delete d.card; d.next = s.day + DGN_GAP; return true;
  }
  if (d.card === 'grown') { if (act !== 'ok') return false; delete d.card; return true; }
  if (!dragonGrown(s)) return false;
  if (act === 'snack') {
    const g = dragonSnackGold(s); if (!dragonHungry(s) || k.treasury < g) return false;
    k.treasury -= g; d.love = Math.min(DGN_LOVE, d.love! + DGN_SNACK); d.snack = s.day + DGN_SNACK_GAP; return true;
  }
  if ((act !== 'raid' && act !== 'guard' && act !== 'show') || dragonBlock(s, act)) return false;
  d.love! -= DGN_COST[act]; const cap = k.capital;
  if (act === 'raid') { const a = dragonPrey(s)!; d.job = { act, from: s.day, until: s.day + DGN_FLY, cell: a.cell, army: a.id, foe: a.owner }; }
  else d.job = { act, from: s.day, until: s.day + (act === 'guard' ? DGN_GUARD : DGN_FLY), cell: cap };
  d.jobs = (d.jobs ?? 0) + 1; say(s, 'go', { act }); return true;
}
/** Rat für den Minister: füttern, worauf er Appetit hat, solange das die Art nicht verwässert */
export function dragonAdvice(s: GameState): DragonAct {
  const d = s.dragon!;
  if (d.card === 'egg') return s.countries[s.player].treasury >= dragonEggGold(s) ? 'hatch' : 'museum';
  if (d.card !== 'feed') return 'ok';
  const top = Math.max(...d.food!); return top > 0 && d.food![d.want!] < top - 1 ? dragonLean(d.food!, d.last) : DGN_KINDS[d.want!];
}
function land(s: GameState): void { // Auftrag erledigt
  const d = s.dragon!, j = d.job!, p = s.player; delete d.job; d.rest = s.day + dragonRest(s);
  if (j.act === 'raid') {
    const h = dragonHurt(s), a = s.armies.find((x) => x.id === j.army && atWar(s, x.owner, p)); if (!a) { say(s, 'miss'); return; }
    let men = 0; for (const x of s.armies) if (x.kind !== 'fleet' && atWar(s, x.owner, p) && cellDistance(x.cell, a.cell, s.W) <= 1.5) { men += x.strength * h.men; x.strength *= 1 - h.men; x.morale = Math.max(0.05, x.morale - h.morale); }
    d.hits = (d.hits ?? 0) + Math.round(men); say(s, 'hit', { c: a.owner, n: Math.round(men) });
  } else if (j.act === 'show') { const g = dragonShow(s); addStab(s, p, g.stab); s.countries[p].treasury += g.gold; say(s, 'show', { n: g.stab }); }
  else say(s, 'guard');
}
export function dragonStep(s: GameState): void {
  if (!here(s)) { if (s.dragon?.card) delete s.dragon.card; return; }
  if (!s.dragon) { if (s.day < 5) return; s.dragon = { next: debut(s, 'dragon', Math.max(s.day + 30, DGN_FIRST + Math.floor(odd(s, 1) * DGN_SPREAD))) }; }
  const d = s.dragon;
  if (d.sold) return;
  if (d.card) { if (s.day >= d.until!) { if (d.card === 'egg') { delete d.card; d.next = s.day + 150; } else meetDragon(s, dragonAdvice(s)); } return; }
  if (d.job && s.day >= d.job.until) { land(s); return; }
  if (d.kind || s.day < d.next) return;
  if (!d.egg) {
    if (enemiesOf(s, s.player).length || grim(s) || (s.day < d.next + DGN_PATIENCE && !quiet(s))) return;
    d.card = 'egg'; d.until = s.day + DGN_OPEN; asking(s); say(s, 'egg'); return;
  }
  if (d.n === undefined) { d.n = 0; d.food = [0, 0, 0]; d.love = DGN_START; say(s, 'hatch'); }
  if (d.n >= DGN_MEALS) { d.kind = dragonLean(d.food!, d.last); d.pow = d.food![DGN_KINDS.indexOf(d.kind)]; d.card = 'grown'; d.until = s.day + DGN_OPEN; say(s, 'grown'); return; }
  let w = Math.floor(odd(s, 40 + d.n) * 3); if (d.n && w === d.want && odd(s, 60 + d.n) < 0.7) w = (w + 1) % 3; // selten zweimal dasselbe
  d.want = w; d.card = 'feed'; d.until = s.day + DGN_OPEN;
}
