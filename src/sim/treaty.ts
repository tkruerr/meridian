// Friedensvertrag nach Punkten: Kriegsbilanz und Kriegsmüdigkeit des Verlierers ergeben ein Guthaben,
// jede Forderung kostet Punkte, jedes Zugeständnis bringt welche. Geht die Rechnung auf, unterschreibt die KI.
// Dieselben Klauseln benutzt das Ultimatum (ultimatum.ts), nur ohne Krieg.

import { yokeHidden } from './yoke';
import { photoCall } from './photo';
import { mateHolds, MATE_LOSS } from './mate';
import { EAGER_PRICE, SURE_PRICE, stillConfident, stillEager, aiAcceptsPeace, makePeace, returnLand, vassalize, canVassalize, warScore } from './actions';
import { cityAt } from './cities';
import { bump } from './counters';
import { addRelation, addThreat, alliesOf, breakAlliance } from './diplomacy';
import { DIRS8, cellDistance, neighbor } from './grid';
import { addStab } from './realm';
import { restlessLands, restore } from './revolt';
import { heldCells, atWar, findWar, geographyParts, updateGeography, updateStats } from './state';
import { canResearch, grantTech } from './tech';
import { noteLand } from './aftermath';
import { aimCredit } from './waraim';
import type { GameState } from './types';

/** Klauseln: 'gold', 'repar', 'disarm', 'allies', 'tech', 'humble', 'back', 'vassal', 'border', 'city:<n>', 'free:<land>'; Zugeständnisse: 'pay', 'land'. */
export type Clause = string;
export const GIVES = ['pay', 'land'] as const;
export const TREATY_YEARS = 5;
export const REPAR_SHARE = 0.15;
export const DISARM_SHARE = 0.6;
export const CLAUSE_GOLD_DAYS = 120;
const CITY_CELLS = 40, CITY_CHOICES = 4, CITY_REACH = 6;

export const isGive = (c: Clause): boolean => c === 'pay' || c === 'land';
const arg = (c: Clause) => Number(c.split(':')[1]);
const kind = (c: Clause) => c.split(':')[0];

/** Kernland von `of` in der Hand von `holder`. */
const held = (s: GameState, holder: number, of: number): number => heldCells(s)[of * s.countries.length + holder];

/** Liegt im Umkreis von `r` Feldern (als Quadrat) Land von `who`? */
function closeTo(s: GameState, cell: number, who: number, r: number): boolean {
  const { W, H, owner } = s, y0 = (cell / W) | 0, x0 = cell - y0 * W;
  for (let y = Math.max(0, y0 - r); y <= Math.min(H - 1, y0 + r); y++) for (let dx = -r; dx <= r; dx++) if (owner[y * W + (x0 + dx + W) % W] === who) return true;
  return false;
}
/** Gebiet, das mit einer Stadt abgetreten würde: die Stadt und ihr Umland. Leer, wenn es nicht an `by` grenzt. */
export function cityLand(s: GameState, by: number, on: number, city: number): number[] {
  const x = s.cities?.[city];
  if (!x || s.owner[x.cell] !== on || s.countries[on].capital === x.cell) return [];
  if (!closeTo(s, x.cell, by, CITY_REACH + 1)) return []; // die meisten Städte liegen fern der Grenze
  const max = Math.max(4, Math.min(CITY_CELLS, Math.floor(s.stats[on].cells * 0.12)));
  // Breitensuche von der Stadt aus: Das Gebiet braucht einen kurzen Landweg zur Grenze (Korridor) und das nächste Umland
  const list = [x.cell], prev = new Map([[x.cell, -1]]), dist = new Map([[x.cell, 0]]);
  let gate = -1;
  for (let q = 0; q < list.length; q++) for (const [dx, dy] of DIRS8) {
    const d = dist.get(list[q])!, n = neighbor(list[q], dx, dy, s.W, s.H);
    if (n < 0 || prev.has(n) || s.terrain[n] === 0) continue;
    if (s.owner[n] === by && gate < 0) gate = list[q];
    if (d >= CITY_REACH || s.owner[n] !== on || n === s.countries[on].capital) continue;
    prev.set(n, list[q]);
    dist.set(n, d + 1);
    list.push(n);
  }
  if (gate < 0) return [];
  const out = new Set<number>();
  for (let i = gate; i >= 0; i = prev.get(i)!) out.add(i);
  if (out.size > max) return [];
  for (const i of list) { if (out.size >= max) break; out.add(i); }
  return [...out];
}

