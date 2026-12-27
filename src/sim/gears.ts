// Die Weltmaschine: In einem Keller genau auf dem Nullmeridian steht eine alte Maschine. Wer an ihr einen Hebel zieht, stellt für zehn Monate
// eine Regel um, und zwar für alle Länder zugleich. Mal darf der Spieler ran, mal eine Großmacht. Ohne Zufallsstrom.

import { bump } from './counters';
import type { Fx } from './mods';
import { asking, quiet } from './pace';
import type { GameState, GearId } from './types';
import { foeRatio } from './ways';

/** Wirkung für alle; `few` gilt stattdessen für die größten GEAR_TOP Länder. Bei dove darf niemand einen Krieg erklären. */
export const GEAR_FX: Record<GearId, { all: Fx; few?: Fx }> = {
  wind: { all: { speed: 0.5 } }, gold: { all: { income: 0.25 } }, mud: { all: { def: 0.3, speed: -0.2 } }, brain: { all: { research: 0.5 } },
  glass: { all: { dmg: 0.4 } }, small: { all: { income: 0.25, manpower: 0.2 }, few: { income: -0.12 } }, dig: { all: { build: -0.35 } },
  spy: { all: { spy: 0.25, spyDef: -0.25 } }, dove: { all: { stab: 8 } }, blind: { all: { threat: -0.6 } }, drum: { all: { upkeep: -0.35, manpower: 0.3 } },
};
export const GEAR_IDS = Object.keys(GEAR_FX) as GearId[];
export const GEAR_TOP = 10, GEAR_FIRST = 330, GEAR_WARN = 40, GEAR_DAYS = 300, GEAR_GAP = 200, GEAR_ASK = 45, GEAR_BRIBE = 20, GEAR_PAST = 5, GEAR_PICKS = 3;

