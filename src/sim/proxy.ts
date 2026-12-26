// Stellvertreter: Reiche Großmächte mischen in fremden Kriegen mit. Sie zahlen der Seite Gold, deren Sieg ihnen nützt, statt es
// zu horten. Trifft es einen Krieg des Spielers, kommen Lieferungen in Raten: für seinen Gegner, und er kann sie stoppen oder
// ein Gegengold suchen, oder als Angebot für ihn selbst.

import { recruitCost } from './actions';
import { power } from './ai-diplomacy';
import { THREAT_NOTICE } from './balance';
import { bump } from './counters';
import { addRelation, linked, relation } from './diplomacy';
import type { Fx } from './mods';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState, ProxyAct } from './types';

export const PROXY_RICH = 180; // so viele Tage Einkommen liegen in der Kasse, bevor jemand fremde Kriege bezahlt
export const PROXY_SHARE = 0.25; // höchstens dieser Teil des Schatzes je Zahlung
export const PROXY_ARMIES = 3; // so viele Armeen soll der Empfänger davon aufstellen können
export const PROXY_TOP = 8, PROXY_GAP = 150; // in den Krieg des Spielers mischen sich nur die reichsten Länder ein; Tage zwischen zwei Zahlungen unter Bots
export const PROXY_MATCH = 0.12;
export const PROXY_WILL = 25; // so deutlich muss die Vorliebe sein
export const PROXY_EVERY = 30, PROXY_PAYS = 5, PROXY_AGE = 40, PROXY_ASK = 30, PROXY_REST = 500;
export const PROXY_CUT = 45, PROXY_CUT_REL = -12; // Tage Einkommen, Beziehung zum Geldgeber
export const PROXY_VOW = 150, PROXY_VOW_REL = -30; // Frist für den versprochenen Frieden
export const PROXY_COUNTER_REL = -15, PROXY_TAKE_STAB = -3, PROXY_ARMS: Fx = { dmg: 0.12, def: 0.08 }, PROXY_ARMS_DAYS = 240, PROXY_PROUD = 4, PROXY_NO_REL = -5;

const hoard = (s: GameState, c: number): number => s.countries[c].treasury / Math.max(0.05, s.stats[c].income);
/** Reiche, freie Länder, die Gold übrig haben, das reichste zuerst. */
const rich = (s: GameState): number[] => s.countries.filter((c) => c.alive && c.id !== s.player && c.overlord < 0 && c.neutral === undefined && hoard(s, c.id) >= PROXY_RICH && s.stats[c.id].income >= 1).sort((a, b) => b.treasury - a.treasury || a.id - b.id).map((c) => c.id);
/** Wie gern sähe `by` das Land `x` gegen `y` gewinnen? */
function taste(s: GameState, by: number, x: number, y: number): number {
  const k = s.countries[y];
  return relation(s, by, x) - relation(s, by, y) + (s.countries[by].rival === y ? 40 : 0) - (s.countries[by].rival === x ? 40 : 0) + (k.threat > THREAT_NOTICE ? 0.5 * k.threat : 0);
}
/** Gegen den Spieler richtet sich die Hilfe nach dessen Heer: Ein Zwerg soll nicht über Nacht zur Großmacht werden. */
const armies = (s: GameState, to: number): number => (s.proxy?.side === 'foe' && s.proxy.foe === to ? Math.max(1, Math.min(PROXY_ARMIES, PROXY_MATCH * s.stats[s.player].armies)) : PROXY_ARMIES);
export const proxyGold = (s: GameState, by: number, to: number): number => Math.min(armies(s, to) * recruitCost(s, to), PROXY_SHARE * s.countries[by].treasury);
/** Gegengold kommt auf einmal, dafür doppelt. */
export const counterGold = (s: GameState, by: number): number => 2 * proxyGold(s, by, s.player);
function pay(s: GameState, by: number, to: number, gold = proxyGold(s, by, to)): number {
  s.countries[by].treasury -= gold;
  s.countries[to].treasury += gold;
  return gold;
}
const free = (s: GameState, by: number, x: number, y: number) => by !== x && by !== y && !atWar(s, by, x) && !atWar(s, by, y) && !linked(s, by, x) && !linked(s, by, y);

/** Kriege unter Bots: Jede reiche Macht stützt alle paar Monate die Seite, die ihr lieber ist, aber nur, wenn die nicht ohnehin klar gewinnt. */
function world(s: GameState): void {
  for (const by of rich(s)) {
    const c = s.countries[by];
    if ((c.nextSubsidy ?? 0) > s.day) continue;
    let to = -1, on = -1, best = PROXY_WILL;
    for (const w of s.wars) for (const [x, y] of [[w.a, w.b], [w.b, w.a]]) {
      if (x === s.player || y === s.player || !free(s, by, x, y) || power(s, x) > 1.5 * power(s, y)) continue;
      const v = taste(s, by, x, y);
      if (v > best) { best = v; to = x; on = y; }
    }
    if (to < 0) continue;
    const gold = pay(s, by, to);
    c.nextSubsidy = s.day + PROXY_GAP;
    addRelation(s, by, to, 10);
    addRelation(s, by, on, -10);
    s.events.push({ type: 'subsidy', by, to, gold });
  }
}