/** Grenzgebiet: ein zusammenhängendes Stück an der gemeinsamen Grenze, möglichst weit weg von der Hauptstadt. */
export function borderLand(s: GameState, by: number, on: number): number[] {
  let h = borderCache.get(s);
  if (!h || h.v !== s.ownerVersion || h.owner !== s.owner) borderCache.set(s, (h = { v: s.ownerVersion, owner: s.owner, m: new Map() }));
  const key = `${by}:${on}:${s.countries[on].capital}:${s.stats[on].cells}`;
  let land = h.m.get(key);
  if (!land) h.m.set(key, (land = findBorder(s, by, on)));
  return land;
}
const borderCache = new WeakMap<GameState, { v: number; owner: GameState['owner']; m: Map<string, number[]> }>();
function findBorder(s: GameState, by: number, on: number): number[] {
  const cap = s.countries[on].capital, max = Math.max(3, Math.min(CITY_CELLS, Math.floor(s.stats[on].cells * 0.1)));
  const mine = (i: number) => i >= 0 && s.owner[i] === on && i !== cap && s.terrain[i] === 1;
  let start = -1, far = -1;
  const { landCells, owner, terrain, W, H } = s;
  const near = (i: number): boolean => { for (const d of DIRS8) { const n = neighbor(i, d[0], d[1], W, H); if (n >= 0 && owner[n] === by && terrain[n] === 1) return true; } return false; };
  for (let k = 0; k < landCells.length; k++) {
    const i = landCells[k];
    if (owner[i] !== on || !mine(i) || !near(i)) continue;
    const d = cellDistance(i, cap, s.W);
    if (d > far) { far = d; start = i; }
  }
  if (start < 0) return [];
  const out = [start], seen = new Set(out);
  for (let q = 0; q < out.length && out.length < max; q++) for (const [dx, dy] of DIRS8) {
    const n = neighbor(out[q], dx, dy, s.W, s.H);
    if (out.length < max && !seen.has(n) && mine(n)) { seen.add(n); out.push(n); }
  }
  return out;
}

/** Gold einer einmaligen Zahlung. */
export function clauseGold(s: GameState, payer: number, scale: number): number {
  const k = s.countries[payer];
  return Math.max(0, Math.floor(Math.min(k.treasury * 0.6, Math.max(0.05, s.stats[scale].income) * CLAUSE_GOLD_DAYS)));
}

/** Technologie, die `by` von `on` übernehmen könnte. */
export function clauseTech(s: GameState, by: number, on: number): string {
  return (s.countries[on].techs ?? []).find((x) => canResearch(s, by, x)) ?? '';
}

/** Preis einer Klausel in Punkten (bei Zugeständnissen: ihr Wert); -1, wenn sie gerade nicht möglich ist. */
export function clauseCost(s: GameState, by: number, on: number, c: Clause): number {
  const cells = Math.max(20, s.stats[on].cells);
  switch (kind(c)) {
    case 'gold': return clauseGold(s, on, on) >= 1 ? 10 : -1;
    case 'repar': return (s.treaties ?? []).some((x) => x.kind === 'repar' && x.on === on) ? -1 : 20;
    case 'disarm': return s.stats[on].armyStrength < 1 || (s.treaties ?? []).some((x) => x.kind === 'disarm' && x.on === on) ? -1 : 25;
    case 'allies': return alliesOf(s, on).length ? 12 : -1;
    case 'tech': return clauseTech(s, by, on) ? 15 : -1;
    case 'humble': return 10;
    case 'back': { const n = held(s, on, by); return n ? Math.round(Math.min(50, 5 + (80 * n) / Math.max(20, s.stats[by].cells + n))) : -1; }
    case 'vassal': return canVassalize(s, by, on) ? 50 : -1;
    case 'free': { const x = arg(c); return restlessLands(s, on).includes(x) ? Math.round(15 + (60 * held(s, on, x)) / cells) : -1; }
    case 'city': { const n = cityLand(s, by, on, arg(c)).length; return n ? Math.round(12 + (120 * n) / cells) : -1; }
    case 'border': { const n = borderLand(s, by, on).length; return n ? Math.round(8 + (120 * n) / cells) : -1; }
    case 'pay': { const g = clauseGold(s, by, on); return g >= 1 ? Math.max(1, Math.round((15 * g) / (Math.max(0.05, s.stats[on].income) * CLAUSE_GOLD_DAYS))) : -1; }
    case 'land': { const n = held(s, by, on); return n ? Math.round(Math.min(40, 5 + (60 * n) / (cells + n))) : -1; }
  }
  return -1;
}

