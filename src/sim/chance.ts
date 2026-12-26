// Gelegenheiten (nur Spieler): Alle paar Monate tut sich in der Nachbarschaft etwas auf. Ein klammes Land verkauft
// Grenzland, ein Nachbar wankt im Krieg, Forscher suchen eine neue Heimat, ein müdes Heer sucht einen Dienstherrn.
// Zwei Wege und eine Frist; wer nichts tut, verliert nichts.

import { canDeclareWar, recruitCell, recruitCost } from './actions';
import { ARMY_SIZE } from './balance';
import { addRelation, allied, linked, relation } from './diplomacy';
import { SETTLED } from './occupation';
import { quiet } from './pace';
import { atWar, enemiesOf, updateGeography, updateStats, lacks, nearness } from './state';
import { borderLand } from './treaty';
import { canMeet, INVITE_MOOD, openSummit } from './summit';
import type { ChanceId, GameState } from './types';

export const CHANCE_FIRST = 75, CHANCE_GAP = 170, CHANCE_SPREAD = 80, CHANCE_DAYS = 30;
export const LAND_PAYBACK = 900, LAND_REL = 15, LAND_GIFT_REL = 35, LAND_TRUCE = 365 * 3, CLAIM_DAYS = 120, HELP_DAYS = 12, HELP_REL = 30, BRAIN_DAYS = 12, BRAIN_GAIN = 0.4, SEND_REL = 12, ARMS_PRICE = 1.1, ARMS_XP = 0.4, HOME_REL = 10, LEND_DAYS = 12;
export const ROAD_DAYS = 15, ROAD_REL = 30, ROAD_BIND = 180, GUNS_DAYS = 8, GUNS_REL = 15, INVITE_REL = 8, INVITE_EVERY = 330, INVITE_REST = 70;

