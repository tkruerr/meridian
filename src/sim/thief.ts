// Jagd auf Mimi Mitternacht (nur Spieler, im Frieden): Die Meisterdiebin stiehlt in jeder Stadt etwas Albernes und lässt eine Spur zurück.
// Kommissar Waldi, ein Dackel, folgt ihr. Vier Städte kommen in Frage, die Hinweise stimmen immer: Richtung, Nachbarland, Klima, Küste.
// Zeugen befragen kostet Vorsprung, eine falsche Stadt kostet mehr. Wer sie viermal findet, fängt sie. Ohne Zufallsstrom.

import { harborCell } from './cities';
import { addRelation } from './diplomacy';
import type { Fx } from './mods';
import { quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState, ThiefAct, ThiefClue } from './types';

export const TH_FIRST = 420, TH_EVERY = 1100, TH_PATIENCE = 60, TH_OPEN = 25, TH_LEAD = 32, TH_GO = 4, TH_MISS = 6, TH_ASK = 2, TH_HOPS = 4, TH_PICKS = 4;
export const TH_COST = 5, TH_STAB = 5, TH_REL = 12, TH_PAY = 30, TH_SPARE = 2, TH_HIRE = 730, TH_CONSOLE = 1, TH_LOOT = 8;
export const TH_FX: Fx = { spy: 0.15, spyDef: 0.2 };
const POPS = [10, 20, 50, 100, 200];

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function odd(s: GameState, key: number): number {
  const v = s.thief;
  let h = Math.imul((s.relSeed ?? 0) + key * 163 + 11, 0x9e3779b1) ^ Math.imul((v?.n ?? 0) * 97 + (v?.path?.length ?? 0) * 23 + s.player * 7 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const homeCity = (s: GameState): number => s.cities!.findIndex((c) => c.cell === s.countries[s.player].capital);
const lord = (s: GameState, city: number): number => s.owner[s.cities![city].cell];
/** Breite (Nord positiv) und Länge in Grad */
const spot = (s: GameState, city: number): [number, number] => { const c = s.cities![city].cell; return [90 - (((c / s.W | 0) + 0.5) / s.H) * 180, ((c % s.W) / s.W) * 360]; };
export const thiefOpen = (s: GameState): boolean => !!s.thief?.card && here(s);
export const thiefHired = (s: GameState): boolean => (s.thief?.hired ?? 0) > s.day;
/** Trifft der Hinweis auf diese Stadt zu? null: zu knapp, um ehrlich zu sein. */
export function clueFits(s: GameState, x: ThiefClue, city: number): boolean | null {
  const [lat, lon] = spot(s, city), o = lord(s, city), at = spot(s, s.thief!.at!);
  if (x.k === 'north' || x.k === 'south') { const d = (lat - at[0]) * (x.k === 'north' ? 1 : -1); return Math.abs(d) < 3 ? null : d > 0; }
  if (x.k === 'east' || x.k === 'west') { const d = ((((lon - at[1]) % 360) + 540) % 360 - 180) * (x.k === 'east' ? 1 : -1); return Math.abs(d) < 5 || Math.abs(d) > 150 ? null : d > 0; }
  if (x.k === 'warm') return Math.abs(lat) < 24 ? true : Math.abs(lat) > 34 ? false : null;
  if (x.k === 'cold') return Math.abs(lat) > 50 ? true : Math.abs(lat) < 42 ? false : null;
  if (x.k === 'sea') return harborCell(s, city) >= 0;
  if (x.k === 'near') return o === x.v ? null : s.stats[o].neighbors.includes(x.v!);
  if (x.k === 'land') return s.countries[o].continent === s.countries[x.v!].continent;
  if (x.k === 'many' || x.k === 'few') { const p = s.stats[o].pop / (x.v! * 1e6); return p > 0.85 && p < 1.15 ? null : (p > 1) === (x.k === 'many'); }
  return city === x.v; // letter: Anfangsbuchstabe, bei allen vieren verschieden
}
export const thiefView = (s: GameState, city: number) => cityView(s, city, s.thief!.at!);
/** Was eine Postkarte aus dieser Stadt zeigt: Klima, Küste und die Richtung von from aus (Osten 0, Norden π/2) */
export function cityView(s: GameState, city: number, from: number): { climate: 'warm' | 'mild' | 'cold'; sea: boolean; dir: number } {
  const [lat, lon] = spot(s, city), at = spot(s, from), v = Math.abs(lat);
  return { climate: v < 24 ? 'warm' : v > 50 ? 'cold' : 'mild', sea: harborCell(s, city) >= 0, dir: Math.atan2(lat - at[0], (((lon - at[1]) % 360) + 540) % 360 - 180) };
}
/** Welche Städte nach allen Hinweisen noch übrig sind */
export const thiefFits = (s: GameState): number[] => s.thief!.opts!.filter((c) => s.thief!.clues!.every((x) => clueFits(s, x, c)));
function newClue(s: GameState): ThiefClue | null {
  const v = s.thief!, aim = v.aim!, o = lord(s, aim), left = thiefFits(s);
  if (left.length < 2) return null;
  const all: ThiefClue[] = [...(['north', 'south', 'east', 'west', 'warm', 'cold', 'sea'] as const).map((k): ThiefClue => ({ k })), { k: 'land', v: o }, ...POPS.flatMap((n): ThiefClue[] => [{ k: 'many', v: n }, { k: 'few', v: n }]), ...s.stats[o].neighbors.filter((n) => s.countries[n].alive).map((n): ThiefClue => ({ k: 'near', v: n }))];
  const fair = all.filter((x) => { if (v.clues!.some((y) => y.k === x.k)) return false; const f = left.map((c) => clueFits(s, x, c)); return clueFits(s, x, aim) === true && !f.includes(null) && f.includes(false); });
  const open = v.clues!.length ? [] : fair.filter((x) => left.filter((c) => clueFits(s, x, c)).length > 1), good = open.length ? open : fair; // der erste Hinweis verrät nicht gleich alles
  const kinds = [...new Set(good.map((x) => x.k))];
  if (!kinds.length) return { k: 'letter', v: aim };
  const key = 50 + v.clues!.length * 5, k = kinds[Math.floor(odd(s, key) * kinds.length)], same = good.filter((x) => x.k === k);
  return same[Math.floor(odd(s, key + 1) * same.length)];
}
/** Neue Spur: das Versteck und drei falsche Fährten, zwei davon vom selben Kontinent. */
function scent(s: GameState): void {
  const v = s.thief!, been = new Set(v.path!.map((c) => lord(s, c)));
  const pool = s.countries.flatMap((k, o) => { const city = k.alive && o !== s.player && !been.has(o) && !atWar(s, s.player, o) ? s.cities!.findIndex((c) => c.cell === k.capital) : -1; return city < 0 ? [] : [{ city, o, pop: s.stats[o].pop }]; }).sort((a, b) => b.pop - a.pop || a.o - b.o).slice(0, 80);
  const out: number[] = [], take = (l: typeof pool, key: number): boolean => {
    const m = l.filter((x) => !out.includes(x.city) && !out.some((q) => { const a = s.cities![q], b = s.cities![x.city]; return a.de[0] === b.de[0] || a.en[0] === b.en[0]; }));
    if (m.length) out.push(m[Math.floor(odd(s, key) * m.length)].city);
    return m.length > 0;
  };
  take(pool, 1);
  if (!out.length) { v.opts = []; v.clues = []; return; }
  const aim = out[0], land = s.countries[lord(s, aim)].continent, close = pool.filter((x) => s.countries[x.o].continent === land);
  take(close, 2); take(close, 3);
  for (let i = 4; i < 9 && out.length < TH_PICKS; i++) take(pool, i);
  v.aim = aim; v.opts = out.map((c, i) => [odd(s, 20 + i), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); v.clues = []; delete v.miss;
  const c = newClue(s);
  if (c) v.clues.push(c);
}
export const thiefActs = (s: GameState): readonly ThiefAct[] => (s.thief?.card === 'offer' ? ['hunt', 'no'] : s.thief?.card === 'trail' ? ['ask', 'go'] : s.thief?.gone ? ['bye'] : ['jail', 'hire', 'pay']);
export const thiefCost = (s: GameState): number => income(s) * TH_COST;
export const thiefPay = (s: GameState): number => income(s) * (TH_PAY + TH_SPARE * Math.max(0, s.thief?.left ?? 0));
export function thiefBlock(s: GameState, act: ThiefAct, at = 0): '' | 'gold' | 'no' {
  const v = s.thief;
  if (!v?.card || !thiefActs(s).includes(act) || (act === 'go' && v.opts![at] === undefined) || (act === 'ask' && (v.left! < TH_ASK || thiefFits(s).length < 2))) return 'no';
  return act === 'hunt' && thiefCost(s) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '';
}
/** Rat für Minister: fragen, solange der Vorsprung für die übrigen Städte reicht, sonst raten. */
export function thiefAdvice(s: GameState): [ThiefAct, number] {
  const v = s.thief!;
  if (v.card === 'offer') return [thiefBlock(s, 'hunt') ? 'no' : 'hunt', 0];
  if (v.card === 'end') return [v.gone ? 'bye' : 'jail', 0];
  const fits = thiefFits(s);
  if (fits.length > 1 && !thiefBlock(s, 'ask') && v.left! - TH_ASK >= (TH_HOPS - v.hop!) * TH_GO) return ['ask', 0];
  return ['go', Math.max(0, v.opts!.indexOf(fits[0]))];
}
export function meetThief(s: GameState, act: ThiefAct, at = 0): boolean {
  if (!thiefOpen(s) || thiefBlock(s, act, at)) return false;
  const v = s.thief!, p = s.player, k = s.countries[p], over = (next: number) => { s.thief = { n: v.n + 1, next: s.day + next, ...(v.hired ? { hired: v.hired } : {}) }; };
  if (act === 'no') { over(TH_EVERY / 2); return true; }
  if (act === 'hunt') {
    const home = homeCity(s);
    k.treasury -= thiefCost(s);
    s.thief = { n: v.n, next: 0, card: 'trail', until: s.day + TH_OPEN, home, at: home, path: [home], hop: 0, left: TH_LEAD, ...(v.hired ? { hired: v.hired } : {}) };
    scent(s);
    if (s.thief.opts!.length < 2) { s.thief = { n: v.n + 1, next: s.day + TH_EVERY }; k.treasury += thiefCost(s); } // kaum noch Länder übrig
  } else if (act === 'ask') { v.left! -= TH_ASK; const c = newClue(s); if (c) v.clues!.push(c); }
  else if (act === 'go') { v.to = v.opts![at]; v.from = s.day; v.next = s.day + TH_GO; v.left! -= v.to === v.aim ? TH_GO : TH_MISS; delete v.card; delete v.until; }
  else {
    const gold = act === 'pay' ? thiefPay(s) : 0, seen = new Set(v.path!.map((c) => lord(s, c)));
    k.treasury += gold;
    if (act === 'jail') { addStab(s, p, TH_STAB); for (const o of seen) if (o !== p && s.countries[o]?.alive && !atWar(s, p, o)) addRelation(s, p, o, TH_REL); }
    if (act === 'bye') addStab(s, p, TH_CONSOLE);
    if (act === 'hire') v.hired = s.day + TH_HIRE;
    if (act !== 'bye') s.events.push({ type: 'thief', how: act, gold });
    over(TH_EVERY);
  }
  return true;
}
function finish(s: GameState, gone: boolean): void {
  const v = s.thief!;
  if (gone) v.gone = true;
  v.card = 'end'; v.until = s.day + TH_OPEN;
  s.events.push({ type: 'thief', how: gone ? 'gone' : 'caught', city: v.at });
}
export function thiefStep(s: GameState): void {
  if (!here(s)) { delete s.thief; return; }
  if (!s.thief) { if (s.day < 5) return; s.thief = { n: 0, next: Math.max(s.day + 20, TH_FIRST) }; }
  const v = s.thief;
  if (v.card) { // Keine Antwort: Das Angebot verfällt, die Spur wird kalt
    if (s.day < v.until!) return;
    if (v.card === 'trail') finish(s, true); else meetThief(s, v.card === 'offer' ? 'no' : v.gone ? 'bye' : 'jail');
    return;
  }
  if (s.day < v.next) return;
  if (v.to === undefined) {
    if (enemiesOf(s, s.player).length || (s.day < v.next + TH_PATIENCE && !quiet(s)) || homeCity(s) < 0) return;
    v.card = 'offer'; v.until = s.day + TH_OPEN;
    s.events.push({ type: 'thief', how: 'offer' });
    return;
  }
  const hit = v.to === v.aim;
  v.at = v.to; delete v.to; v.path!.push(v.at);
  if (hit) v.hop!++;
  if (v.left! < 0) { finish(s, true); return; }
  if (v.hop! >= TH_HOPS) { finish(s, false); return; }
  if (hit) scent(s);
  else { // Die Hinweise zählten vom letzten Ort aus: Richtungen gelten von hier nicht mehr
    v.miss = v.at; v.opts = v.opts!.filter((c) => c !== v.at);
    v.clues = v.clues!.filter((x) => clueFits(s, x, v.aim!) === true && !['north', 'south', 'east', 'west'].includes(x.k));
    if (!v.clues.length) { const c = newClue(s); if (c) v.clues.push(c); }
  }
  if (v.opts!.length < 1) { finish(s, true); return; }
  v.card = 'trail'; v.until = s.day + TH_OPEN;
  s.events.push({ type: 'thief', how: hit ? 'right' : 'wrong', city: v.at });
}
/** Mimi im eigenen Geheimdienst, solange der Vertrag läuft */
export const thiefFx = (s: GameState): Fx => (thiefHired(s) ? TH_FX : {});