/** Halten beide etwa gleich viel Land des anderen, tauschen sie es zurück, statt dass jeder auf fremdem Boden sitzen bleibt. */
export const SWAP_MAX = 2, SWAP: readonly Clause[] = ['back', 'land'];
export const fairSwap = (s: GameState, by: number, on: number): boolean => { const a = held(s, on, by), b = held(s, by, on); return a > 0 && b > 0 && b <= a * SWAP_MAX; };

/** Alle gerade möglichen Klauseln von `by` gegen `on`. */
export function clauseOptions(s: GameState, by: number, on: number): Clause[] {
  const list: Clause[] = ['back', 'border', 'gold', 'repar', 'disarm', 'allies', 'tech', 'humble'];
  const mine = (s.cities ?? []).map((_, i) => i).filter((i) => s.owner[s.cities![i].cell] === on).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b);
  let n = 0;
  for (const i of mine) { if (n >= CITY_CHOICES) break; if (cityLand(s, by, on, i).length) { list.push('city:' + i); n++; } }
  for (const x of restlessLands(s, on)) list.push('free:' + x);
  list.push(...GIVES);
  return list.filter((c) => clauseCost(s, by, on, c) >= 0);
}

/** Wie viele Punkte gibt `on` in einem Friedensvertrag mit `by` her? Ab 0 nimmt es auch einen Frieden ohne Klauseln an. */
export function treatyBudget(s: GameState, by: number, on: number): number {
  const war = findWar(s, by, on);
  if (!war) return -100;
  const k = s.countries[on], days = s.day - war.start;
  const v = Math.round(-100 * warScore(s, war, on) + 5 + 25 * (k.weary ?? 0) + (days > 900 ? 10 : 0));
  return (aiAcceptsPeace(s, on, by) ? Math.max(0, v) : Math.min(stillEager(s, war, on) ? -EAGER_PRICE : stillConfident(s, war, on) ? -SURE_PRICE : -1, v)) + aimCredit(s, by, on);
}

/** Rest nach Abzug aller Klauseln: ab 0 unterschreibt die KI. */
export function treatyRest(s: GameState, by: number, on: number, list: Clause[]): number {
  let v = treatyBudget(s, by, on);
  for (const c of list) { const p = clauseCost(s, by, on, c); if (p >= 0) v += isGive(c) ? p : -p; }
  return v;
}

/** Friede und Unterwerfung in einem gibt es nur über „Unterwerfung fordern“; Wiederholungen und Unbekanntes fallen heraus. */
export function validTreaty(s: GameState, by: number, on: number, list: Clause[]): boolean {
  return Array.isArray(list) && new Set(list).size === list.length && list.every((c) => typeof c === 'string' && c !== 'vassal' && clauseCost(s, by, on, c) >= 0);
}

/** Setzt eine Klausel durch. Land wechselt sofort den Besitzer; ohne `count` zählt der Aufrufer neu. */
export function applyClause(s: GameState, by: number, on: number, c: Clause, count = true): void {
  if (clauseCost(s, by, on, c) < 0) return; // eine frühere Klausel kann diese überholt haben
  const a = s.countries[by], b = s.countries[on], until = s.day + 365 * TREATY_YEARS;
  switch (kind(c)) {
    case 'gold': { const g = clauseGold(s, on, on); b.treasury -= g; a.treasury += g; break; }
    case 'pay': { const g = clauseGold(s, by, on); a.treasury -= g; b.treasury += g; break; }
    case 'repar': (s.treaties ??= []).push({ kind: 'repar', by, on, until }); break;
    case 'disarm':
      for (const x of s.armies) if (x.owner === on && x.kind !== 'fleet') x.strength *= DISARM_SHARE;
      (s.treaties ??= []).push({ kind: 'disarm', by, on, until, cap: Math.round(s.stats[on].armyStrength * DISARM_SHARE) });
      break;
    case 'allies': for (const x of alliesOf(s, on)) breakAlliance(s, on, x, by, 0); break;
    case 'tech': grantTech(s, by, clauseTech(s, by, on)); break;
    case 'humble': addStab(s, on, -12); addStab(s, by, 6); addThreat(s, by, -8); break;
    case 'land': returnLand(s, on, by); break;
    case 'back': returnLand(s, by, on); break;
    case 'vassal': vassalize(s, on, by); break;
    case 'city':
    case 'border': {
      const land = kind(c) === 'border' ? borderLand(s, by, on) : cityLand(s, by, on, arg(c));
      for (const i of land) {
        s.owner[i] = by;
        const x = cityAt(s, i);
        if (x >= 0) delete s.cities![x].job;
      }
      noteLand(s, by, on, land.length);
      s.ownerVersion++;
      break;
    }
    case 'free': {
      const x = arg(c);
      restore(s, x, on);
      addRelation(s, by, x, 70);
      s.truces.push({ a: x, b: on, until });
      s.events.push({ type: 'freed', country: x, by, from: on });
      break;
    }
  }
  if (count) updateStats(s);
}