const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
function hash(a: number, b: number): number {
  let h = Math.imul(a + 0x3c6f, 0x9e3779b1) ^ Math.imul(b + 0x1f83, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return (h ^ (h >>> 13)) >>> 0;
}
const near = (s: GameState): number[] => s.stats[s.player].neighbors.filter((n) => s.countries[n]?.alive && !atWar(s, n, s.player));
/** Wer kommt für eine Gelegenheit infrage? */
function hosts(s: GameState, id: ChanceId): number[] {
  const p = s.player, k = s.countries[p], calm = !enemiesOf(s, p).length;
  switch (id) {
    case 'land': return calm ? near(s).filter((n) => relation(s, n, p) >= -20 && s.countries[n].treasury < inc(s, n) * 15 && s.stats[n].cells >= 30 && borderLand(s, p, n).length >= 3 && landPrice(s, n) < Math.max(k.treasury * 1.5, inc(s, p) * 60)) : [];
    case 'weak': return calm ? near(s).filter((n) => !allied(s, n, p) && !linked(s, n, p) && canDeclareWar(s, p, n) && enemiesOf(s, n).length > 0 && s.stats[n].armyStrength < s.stats[p].armyStrength * 0.8) : [];
    case 'brain': return k.research && k.research.left > k.research.total * 0.4 ? s.countries.filter((c) => c.alive && c.id !== p && !atWar(s, c.id, p) && c.continent === k.continent && ((c.stab ?? 60) < 42 || enemiesOf(s, c.id).length > 0)).map((c) => c.id) : [];
    // Es lädt ein, wer dich mag oder wer dich fürchtet
    case 'invite': return !s.summit ? s.countries.filter((c) => canMeet(s, c.id) && (s.stats[c.id].pop >= 0.05 * s.stats[p].pop || s.stats[p].neighbors.includes(c.id)) && !allied(s, c.id, p) && !linked(s, c.id, p) && (relation(s, c.id, p) >= 15 || (k.threat >= 25 && s.stats[p].neighbors.includes(c.id) && s.stats[c.id].armyStrength < s.stats[p].armyStrength))).map((c) => c.id) : [];
    case 'vassal': return s.countries.filter((c) => c.alive && c.overlord === p && !atWar(s, c.id, p) && recruitCell(s, c.id) >= 0).map((c) => c.id);
    case 'arms': return s.countries.filter((c) => c.alive && c.id !== p && !atWar(s, c.id, p) && c.continent === k.continent && !enemiesOf(s, c.id).length && (c.weary ?? 0) > 0.15).map((c) => c.id);
  }
}
export const landPrice = (s: GameState, n: number): number => Math.max(inc(s, s.player) * 8, (borderLand(s, s.player, n).length / Math.max(1, s.stats[n].cells)) * inc(s, n) * LAND_PAYBACK);
export const chanceOpen = (s: GameState): boolean => !!s.chance && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Preis des ersten (0) oder zweiten (1) Weges. */
export function chanceCost(s: GameState, opt: 0 | 1): number {
  const { id, on } = s.chance!, own = inc(s, s.player);
  if (id === 'land') return opt ? own * LEND_DAYS : landPrice(s, on);
  if (id === 'weak') return opt ? own * HELP_DAYS : 0;
  if (id === 'invite') return 0;
  if (id === 'vassal') return own * (opt ? GUNS_DAYS : ROAD_DAYS);
  if (id === 'brain') return opt ? 0 : own * BRAIN_DAYS;
  return opt ? 0 : recruitCost(s, s.player) * ARMS_PRICE;
}
/** Eins aus der Liste, nahe Länder viel eher als ferne. */
function closeOne(s: GameState, l: number[], r: number): number {
  const w = l.map((c) => nearness(s, s.player, c));
  let x = r * w.reduce((a, b) => a + b, 0);
  return l[Math.max(0, w.findIndex((v) => (x -= v) <= 0))];
}
export function chanceStep(s: GameState): void {
  const p = s.player, c = s.chance;
  if (p < 0 || !s.countries[p].alive || s.exile) return;
  if (c) {
    if (s.day > c.until || !s.countries[c.on].alive || (c.id === 'vassal' && s.countries[c.on].overlord !== p) || atWar(s, p, c.on)) delete s.chance;
    return;
  }
  if (s.day < (s.chanceNext ?? CHANCE_FIRST) || s.day % 5 || !quiet(s)) return;
  const due = s.day - (s.summitSeen ?? -INVITE_EVERY) >= INVITE_EVERY;
  const all = (['land', 'weak', 'brain', 'arms', 'vassal', 'invite'] as ChanceId[]).filter((x) => x !== s.chanceLast || (x === 'invite' && due)).flatMap((id) => { const l = hosts(s, id); return l.length ? [{ id, l }] : []; });
  // Einladungen sind fast immer möglich: etwa einmal im Jahr gehen sie vor, sonst kommen sie nur, wenn nichts anderes ansteht
  const call = all.filter((x) => x.id === 'invite'), pool = due && call.length ? call : all.length > 1 ? all.filter((x) => x.id !== 'invite') : all;
  if (!pool.length) { s.chanceNext = s.day + 30; return; }
  const { id, l } = pool[hash(s.day, p) % pool.length], on = closeOne(s, l, hash(s.day, p + 7) / 4294967296);
  s.chance = { id, on, until: s.day + CHANCE_DAYS };
  s.chanceLast = id;
  s.chanceNext = s.day + (id === 'invite' ? INVITE_REST : CHANCE_GAP + (hash(s.day, p + 3) % CHANCE_SPREAD)); // nach einer Einladung bleibt Platz für die anderen
  if (id === 'invite') s.summitSeen = s.day;
  s.events.push({ type: 'chance', how: 'open', id, on });
}
export function chanceBlock(s: GameState, opt: 0 | 1): '' | 'gold' | 'land' | 'camp' {
  const { id, on } = s.chance!;
  if (id === 'land' && !opt && !borderLand(s, s.player, on).length) return 'land';
  if ((id === 'arms' && !opt && recruitCell(s, s.player) < 0) || (id === 'vassal' && opt && recruitCell(s, on) < 0)) return 'camp';
  return lacks(s, s.player, chanceCost(s, opt)) ? 'gold' : '';
}
export function takeChance(s: GameState, opt: 0 | 1 | -1): boolean {
  if (!chanceOpen(s)) return false;
  if (opt === -1) { delete s.chance; return true; }
  if ((opt !== 0 && opt !== 1) || chanceBlock(s, opt) !== '') return false;
  const p = s.player, k = s.countries[p], { id, on } = s.chance!, cost = chanceCost(s, opt), y = s.countries[on];
  k.treasury -= cost;
  if (id === 'land') {
    y.treasury += cost;
    addRelation(s, p, on, opt ? LAND_GIFT_REL : LAND_REL);
    if (!opt) {
      const land = borderLand(s, p, on);
      s.settled ??= new Uint8Array(s.W * s.H);
      // Gekauftes Land gehört dazu: keine Unruhe, keine Bedrohung
      for (const i of land) { s.owner[i] = p; if (s.core[i] !== p) { s.settled[i] = SETTLED; if (k.foreignCells >= 0) k.foreignCells++; } }
      for (const x of s.cities ?? []) if (land.includes(x.cell)) delete x.job;
      s.ownerVersion++;
      s.truces.push({ a: p, b: on, until: s.day + LAND_TRUCE });
      updateStats(s);
      updateGeography(s);
    }
  } else if (id === 'weak') {
    if (opt) { y.treasury += cost; addRelation(s, p, on, HELP_REL); } else (s.claims ??= []).push({ a: p, b: on, until: s.day + CLAIM_DAYS });
  } else if (id === 'invite') {
    if (opt) addRelation(s, p, on, INVITE_REL);
    else openSummit(s, on, INVITE_MOOD);
  } else if (id === 'vassal') {
    addRelation(s, p, on, opt ? GUNS_REL : ROAD_REL);
    if (!opt) y.vassalSince = (y.vassalSince ?? s.day) - ROAD_BIND;
    else {
      s.armies.push({ id: s.nextArmyId++, owner: on, cell: recruitCell(s, on), next: -1, progress: 0, path: [], strength: ARMY_SIZE, morale: 0.8, battle: false, retreating: false });
      updateStats(s);
    }
  } else if (id === 'brain') {
    if (opt) addRelation(s, p, on, SEND_REL);
    else if (k.research) { k.research.left = Math.max(1, k.research.left - k.research.total * BRAIN_GAIN); addRelation(s, p, on, -6); }
  } else if (opt) addRelation(s, p, on, HOME_REL);
  else {
    s.armies.push({ id: s.nextArmyId++, owner: p, cell: recruitCell(s, p), next: -1, progress: 0, path: [], strength: ARMY_SIZE, morale: 0.8, battle: false, retreating: false, xp: ARMS_XP });
    updateStats(s);
  }
  delete s.chance;
  s.events.push({ type: 'chance', how: opt ? 'b' : 'a', id, on });
  return true;
}
