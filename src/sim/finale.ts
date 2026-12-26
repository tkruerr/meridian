// Weltordnung: der Höhepunkt für ein siegreiches Großreich. Statt immer neuer Koalitionen kommt die eine große Frage, was
// aus der Welt wird. Drei Wege, jeder einmal je Partie: der letzte große Krieg gegen ein Weltbündnis, ein Weltfrieden, den
// die Mächte unterschreiben, oder die Wirtschaft, an der niemand vorbeikommt. Wer einen Weg vollendet, prägt ein Zeitalter:
// zehn Jahre ohne Koalitionen und ein bleibender Vorteil. Ohne Zufallsstrom.

import { makePeace, recruitFree } from './actions';
import { power } from './ai-diplomacy';
import { ARMY_SIZE } from './balance';
import { bump } from './counters';
import { addRelation, linked, openWar, relation } from './diplomacy';
import type { Fx } from './mods';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { Finale, FinalePath, GameState } from './types';
import { ranking } from './victory';

export const FINALE_PATHS: readonly FinalePath[] = ['war', 'pact', 'gold'];
export const FINALE_FX: Record<FinalePath, Fx> = { war: { threat: -0.4, stab: 5, dmg: 0.05 }, pact: { trade: 0.15, stab: 8, threat: -0.3 }, gold: { income: 0.08, build: -0.1 } };
export const FINALE_RANK = 10, FINALE_FROM = 1095, FINALE_GROWN = 1.6, FINALE_OLD = 2555; // Tage; Wachstum gegenüber dem Kernland; für friedliche Erste
export const FINALE_TOP = 3, FINALE_GROWN_TOP = 1.25; // wer ohnehin zu den drei Größten zählt, muss weniger dazugewinnen
export const FINALE_LATER = 365, FINALE_RETRY = 1095, FINALE_NEXT = 1825, PAX_DAYS = 3650, PAX_THREAT = 40;
export const FOES = [6, 8, 10] as const, FOE_FORCE = [0.8, 1.1, 1.4] as const; // je Schwierigkeit
export const WAR_PREP = 150, WAR_DAYS = 1825, WAR_WAVE = 90, WAR_DOWN = 3, WAR_KEEP = 0.6;
export const PACT_POOL = 25, PACT_GOAL = 12, PACT_REL = 20, PACT_THREAT = 40, PACT_HOLD = 180, PACT_DAYS = 2190, PACT_START = 15, TRUST_DAYS = 20, TRUST_WAR = 15; // Vertrauen wächst im Frieden und steht jedem Land wie Beziehung zu
export const GOLD_GROW = 1.2, GOLD_MIN = 0.05, GOLD_HOLD = 60, GOLD_DAYS = 2190, GOLD_BOOST: Fx = { income: 0.12, build: -0.15 }, GOLD_BAN: Fx = { income: -0.1 }, GOLD_BAN_DAYS = 240;
export const PUSH_REST = 180, PUSH_PAY = { pact: 20, gold: 25 } as const, PUSH_TRUST = 6, LOST_STAB = -12, WON_STAB = 15;
export const TWIST_PAY = 35, TWIST_TRUST = 6, TWIST_COLD = -4, TWIST_STAB = 6;
export const TWIST_FIRST = 250, TWIST_GAP = 300, TWIST_WAR = 200, TWIST_REST = 540; // nach jeder Antwort kommt die nächste Wendung
/** Preis des ersten Weges in Tageseinnahmen: drei Wendungen je Pfad, danach beginnt die Reihe von vorn. */
export const TWIST_DAYS: Record<FinalePath, readonly [number, number, number]> = { war: [TWIST_PAY, 20, 0], pact: [TWIST_PAY, 25, 0], gold: [TWIST_PAY, 20, 30] };
export const MEND_TRUST = 5, SHARE_TRUST = 8, SHARE_STAB = -6, WAGE_STAB = 5, STRIKE_STAB = -8, LEAK_MORALE = -0.35, MEN_ARMIES = 3, MEN_STAB = -5;

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
const world = (s: GameState): number => s.stats.reduce((n, x, i) => n + (s.countries[i].alive ? Math.max(0, x.income) : 0), 0);
export const incomeShare = (s: GameState): number => inc(s) / Math.max(1, world(s));
export const finaleOpen = (s: GameState): boolean => !!s.finale?.open && !s.exile && s.player >= 0 && s.countries[s.player].alive;
export const finaleTwist = (s: GameState): boolean => s.finale?.twist === 1 && !s.exile;
export const pathsLeft = (s: GameState): FinalePath[] => FINALE_PATHS.filter((x) => !s.orders?.includes(x));
/** Ist das Reich groß genug für die Frage nach der Weltordnung? */
export function finaleReady(s: GameState): boolean {
  const p = s.player;
  if (!s.cities || p < 0 || s.exile || s.saga || s.finale || s.crisis || s.plot || s.coal?.foes || !s.countries[p]?.alive || s.countries[p].overlord >= 0) return false;
  if (s.day < FINALE_FROM || (s.finaleNext ?? 0) > s.day || !pathsLeft(s).length) return false;
  const st = s.stats[p], core = st.cells - (s.countries[p].heldForeign ?? 0), rank = ranking(s).findIndex((x) => x.id === p) + 1;
  if (rank <= FINALE_TOP && st.cells >= FINALE_GROWN_TOP * Math.max(1, core)) return true;
  return (st.cells >= FINALE_GROWN * Math.max(1, core) && (rank <= FINALE_RANK || (s.coal?.beat ?? 0) >= 2)) || (rank === 1 && s.day >= FINALE_OLD);
}
/** Das Weltbündnis: die stärksten freien Mächte, Nachbarn zuerst. */
export function allianceOf(s: GameState): number[] {
  const p = s.player, near = new Set(s.stats[p].neighbors), v = (c: number) => power(s, c) * (near.has(c) ? 2 : 1);
  return s.countries.filter((c) => c.alive && c.id !== p && c.overlord < 0 && c.neutral === undefined && !linked(s, p, c.id) && s.stats[c.id].armies > 0).map((c) => c.id)
    .sort((a, b) => v(b) - v(a) || a - b).slice(0, FOES[s.settings.aiSkill ?? 1]);
}
/** Die Mächte, auf deren Unterschrift es ankommt. */
export function signers(s: GameState): { id: number; yes: boolean }[] {
  const p = s.player;
  return ranking(s).filter((x) => x.id !== p).slice(0, PACT_POOL).map(({ id }) => ({ id, yes: !atWar(s, p, id) && (linked(s, p, id) || s.countries[id].overlord === p || relation(s, id, p) + (s.finale?.trust ?? 0) >= PACT_REL) }));
}
export function startFinale(s: GameState, path: FinalePath): boolean {
  const p = s.player;
  if (!finaleOpen(s) || !pathsLeft(s).includes(path)) return false;
  const x: Finale = { path, since: s.day, until: s.day + (path === 'war' ? WAR_PREP + WAR_DAYS : path === 'pact' ? PACT_DAYS : GOLD_DAYS), cells: s.stats[p].cells, goal: PACT_GOAL };
  if (path === 'war') {
    x.foes = allianceOf(s);
    if (!x.foes.length) return false;
    x.caps = x.foes.map((c) => s.countries[c].capital); x.down = []; x.goal = Math.min(WAR_DOWN, x.foes.length); x.strike = s.day + WAR_PREP;
  } else if (path === 'pact') {
    for (const c of s.countries) if (c.alive && c.id !== p && !atWar(s, p, c.id)) addRelation(s, p, c.id, PACT_START);
    s.countries[p].threat = Math.max(0, s.countries[p].threat - 25);
    x.goal = Math.min(PACT_GOAL, signers(s).length);
  } else x.goal = Math.max(GOLD_MIN, incomeShare(s) * GOLD_GROW);
  s.finale = x;
  delete s.plot; delete s.ban;
  s.events.push({ type: 'finale', how: 'start', path });
  return true;
}
export function laterFinale(s: GameState): boolean {
  if (!s.finale?.open) return false;
  delete s.finale;
  s.finaleNext = s.day + FINALE_LATER;
  return true;
}
/** Wie weit ist der gewählte Weg? hold: Tage, die das Ziel schon gehalten wird. */
export function finaleProgress(s: GameState): { path: FinalePath; have: number; goal: number; left: number; hold: number; need: number } | null {
  const x = s.finale;
  if (!x?.path) return null;
  const have = x.path === 'war' ? x.down!.length : x.path === 'pact' ? signers(s).filter((q) => q.yes).length : incomeShare(s);
  return { path: x.path, have, goal: x.goal!, left: Math.max(0, x.until! - s.day), hold: x.hold ?? 0, need: x.path === 'pact' ? PACT_HOLD : x.path === 'gold' ? GOLD_HOLD : 0 };
}
/** Ein Gipfel für den Frieden oder ein Kraftakt für die Wirtschaft. */
export const finaleCost = (s: GameState): number => inc(s) * (s.finale?.path === 'gold' ? PUSH_PAY.gold : PUSH_PAY.pact);
export function finaleBlock(s: GameState): '' | 'none' | 'wait' | 'gold' {
  const x = s.finale;
  if (!x?.path || x.path === 'war') return 'none';
  return (x.push ?? 0) > s.day ? 'wait' : s.countries[s.player].treasury < finaleCost(s) ? 'gold' : '';
}
export function pushFinale(s: GameState): boolean {
  if (finaleBlock(s)) return false;
  const x = s.finale!;
  s.countries[s.player].treasury -= finaleCost(s);
  x.push = s.day + PUSH_REST;
  if (x.path === 'pact') x.trust = (x.trust ?? 0) + PUSH_TRUST;
  return true;
}
/** Wer schwankt im Weltbündnis, oder wer sperrt sich gegen den Frieden? */
export function twistWho(s: GameState): number[] {
  const x = s.finale!, act = x.act ?? 0, p = s.player;
  if (act === 2) return [];
  if (act === 1) {
    if (x.path === 'war') return x.foes!.filter((c) => s.countries[c].alive && atWar(s, c, p));
    const all = signers(s).map((q) => q.id), w = x.path === 'pact' ? s.wars.find((q) => all.includes(q.a) && all.includes(q.b)) : undefined;
    return w ? [w.a, w.b] : [];
  }
  if (x.path === 'war') return [...x.foes!].sort((a, b) => relation(s, b, s.player) - relation(s, a, s.player) || a - b).slice(0, 1);
  return x.path === 'pact' ? signers(s).filter((q) => !q.yes).sort((a, b) => relation(s, b.id, s.player) - relation(s, a.id, s.player) || a.id - b.id).slice(0, 4).map((q) => q.id) : [];
}
export const twistCost = (s: GameState): number => inc(s) * TWIST_DAYS[s.finale!.path!][s.finale!.act ?? 0];
export function answerTwist(s: GameState, pay: boolean): boolean {
  const x = s.finale, p = s.player;
  if (!finaleTwist(s) || !x || (pay && s.countries[p].treasury < twistCost(s))) return false;
  const who = twistWho(s), act = x.act ?? 0;
  x.twist = 2;
  // Im Krieg kommt jede Wendung nur einmal, sonst beginnt die Reihe nach einer längeren Pause neu
  x.turn = act < 2 ? s.day + (x.path === 'war' ? TWIST_WAR : TWIST_GAP) : x.path === 'war' ? x.until! + 1 : s.day + TWIST_REST;
  if (pay) s.countries[p].treasury -= twistCost(s);
  if (act) { laterTwist(s, x, act, pay, who); return true; }
  if (x.path === 'war') {
    if (pay && who.length) { const i = x.foes!.indexOf(who[0]); x.foes!.splice(i, 1); x.caps!.splice(i, 1); x.goal = Math.min(x.goal!, x.foes!.length); s.countries[who[0]].treasury += twistCost(s); s.truces.push({ a: p, b: who[0], until: x.until! }); }
    else addStab(s, p, TWIST_STAB);
  } else if (x.path === 'pact') x.trust = (x.trust ?? 0) + (pay ? TWIST_TRUST : TWIST_COLD);
  else if (!pay) x.ban = s.day + GOLD_BAN_DAYS;
  return true;
}
/** Die zweite und dritte Wendung eines Weges. */
function laterTwist(s: GameState, x: Finale, act: number, pay: boolean, who: number[]): void {
  const p = s.player;
  if (x.path === 'pact') {
    x.trust = (x.trust ?? 0) + (pay ? (act === 1 ? MEND_TRUST : SHARE_TRUST) : TWIST_COLD);
    if (act === 1) { if (pay && who.length === 2) makePeace(s, who[0], who[1]); } else addStab(s, p, pay ? SHARE_STAB : TWIST_STAB);
  } else if (x.path === 'gold') {
    if (act === 1) addStab(s, p, pay ? WAGE_STAB : STRIKE_STAB);
    else if (pay) x.push = s.day + PUSH_REST; else x.ban = s.day + GOLD_BAN_DAYS;
  } else if (act === 1) {
    if (pay) { for (const a of s.armies) if (who.includes(a.owner)) a.morale = Math.max(0.1, a.morale + LEAK_MORALE); } else addStab(s, p, TWIST_STAB);
  } else { if (pay) recruitFree(s, p, MEN_ARMIES, ARMY_SIZE); addStab(s, p, pay ? MEN_STAB : TWIST_STAB); }
}
/** Welche Wendung passt als nächste? Sie kommen der Reihe nach; was gerade nicht passt, wird übersprungen. */
function nextTwist(s: GameState): void {
  const x = s.finale!, first = x.twist === undefined, was = x.act;
  if (x.twist === 1) {
    // Haben die Streithähne von selbst Frieden geschlossen, ist die Frage erledigt
    if (x.act === 1 && x.path !== 'gold' && !twistWho(s).length) { x.twist = 2; x.turn = s.day + TWIST_FIRST / 2; }
    return;
  }
  if (!first && x.turn === undefined) x.turn = s.day + TWIST_GAP; // Spielstand von früher
  if (s.day < (x.turn ?? x.since + (x.path === 'war' ? WAR_PREP / 2 : TWIST_FIRST))) return;
  const from = first ? 0 : (was ?? 0) + 1;
  for (let i = 0; i < 3; i++) {
    const act = (from + i) % 3;
    if (x.path === 'war' && (act === 0) !== (x.strike !== undefined)) continue; // Briefe vor dem Krieg, Überläufer und Freiwillige mittendrin
    x.act = act;
    if (act === 2 || (act === 1 && x.path === 'gold') || (act === 0 && x.path === 'gold') || twistWho(s).length) { x.twist = 1; s.events.push({ type: 'finale', how: 'twist', path: x.path, n: act }); return; }
  }
  if (was === undefined) delete x.act; else x.act = was;
}
function strike(s: GameState): void {
  const p = s.player, x = s.finale!, skill = s.settings.aiSkill ?? 1;
  // Wer inzwischen gefallen, befreundet oder unterworfen ist, fehlt im Bündnis
  const keep = x.foes!.map((c, i) => [c, x.caps![i]] as const).filter(([c]) => s.countries[c].alive && !linked(s, p, c) && s.countries[c].overlord < 0);
  x.foes = keep.map((k) => k[0]); x.caps = keep.map((k) => k[1]);
  delete x.strike;
  x.wave = s.day + WAR_WAVE;
  x.goal = Math.min(x.goal!, x.foes.length); x.cells = s.stats[p].cells;
  // Alte Feinde legen ihren Streit bei, um gemeinsam loszuschlagen
  for (const a of x.foes) for (const b of x.foes) if (a < b && atWar(s, a, b)) makePeace(s, a, b);
  const total = FOE_FORCE[skill] * s.stats[p].armyStrength, own = x.foes.reduce((n, c) => n + s.stats[c].armyStrength, 0), each = Math.min(6, Math.ceil(Math.max(0, total - own) / ARMY_SIZE / Math.max(1, x.foes.length)));
  for (const c of x.foes) {
    if (each) recruitFree(s, c, each);
    s.countries[c].treasury += Math.max(0.1, s.stats[c].income) * 180; // Kriegskasse des Bündnisses
  }
  // Die Nachbarn schlagen zuerst los, die übrigen kommen drei Monate später nach
  join(s, x.foes.slice(0, Math.ceil(x.foes.length / 2)));
}
function join(s: GameState, foes: number[]): void {
  const p = s.player;
  for (const c of foes) {
    s.truces = s.truces.filter((q) => !((q.a === c && q.b === p) || (q.a === p && q.b === c)));
    addRelation(s, c, p, -60);
    if (!atWar(s, c, p)) { s.events.push({ type: 'coalition', country: c, against: p }); openWar(s, c, p); }
  }
  s.events.push({ type: 'finale', how: 'strike', path: 'war' });
}
function end(s: GameState, won: boolean): void {
  const x = s.finale!, p = s.player, path = x.path!;
  delete s.finale;
  s.finaleNext = s.day + (won ? FINALE_NEXT : FINALE_RETRY);
  if (path === 'war') for (const c of x.foes!) if (s.countries[c].alive && atWar(s, c, p)) makePeace(s, c, p);
  // Auch nach einer Niederlage sind die Mächte zufrieden: Frieden, und ein Jahr lang keine neue Runde gegen das Reich
  s.countries[p].threat = Math.min(PAX_THREAT, Math.max(0, s.countries[p].threat - 30));
  s.plotNext = Math.max(s.plotNext ?? 0, s.day + 365);
  if (won) { (s.orders ??= []).push(path); s.pax = s.day + PAX_DAYS; bump(s, 'orders'); }
  addStab(s, p, won ? WON_STAB : LOST_STAB);
  s.events.push({ type: 'finale', how: won ? 'won' : 'lost', path });
}
export function finaleStep(s: GameState): void {
  const p = s.player;
  if (p < 0) return;
  if ((s.pax ?? 0) > s.day && s.countries[p].threat > PAX_THREAT) s.countries[p].threat = PAX_THREAT;
  const x = s.finale;
  if (!x) { if (s.day % 10 === 3 && finaleReady(s)) { s.finale = { open: true, since: s.day }; s.events.push({ type: 'finale', how: 'open' }); } return; }
  if (x.open) return;
  if (!s.countries[p].alive || s.exile || s.countries[p].overlord >= 0) return end(s, false);
  nextTwist(s);
  if (x.path === 'war') {
    if (x.strike !== undefined) { if (s.day >= x.strike) strike(s); if (!x.foes!.length) end(s, true); return; }
    x.foes!.forEach((c, i) => {
      if (x.down!.includes(c) || (s.countries[c].alive && s.countries[c].overlord !== p && s.owner[x.caps![i]] !== p)) return;
      x.down!.push(c);
      s.events.push({ type: 'finale', how: 'down', path: 'war', c });
    });
    if (x.wave !== undefined && s.day >= x.wave) {
      delete x.wave;
      const late = x.foes!.slice(Math.ceil(x.foes!.length / 2)).filter((c) => s.countries[c].alive && !x.down!.includes(c) && !linked(s, p, c) && s.countries[c].overlord < 0);
      if (late.length && x.down!.length < x.goal!) join(s, late);
    }
    if (x.down!.length >= x.goal!) end(s, true);
    else if (s.stats[p].cells < WAR_KEEP * x.cells!) end(s, false);
    else if (s.day >= x.until!) end(s, s.stats[p].cells >= x.cells!); // wer nach fünf Jahren nichts verloren hat, hat standgehalten
    else if (x.wave === undefined && !x.foes!.some((c) => s.countries[c].alive && atWar(s, c, p))) end(s, true); // standgehalten
    return;
  }
  const calm = !enemiesOf(s, p).length && s.countries[p].threat <= PACT_THREAT;
  if (x.path === 'pact') {
    if (calm && s.day % TRUST_DAYS === 0) x.trust = (x.trust ?? 0) + 1;
    if (s.wars.some((w) => w.a === p && w.help === undefined && w.start === s.day - 1)) x.trust = (x.trust ?? 0) - TRUST_WAR; // gestern selbst angegriffen
  }
  const q = finaleProgress(s)!, ok = q.have >= q.goal && (x.path === 'gold' || calm);
  x.hold = ok ? (x.hold ?? 0) + 1 : 0;
  if (x.hold >= q.need) end(s, true);
  else if (s.day >= x.until!) end(s, false);
}
export function* finaleFx(s: GameState): Generator<Fx> {
  for (const x of s.orders ?? []) yield FINALE_FX[x];
  if (s.finale?.path === 'gold') { if ((s.finale.push ?? 0) > s.day) yield GOLD_BOOST; if ((s.finale.ban ?? 0) > s.day) yield GOLD_BAN; }
}