/** Vertrag schließen: erst die Klauseln, dann der Friede (Armeen auf fremdem Boden kehren so gleich heim). */
export function signTreaty(s: GameState, by: number, on: number, list: Clause[]): void {
  for (const _ of signParts(s, by, on, list)) { /* ohne Pause weiter */ }
}
/** Dasselbe in Stücken: Nach jeder Klausel wird die Welt neu gezählt, dazwischen darf die Oberfläche zeichnen. */
function* signParts(s: GameState, by: number, on: number, list: Clause[]): Generator<void, void> {
  const done = list.filter((c) => clauseCost(s, by, on, c) >= 0);
  for (const [i, c] of done.entries()) { applyClause(s, by, on, c, i < done.length - 1); yield; } // nach der letzten zählt erst der Friede neu
  makePeace(s, by, on);
  // Wer etwas bekommt und nichts hergibt, hat auch ohne Landgewinn gewonnen
  const gains = by === s.player ? done.some((c) => !isGive(c)) && !done.some(isGive) : on === s.player && done.some(isGive) && !done.some((c) => !isGive(c));
  if (gains && s.aftermath?.day === s.day && s.aftermath.foe === (by === s.player ? on : by)) s.aftermath.deal = true;
  photoCall(s, by, on);
  if (!done.length) return;
  updateStats(s); yield;
  yield* geographyParts(s);
  if (by === s.player && done.some((c) => !isGive(c))) bump(s, 'treaties');
  s.events.push({ type: 'treaty', by, on, list: done });
}

/** Der Spieler legt der KI einen Vertrag vor. */
export function proposeTreaty(s: GameState, by: number, on: number, list: Clause[]): boolean {
  if (!s.cities || !findWar(s, by, on) || !validTreaty(s, by, on, list) || on === s.player) return false;
  if (treatyRest(s, by, on, list) < 0) { s.events.push({ type: 'peaceRejected', from: by, to: on }); return false; }
  signTreaty(s, by, on, list);
  return true;
}

/** Forderungen, die in das Guthaben passen, in der Reihenfolge, die zum Charakter des Landes passt. */
export function pickClauses(s: GameState, by: number, on: number, budget: number): Clause[] {
  const opt = clauseOptions(s, by, on).filter((c) => !isGive(c));
  const war = s.countries[by].aggression >= 0.6;
  const rank = (c: Clause) => ['back', ...(war ? ['city', 'border', 'disarm', 'repar'] : ['repar', 'tech', 'gold', 'free']), 'gold', 'tech', 'humble', 'allies', 'free', 'border'].indexOf(kind(c));
  const land = (c: Clause) => kind(c) === 'city' || kind(c) === 'border'; // höchstens ein Stück Land
  const out: Clause[] = [];
  for (const c of opt.filter((x) => rank(x) >= 0).sort((a, b) => rank(a) - rank(b))) {
    const p = clauseCost(s, by, on, c);
    if (p > budget || out.length >= 3 || (land(c) && out.some(land))) continue;
    budget -= p;
    out.push(c);
  }
  return out;
}

/**
 * Die KI `id` will Frieden mit `e`: Als Sieger fordert sie, was die Lage hergibt, als Verlierer bietet sie etwas an.
 * An den Spieler geht der Vertrag als Angebot, sonst entscheidet die Gegenseite sofort.
 */