export const proxyCost = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * PROXY_CUT;
export const proxyOpen = (s: GameState): boolean => !!s.proxy && !s.proxy.act && s.day <= s.proxy.since + PROXY_ASK && s.player >= 0 && s.countries[s.player].alive && !s.exile;
/** Wer zahlt dagegen? Eine reiche Macht, die mit dem Geldgeber nicht gut kann und den Spieler nicht hasst. -1: niemand. */
export function proxyCounter(s: GameState): number {
  const x = s.proxy, p = s.player;
  if (!x || x.side !== 'foe') return -1;
  let to = -1, best = 0;
  for (const by of rich(s)) {
    if (by === x.by || !free(s, by, p, x.foe) || relation(s, by, p) < -20) continue;
    const v = relation(s, by, p) - relation(s, by, x.by) + (s.countries[by].rival === x.by ? 40 : 0);
    if (v > best) { best = v; to = by; }
  }
  return to;
}
export function proxyBlock(s: GameState, act: ProxyAct): '' | 'gold' | 'none' {
  if (act === 'cut') return s.countries[s.player].treasury < proxyCost(s) ? 'gold' : '';
  return act === 'counter' && proxyCounter(s) < 0 ? 'none' : '';
}
export const PROXY_ACTS: Record<'foe' | 'us', readonly ProxyAct[]> = { foe: ['counter', 'cut', 'vow'], us: ['take', 'arms', 'proud'] };

function mine(s: GameState): void {
  const p = s.player, x = s.proxy;
  if (x) {
    const over = !atWar(s, p, x.foe) || !s.countries[x.foe].alive || !s.countries[x.by].alive || atWar(s, x.by, p) || atWar(s, x.by, x.foe);
    if (over) {
      if (x.act === 'vow' && !atWar(s, p, x.foe) && s.countries[x.by].alive) { addRelation(s, x.by, p, 10); s.events.push({ type: 'proxy', how: 'kept', foe: x.foe, by: x.by }); }
      delete s.proxy;
      s.proxyNext = s.day + PROXY_REST;
      return;
    }
    if (x.vow !== undefined && s.day >= x.vow) { // Versprechen gebrochen: Der Geldgeber fühlt sich betrogen und zahlt wieder
      delete x.vow;
      addRelation(s, x.by, p, PROXY_VOW_REL);
      x.next = s.day; x.act = 'none';
      s.events.push({ type: 'proxy', how: 'broken', foe: x.foe, by: x.by });
    }
    if (x.next === undefined || s.day < x.next || x.left <= 0) return;
    const to = x.side === 'foe' ? x.foe : p, gold = pay(s, x.by, to);
    x.left--; x.next = s.day + PROXY_EVERY;
    s.events.push({ type: 'proxy', how: 'pay', foe: x.foe, by: x.by, gold, us: x.side === 'us' });
    return;
  }
  if (s.day < (s.proxyNext ?? 0) || s.exile || s.countries[p].overlord >= 0) return;
  const foes = enemiesOf(s, p).filter((e) => { const w = s.wars.find((v) => (v.a === p && v.b === e) || (v.b === p && v.a === e)); return !!w && s.day - w.start >= PROXY_AGE; });
  if (!foes.length) return;
  const top = s.countries.filter((c) => c.alive).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income || a.id - b.id).slice(0, PROXY_TOP).map((c) => c.id);
  let best = PROXY_WILL, pick: { foe: number; by: number; side: 'foe' | 'us' } | undefined;
  for (const foe of foes) for (const by of rich(s)) {
    if (!top.includes(by) || !free(s, by, p, foe)) continue;
    const q = power(s, p) / Math.max(1, power(s, foe));
    // Wer ohnehin gewinnt, bekommt kein Gold: dem Schwächeren wird geholfen
    const v = taste(s, by, foe, p), side = v > 0 ? 'foe' : 'us';
    if (side === 'foe' ? q < 0.8 : q > 1.2) continue;
    if (Math.abs(v) > best) { best = Math.abs(v); pick = { foe, by, side }; }
  }
  if (!pick) return;
  s.proxy = { ...pick, since: s.day, left: PROXY_PAYS, ...(pick.side === 'foe' ? { next: s.day + PROXY_EVERY } : {}) };
  s.events.push({ type: 'proxy', how: pick.side, foe: pick.foe, by: pick.by });
}
export function proxyStep(s: GameState): void {
  if (!s.cities) return;
  if (s.day % 10 === 7) world(s);
  if (s.player >= 0 && s.countries[s.player].alive) mine(s);
}
export function meetProxy(s: GameState, act: ProxyAct | 'none'): boolean {
  const x = s.proxy, p = s.player;
  if (!x || !proxyOpen(s)) return false;
  if (act === 'none') { x.act = 'none'; return true; }
  if (!PROXY_ACTS[x.side].includes(act) || proxyBlock(s, act) !== '') return false;
  let gold: number | undefined, by = x.by;
  if (act === 'counter') {
    by = proxyCounter(s);
    gold = pay(s, by, p, counterGold(s, by));
    addRelation(s, by, p, 10);
    addRelation(s, x.by, p, PROXY_COUNTER_REL);
  } else if (act === 'cut') {
    s.countries[p].treasury -= proxyCost(s);
    addRelation(s, x.by, p, PROXY_CUT_REL);
    delete x.next; x.left = 0;
    bump(s, 'proxies');
  } else if (act === 'vow') { delete x.next; x.vow = s.day + PROXY_VOW; } else {
    if (act === 'take') { x.next = s.day; addStab(s, p, PROXY_TAKE_STAB); }
    if (act === 'arms') s.proxyArms = s.day + PROXY_ARMS_DAYS;
    if (act === 'proud') { addStab(s, p, PROXY_PROUD); addRelation(s, x.by, p, PROXY_NO_REL); } else addRelation(s, x.foe, x.by, PROXY_COUNTER_REL);
  }
  x.act = act;
  s.events.push({ type: 'proxy', how: act, foe: x.foe, by, ...(gold === undefined ? {} : { gold }) });
  return true;
}
export const proxyFx = (s: GameState): Fx | undefined => ((s.proxyArms ?? 0) > s.day ? PROXY_ARMS : undefined);
