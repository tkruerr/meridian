// Die Zeitmaschine (nur Spieler): Uhrmacherin Tilda Tick baut im Uhrturm eine Maschine. Jeder eigene Erfolg bringt ein Zahnrad, mit fünf
// Zahnrädern springt man bis zu drei Monate zurück. Der Sprung selbst lädt einen früheren Stand (ui/clock.ts), hier steht, was dabei
// mitkommt: das Notizbuch mit allem, was in der Welt noch passieren wird, und ein kleiner Reisegruß. Weil die Welt sonst gleich weiterläuft,
// trifft vieles davon wieder ein, solange der Spieler es nicht ändert. Ohne Zufallsstrom.

import { isDay } from './daily';
import { debut, asking, dire, quiet } from './pace';
import { addStab } from './realm';
import type { ClockGift, ClockNote, GameEvent, GameState } from './types';

export const CLK_FIRST = 210, CLK_AGAIN = 400, CLK_OPEN = 30, CLK_PATIENCE = 25, CLK_NEED = 5, CLK_GAP = 14, CLK_PRICE = 4;
export const CLK_STEP = 30, CLK_KEEP = 3, CLK_NOTES = 7, CLK_LOG = 60, CLK_SLACK = 6;
export const CLK_GIFTS: readonly ClockGift[] = ['dino', 'twin', 'sock', 'paper', 'nap'], CLK_DINO = 3, CLK_PAPER = 5, CLK_TWIN = 0.1;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile && !isDay(s.settings.victory.id);
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const clockOpen = (s: GameState): boolean => !!s.clock?.card && here(s);
export const clockBuilt = (s: GameState): boolean => !!s.clock?.built && here(s);
export const clockReady = (s: GameState): boolean => clockBuilt(s) && s.clock!.gears >= CLK_NEED;
export const clockPrice = (s: GameState): number => income(s) * CLK_PRICE;