export function aiTreaty(s: GameState, id: number, e: number): boolean {
  const it = aiTreatyParts(s, id, e);
  for (;;) { const r = it.next(); if (r.done) return r.value; }
}
export function* aiTreatyParts(s: GameState, id: number, e: number): Generator<void, boolean> {
  const war = findWar(s, id, e);
  if (!war) return false;
  // Ein Mitstreiter des Spielers lässt sich nicht herauskaufen, solange die Abmachung gilt
  if (mateHolds(s, e, id) && warScore(s, war, e) > MATE_LOSS) { s.events.push({ type: 'peaceRejected', from: id, to: e }); return false; }
  const v = warScore(s, war, id);
  const by = v >= 0 ? id : e, on = v >= 0 ? e : id;
  // Will der Verlierer noch nicht, lohnt sich das Aufstellen der Forderungen nicht
  if (by === id && e !== s.player && treatyBudget(s, id, e) < 0) { s.events.push({ type: 'peaceRejected', from: id, to: e }); return false; }
  const list = v > 0.1 ? pickClauses(s, by, on, treatyBudget(s, by, on) * 0.8) : v < -0.1 ? pickClauses(s, by, on, treatyBudget(s, by, on) * 0.5) : s.cities && fairSwap(s, by, on) && fairSwap(s, on, by) ? [...SWAP] : [];
  if (e === s.player) {
    war.lastOffer = s.day;
    war.deal = { from: id, by, list };
    s.events.push({ type: 'peaceOffer', from: id, to: e });
    return true;
  }
  // Der Verlierer lockt mit Zugeständnissen: Sie zählen für den Sieger wie eigene Punkte
  const worth = v < -0.1 ? list.reduce((n, c) => n + clauseCost(s, by, on, c), 0) : 0; // ein Tausch nützt beiden gleich
  if (treatyBudget(s, id, e) + (by === e ? worth : 0) < 0) { s.events.push({ type: 'peaceRejected', from: id, to: e }); return false; }
  yield;
  yield* signParts(s, by, on, list);
  return true;
}

/** Das Angebot, das `from` dem Spieler gerade macht. */
export function offeredDeal(s: GameState, from: number): { by: number; on: number; list: Clause[] } {
  const d = findWar(s, s.player, from)?.deal;
  if (!d || d.from !== from) return { by: s.player, on: from, list: [] };
  const on = d.by === from ? s.player : from;
  return { by: d.by, on, list: d.list.filter((c) => clauseCost(s, d.by, on, c) >= 0) };
}

export const RUMP_SHARE = 1 / 3;
/**
 * Harter Friede: Land, das der Sieger zurückgibt, damit dem Verlierer ein Drittel seines Landes bleibt. Es sind
 * die besetzten Kerngebiete, die seiner Hauptstadt am nächsten liegen.
 */
export function rumpLand(s: GameState, from: number): number[] {
  const p = s.player, w = findWar(s, p, from);
  if (!w?.deal?.rump || w.deal.from !== from) return [];
  const need = Math.ceil((w.a === p ? w.cellsA0 : w.cellsB0) * RUMP_SHARE) - s.stats[p].cells;
  if (need <= 0) return [];
  const cap = s.countries[p].capital;
  return [...s.landCells].filter((i) => s.owner[i] === from && s.core[i] === p)
    .map((i) => [cellDistance(i, cap, s.W), i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, need).map((x) => x[1]);
}

export function acceptDeal(s: GameState, from: number): void {
  const d = offeredDeal(s, from), back = rumpLand(s, from);
  if (back.length) {
    for (const i of back) s.owner[i] = s.player;
    noteLand(s, s.player, from, back.length);
    s.ownerVersion++;
    updateStats(s);
    updateGeography(s);
  }
  signTreaty(s, d.by, d.on, d.list);
}

/** Gilt für das Land eine Obergrenze durch einen Abrüstungsvertrag, und ist sie erreicht? */
export function disarmed(s: GameState, c: number): boolean {
  const x = s.treaties?.find((y) => y.kind === 'disarm' && y.on === c);
  // Notwehr: Wer angegriffen wird, darf aufrüsten. Heimlich geht es auch, solange niemand etwas merkt
  if (x && ((s.cities && s.wars.some((w) => w.b === c)) || yokeHidden(s, c))) return false;
  return !!x && s.stats[c].armyStrength >= (x.cap ?? 0);
}

/** Täglich: Reparationen zahlen, abgelaufene und gebrochene Verträge streichen. */
export function treatyStep(s: GameState): void {
  if (!s.treaties?.length) return;
  s.treaties = s.treaties.filter((x) => {
    if (!s.countries[x.by].alive || !s.countries[x.on].alive || atWar(s, x.by, x.on)) return false;
    if (x.until <= s.day) { s.events.push({ type: 'treatyEnd', kind: x.kind, by: x.by, on: x.on }); return false; }
    return true;
  });
  for (const x of s.treaties) {
    if (x.kind !== 'repar') continue;
    const g = Math.max(0, s.stats[x.on].income) * REPAR_SHARE;
    if (s.countries[x.on].treasury < g) continue; // wer pleite ist, bleibt schuldig
    s.countries[x.on].treasury -= g;
    s.countries[x.by].treasury += g;
  }
}