/** Fester Zufall je Partie und Durchgang */
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 7919, 0x9e3779b1) ^ Math.imul((s.gears?.n ?? 0) + 31, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const gearRank = (s: GameState, c: number): number => s.countries.filter((k) => k.alive && s.stats[k.id].income > s.stats[c].income).length + 1;
/** Die Größten nach Einkommen. Für eine laufende Regel stehen sie fest: Sonst fiele jeden Tag jemand herein und wieder heraus, weil die Regel das Einkommen selbst ändert. */
const topNow = (s: GameState): number[] => s.countries.filter((k) => k.alive).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income || a.id - b.id).slice(0, GEAR_TOP).map((k) => k.id);
export const gearsOpen = (s: GameState): boolean => !!s.gears?.ask && here(s);
/** Die Regel, die heute gilt */
export const gearNow = (s: GameState): GearId | null => (s.gears?.cur && s.day >= s.gears.cur.from && s.day < s.gears.cur.until ? s.gears.cur.id : null);
export const gearPeace = (s: GameState): boolean => gearNow(s) === 'dove';
export const leverCost = (s: GameState): number => Math.max(5, Math.round(s.stats[s.player].income * GEAR_BRIBE));
export function* gearFx(s: GameState): Generator<[number, Fx]> {
  const id = gearNow(s); if (!id) return;
  const { all, few } = GEAR_FX[id], top = few ? new Set(s.gears!.cur!.top ?? topNow(s)) : null;
  for (const k of s.countries) if (k.alive) yield [k.id, top?.has(k.id) ? few! : all];
}
/** Wem nützt die Regel gerade besonders? 1 gut für den Spieler, -1 eher schlecht, 0 für alle gleich. */
export function gearFit(s: GameState, id: GearId, c = s.player): number {
  const war = s.wars.some((w) => w.a === c || w.b === c), foe = war && c === s.player ? foeRatio(s) : 1;
  switch (id) {
    case 'small': { const top = s.gears?.cur?.id === id ? s.gears.cur.top : undefined; return (top ? !top.includes(c) : gearRank(s, c) > GEAR_TOP) ? 1 : -1; }
    case 'glass': case 'wind': return war ? (foe < 0.8 ? 1 : foe > 1.2 ? -1 : 0) : 0;
    case 'mud': return war ? (foe > 1.2 ? 1 : foe < 0.8 ? -1 : 0) : 0;
    case 'blind': return (s.countries[c].threat ?? 0) > 25 ? 1 : 0;
    case 'dove': return war ? 0 : (s.countries[c].threat ?? 0) > 40 ? 1 : 0;
    case 'drum': return s.stats[c].upkeep > s.stats[c].income * 0.5 ? 1 : 0;
    default: return 0;
  }
}
/** Drei Hebel: mindestens einer davon hilft dem Spieler, wenn es so einen gibt; die letzten GEAR_PAST kommen nicht gleich wieder. */
function levers(s: GameState): GearId[] {
  const free = GEAR_IDS.filter((x) => !s.gears!.past?.includes(x)).sort((a, b) => odd(s, GEAR_IDS.indexOf(a) + 3) - odd(s, GEAR_IDS.indexOf(b) + 3)), good = free.find((x) => gearFit(s, x) > 0), list = free.slice(0, GEAR_PICKS);
  if (good && !list.includes(good)) list[Math.floor(odd(s, 2) * GEAR_PICKS)] = good;
  return list;
}
/** Eine Großmacht, die gerade an die Maschine darf */
function keeper(s: GameState): number {
  const big = s.countries.filter((k) => k.alive && k.id !== s.player && k.overlord < 0).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income || a.id - b.id).slice(0, 6);
  return big.length ? big[Math.floor(odd(s, 1) * big.length)].id : -1;
}
function pull(s: GameState, id: GearId, by: number): void {
  const g = s.gears!; delete g.ask;
  g.past = [...(g.past ?? []), id].slice(-GEAR_PAST);
  g.cur = { id, by, from: s.day + GEAR_WARN, until: s.day + GEAR_WARN + GEAR_DAYS, ...(GEAR_FX[id].few ? { top: topNow(s) } : {}) }; g.next = g.cur.until + GEAR_GAP; g.n++;
  s.events.push({ type: 'gears', how: 'set', id, c: by });
}
/** Hebel ziehen. Ist eine Großmacht dran, kostet ein anderer als ihrer Gold; ihrer (der erste) ist umsonst. */
export function pullGear(s: GameState, id: GearId): boolean {
  const a = s.gears?.ask; if (!a || !gearsOpen(s) || !a.ids.includes(id)) return false;
  const p = s.player, mine = a.by === p, pay = !mine && id !== a.ids[0];
  if (pay) { const v = leverCost(s); if (s.countries[p].treasury < v) return false; s.countries[p].treasury -= v; s.countries[a.by].treasury += v; }
  if (mine || pay) bump(s, 'gears');
  pull(s, id, mine || pay ? p : a.by);
  return true;
}
/** Rat des Außenministers: der Hebel, der am besten passt. Er zahlt nur, wenn der fremde schadet und die Kasse voll ist. */
export function gearAdvice(s: GameState): GearId | null {
  if (!gearsOpen(s)) return null;
  const a = s.gears!.ask!, best = [...a.ids].sort((x, y) => gearFit(s, y) - gearFit(s, x))[0];
  return a.by === s.player || (gearFit(s, a.ids[0]) < 0 && s.countries[s.player].treasury > leverCost(s) * 3) ? best : a.ids[0];
}
export function gearsStep(s: GameState): void {
  if (!here(s)) return;
  const g = (s.gears ??= { n: 0, next: Math.max(s.day + 30, GEAR_FIRST + Math.floor(odd(s, 5) * 90)) }), c = g.cur;
  if (c && GEAR_FX[c.id].few && !c.top) c.top = topNow(s); // ältere Spielstände
  if (c && s.day === c.from) s.events.push({ type: 'gears', how: 'on', id: c.id, c: c.by });
  if (c && s.day === c.until) s.events.push({ type: 'gears', how: 'off', id: c.id });
  // Wer nicht antwortet, lässt den ersten Hebel fallen
  if (g.ask) { if (s.day >= g.ask.until) pull(s, g.ask.ids[0], g.ask.by); return; }
  if (s.day < g.next || !quiet(s)) return;
  const who = g.n % 2 ? keeper(s) : s.player, by = who < 0 ? s.player : who, ids = levers(s);
  // Die Großmacht nimmt, was ihr nützt
  if (by !== s.player) ids.sort((x, y) => gearFit(s, y, by) - gearFit(s, x, by));
  g.ask = { by, ids, until: s.day + GEAR_ASK };
  s.events.push({ type: 'gears', how: by === s.player ? 'ask' : 'theirs', c: by });
  asking(s);
}