export function meetClock(s: GameState, act: 'yes' | 'no' | 'ok'): boolean {
  if (!clockOpen(s)) return false;
  const c = s.clock!, k = s.countries[s.player], price = clockPrice(s);
  if (c.card === 'meet') {
    if (act === 'ok' || (act === 'yes' && k.treasury < price)) return false;
    if (act === 'yes') { k.treasury -= price; c.built = true; c.last = s.day; } else c.next = s.day + CLK_AGAIN;
  } else if (act !== 'ok') return false;
  delete c.card; delete c.until;
  return true;
}
/** Was ins Notizbuch kommt: große Ereignisse der Welt und alles, was das eigene Land trifft */
function note(s: GameState, e: GameEvent): ClockNote | null {
  const p = s.player, day = s.day;
  if (e.type === 'war' || e.type === 'peace') return { day, k: e.type, a: e.a, b: e.b, ...(e.a === p || e.b === p ? { me: true } : {}) };
  if (e.type === 'vassalized') return { day, k: 'vassal', a: e.overlord, b: e.vassal, ...(e.overlord === p || e.vassal === p ? { me: true } : {}) };
  if (e.type === 'eliminated') return { day, k: 'fall', a: e.by, b: e.country };
  if (e.type === 'cityTaken' && e.from === p) return { day, k: 'city', a: e.by, b: e.from, city: e.city, me: true };
  if (e.type === 'worldEvent' && e.on) return { day, k: 'world', a: -1, b: -1, id: e.kind, ...(e.continent ? { cont: e.continent } : {}), me: true };
  return null;
}
const same = (x: ClockNote, y: ClockNote): boolean => x.k === y.k && x.id === y.id && x.city === y.city && ((x.a === y.a && x.b === y.b) || ((x.k === 'war' || x.k === 'peace') && x.a === y.b && x.b === y.a));
/** Eigene Erfolge, die ein Zahnrad bringen */
function gear(s: GameState, e: GameEvent): boolean {
  const p = s.player;
  switch (e.type) {
    case 'tech': case 'cityBuilt': return e.country === p;
    case 'wonder': return e.country === p && e.done;
    case 'battle': return e.winner === p;
    case 'cityTaken': return e.by === p;
    case 'judge': return e.how === 'right';
    case 'baron': return e.how === 'foil' || e.how === 'hat';
    default: return false;
  }
}
/** Nach dem Laden des früheren Stands: Notizbuch und Maschine aus der Gegenwart übernehmen. was ist der Stand vor dem Sprung. */
export function clockJump(now: GameState, was: GameState): void {
  const old = was.clock!, p = now.player, k = now.countries[p], jumps = (old.jumps ?? 0) + 1;
  const pool = [...(old.memo ?? []).filter((x) => x.ok === undefined).map(({ ok: _, ...x }) => x), ...(old.log ?? [])].filter((x) => x.day > now.day), seen: ClockNote[] = [];
  for (const x of pool) if (!seen.some((y) => same(x, y) && Math.abs(x.day - y.day) <= CLK_SLACK)) seen.push(x);
  const near = new Set([p, ...now.stats[p].neighbors]), worth = (x: ClockNote): number => (x.me ? 100 : 0) + (near.has(x.a) ? 20 : 0) + (near.has(x.b) ? 20 : 0) + (x.k === 'war' ? 8 : x.k === 'fall' ? 6 : 0) - (x.day - now.day) / 100;
  const memo = [...seen].sort((x, y) => worth(y) - worth(x)).slice(0, CLK_NOTES).sort((x, y) => x.day - y.day);
  const gift = CLK_GIFTS[((now.relSeed ?? 0) + jumps * 2) % CLK_GIFTS.length];
  now.settings = { ...was.settings };
  now.clock = { next: old.next, gears: 0, built: true, last: now.day, jumps, card: 'back', until: now.day + CLK_OPEN, from: was.day, gift, memo };
  if (gift === 'dino') addStab(now, p, CLK_DINO);
  else if (gift === 'paper') k.treasury += income(now) * CLK_PAPER;
  else if (gift === 'twin') k.manpower = Math.max(k.manpower, Math.min(now.stats[p].manpowerCap, k.manpower + now.stats[p].manpowerCap * CLK_TWIN));
  now.events = [{ type: 'clock', how: 'jump' }];
  asking(now);
}
/** Läuft am Ende des Tages, damit auch die Kriege der anderen im Notizbuch stehen */
export function clockStep(s: GameState): void {
  if (!here(s)) { delete s.clock; return; }
  if (!s.clock) { if (s.day < 5) return; s.clock = { next: debut(s, 'clock', Math.max(s.day + 25, CLK_FIRST)), gears: 0 }; }
  const c = s.clock;
  if (c.card && s.day >= c.until!) meetClock(s, c.card === 'meet' ? 'no' : 'ok');
  if (!c.built) {
    if (c.card || s.day < c.next || dire(s) || (s.day < c.next + CLK_PATIENCE && !quiet(s))) return;
    c.card = 'meet'; c.until = s.day + CLK_OPEN;
    asking(s);
    s.events.push({ type: 'clock', how: 'meet' });
    return;
  }
  const news = s.events.map((e) => note(s, e)).filter((x) => x !== null), own = s.events.some((e) => gear(s, e));
  if (news.length) c.log = [...(c.log ?? []), ...news].slice(-CLK_LOG);
  if (c.log?.length && c.log[0].day < s.day - CLK_STEP * (CLK_KEEP + 1)) c.log = c.log.filter((x) => x.day >= s.day - CLK_STEP * (CLK_KEEP + 1));
  for (const m of c.memo ?? []) if (m.ok === undefined) {
    if (news.some((x) => same(x, m)) && Math.abs(s.day - m.day) <= CLK_STEP) { m.ok = true; s.events.push({ type: 'clock', how: 'true' }); }
    else if (s.day > m.day + CLK_SLACK) { m.ok = false; s.events.push({ type: 'clock', how: 'other' }); }
  }
  if (c.memo?.every((m) => m.ok !== undefined) && c.memo.every((m) => s.day > m.day + CLK_STEP)) delete c.memo;
  if (own && c.gears < CLK_NEED && s.day - c.last! >= CLK_GAP) {
    c.gears++; c.last = s.day;
    s.events.push({ type: 'clock', how: c.gears === CLK_NEED ? 'ready' : 'gear' });
  }
}
