// Gipfeltreffen (nur Spieler): Einladen, bis zu drei Runden reden, dann um etwas bitten. Welcher Ton ankommt, hängt am
// Spielstil und an der Lage des Gastes; jeder Ton hat seinen Preis. Wer die Stimmung hebt, darf mehr verlangen.

import { styleOf } from './ai-style';
import { bump } from './counters';
import { addRelation, allied, canAlly, formAlliance, relation } from './diplomacy';
import { addStab } from './realm';
import { atWar, enemiesOf, hasTruce, lacks } from './state';
import type { DoorId, GameState, HelloId, SlipAct, SlipId, SummitAsk, SummitTone, TripId } from './types';
import { namesOf } from './units';

export const SUMMIT_TALKS = 3, SUMMIT_DAYS = 30, SUMMIT_GAP = 300, SUMMIT_COST = 8, SUMMIT_MIN_REL = -60, INVITE_MOOD = 12;
export const GIFT_DAYS = 10, FIRM_THREAT = 4, YIELD_STAB = 4, SECRET_REL = 15;
export const FRIEND_REL = 25, PEACE_YEARS = 3, FUND_DAYS = 40, FUND_SHARE = 0.4, FAIL_REL = 8;
export const TONES: readonly SummitTone[] = ['firm', 'gift', 'yield', 'secret', 'honour'];
export const ASKS: readonly SummitAsk[] = ['friend', 'peace', 'fund', 'ally'];
const NEED: Record<SummitAsk, number> = { friend: 5, peace: 20, fund: 45, ally: 60 };
const TASTE: Record<string, Record<SummitTone, number>> = {
  balanced: { firm: 1, gift: 1, yield: 2, secret: 0, honour: 2 },
  conqueror: { firm: 3, gift: 0, yield: 0, secret: 1, honour: 1 },
  trader: { firm: -1, gift: 3, yield: 1, secret: 0, honour: 1 },
  fortress: { firm: 0, gift: 1, yield: 3, secret: 0, honour: 1 },
  shadow: { firm: 0, gift: 1, yield: 0, secret: 3, honour: 0.5 },
};
/** Pannen am Gipfeltisch: genau eine je Treffen, nach der zweiten Runde. Wie die Reaktion ankommt, hängt am Wesen des Gastes. */
export const SLIPS: readonly SlipId[] = ['coffee', 'mic', 'dark', 'dog', 'words', 'phone', 'wasp', 'cake', 'bird', 'wind', 'button', 'band', 'ducks', 'vacuum', 'hiccup', 'foam'], SLIP_ACTS: readonly SlipAct[] = ['laugh', 'polite', 'bold'], SLIP_ROUND = 2;
const NERVES: Record<string, Record<SlipAct, number>> = {
  balanced: { laugh: 6, polite: 4, bold: -4 },
  conqueror: { laugh: 2, polite: -3, bold: 8 },
  trader: { laugh: 8, polite: 3, bold: -3 },
  fortress: { laugh: -3, polite: 8, bold: 1 },
  shadow: { laugh: 2, polite: 1, bold: 7 },
};
const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
function hash(a: number, b: number): number {
  let h = Math.imul(a + 0x2b91, 0x9e3779b1) ^ Math.imul(b + 0x6d2f, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return (h ^ (h >>> 13)) >>> 0;
}
export const summitCost = (s: GameState): number => inc(s, s.player) * SUMMIT_COST;
export const summitOpen = (s: GameState): boolean => !!s.summit && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Länder mit derselben Namensliste zählen durch, damit nicht zwei Nachbarn einen gleichnamigen Staatschef haben. */
export function summitName(s: GameState, c: number): string {
  const l = namesOf(s.countries[c]); let n = 0;
  for (let i = 0; i < c; i++) if (namesOf(s.countries[i]) === l) n++;
  return l[(hash(l[0].length, s.relSeed ?? 0) + n) % l.length];
}
/** Ist mit diesem Land überhaupt ein Gipfel möglich? */
export function canMeet(s: GameState, c: number): boolean {
  const p = s.player, k = s.countries[p], x = s.countries[c];
  return !!s.cities && p >= 0 && c !== p && !!x?.alive && k.alive && !s.exile && !atWar(s, p, c) && x.overlord < 0 && k.overlord !== c;
}
export function summitBlock(s: GameState, c: number): '' | 'impossible' | 'open' | 'wait' | 'relation' | 'gold' {
  const p = s.player;
  if (!canMeet(s, c)) return 'impossible';
  if (s.summit) return 'open';
  if ((s.summitNext ?? 0) > s.day) return 'wait';
  if (relation(s, p, c) < SUMMIT_MIN_REL) return 'relation';
  return s.countries[p].treasury < summitCost(s) ? 'gold' : '';
}
/** Wie gern hört der Gast diesen Ton? Etwa −3 bis 5. */
export function toneTaste(s: GameState, c: number, x: SummitTone): number {
  const p = s.player, k = s.countries[c];
  let v = TASTE[styleOf(s, c)][x];
  if (x === 'firm') { const r = s.stats[p].armyStrength / Math.max(1, s.stats[c].armyStrength); v += r >= 1.5 ? 1 : r < 0.7 ? -2 : 0; }
  if (x === 'gift' && k.treasury < inc(s, c) * 10) v += 2;
  if (x === 'yield' && s.countries[p].threat >= 30) v += 1;
  if (x === 'secret' && k.rival !== undefined && s.countries[k.rival].alive) v += 1;
  return v;
}
/** Über wen wird geplaudert? Der Rivale des Gastes, sonst der Nachbar, den er am wenigsten mag. */
export function summitThird(s: GameState, c: number): number {
  const ok = (x: number) => x !== s.player && x !== c && !!s.countries[x]?.alive, r = s.countries[c].rival;
  if (r !== undefined && ok(r)) return r;
  let best = -1;
  for (const n of s.stats[c].neighbors) if (ok(n) && (best < 0 || relation(s, c, n) < relation(s, c, best))) best = n;
  return best;
}
/** Was der Gast in dieser Runde am liebsten hören würde. */
export function summitWish(s: GameState): SummitTone {
  const m = s.summit!;
  return m.wishes[Math.min(m.said.length, m.wishes.length - 1)];
}
/** Drei Töne zur Wahl: der gewünschte, der höfliche und ein dritter. */
export function summitTones(s: GameState): SummitTone[] {
  const m = s.summit!, w = summitWish(s), set = new Set<SummitTone>([w, 'honour']);
  const rest = TONES.filter((x) => !set.has(x));
  for (let i = hash(m.with, m.until + m.said.length); set.size < 3; i++) set.add(rest[i % rest.length]);
  return TONES.filter((x) => set.has(x));
}
export const toneCost = (s: GameState, x: SummitTone): number => (x === 'gift' ? inc(s, s.player) * GIFT_DAYS : 0);
export const toneBlock = (s: GameState, x: SummitTone): '' | 'gold' | 'nobody' => (lacks(s, s.player, toneCost(s, x)) ? 'gold' : x === 'secret' && summitThird(s, s.summit!.with) < 0 ? 'nobody' : '');
export function summitInvite(s: GameState, c: number): boolean {
  if (summitBlock(s, c) !== '') return false;
  s.countries[s.player].treasury -= summitCost(s);
  s.summitNext = s.day + SUMMIT_GAP;
  openSummit(s, c, 0);
  return true;
}
/** Das Gespräch beginnt. Wer selbst eingeladen hat, kommt besser gelaunt (bonus). */
export function openSummit(s: GameState, c: number, bonus: number, away = false): void {
  const wishes = TONES.filter((x) => x !== 'secret' || summitThird(s, c) >= 0).sort((a, b) => toneTaste(s, c, b) - toneTaste(s, c, a)).slice(0, SUMMIT_TALKS);
  s.summit = { with: c, mood: Math.round(clamp(5 + relation(s, s.player, c) / 4, -10, 25)) + bonus, said: [], wishes, until: s.day + SUMMIT_DAYS };
  if (away) { const seen = s.hellos ?? [], open = HELLOS.filter((q) => !seen.includes(q)), hello = (open.length ? open : HELLOS)[hash(c + 53, s.day) % (open.length || HELLOS.length)]; s.summit.away = true; s.summit.hello = hello; s.hellos = [...(open.length ? seen : []), hello]; }
  s.asked = s.summitSeen = s.day;
  s.events.push({ type: 'summit', how: 'start', on: c });
}
export function summitSay(s: GameState, x: SummitTone): boolean {
  if (!summitOpen(s)) return false;
  const m = s.summit!, p = s.player, k = s.countries[p];
  if (m.door || m.said.length >= SUMMIT_TALKS || !summitTones(s).includes(x) || toneBlock(s, x) !== '') return false;
  const wish = summitWish(s) === x, gain = Math.round(clamp(toneTaste(s, m.with, x) * 7 + (wish ? 8 : 0), -10, 32) * (m.said.includes(x) ? 0.5 : 1));
  if (x === 'gift') { const v = toneCost(s, x); k.treasury -= v; s.countries[m.with].treasury += v; }
  if (x === 'firm') k.threat = Math.min(100, k.threat + FIRM_THREAT);
  if (x === 'yield') addStab(s, p, -YIELD_STAB);
  if (x === 'secret') addRelation(s, p, summitThird(s, m.with), -SECRET_REL);
  m.said.push(x);
  m.mood += gain;
  m.last = gain;
  if (m.said.length === SLIP_ROUND && !m.slip) { // erst alle Pannen einmal, dann von vorn
    let open = SLIPS.filter((q) => !s.slips?.includes(q)); if (!open.length) { s.slips = s.slips!.slice(-2); open = SLIPS.filter((q) => !s.slips!.includes(q)); }
    m.slip = open[hash(m.with + 31, m.until) % open.length]; (s.slips ??= []).push(m.slip);
  }
  return true;
}
/** Wartet gerade eine Panne auf deine Reaktion? */
export const slipOpen = (s: GameState): boolean => !!s.summit?.slip && s.summit.calm === undefined && !s.summit.door;
export function summitSlip(s: GameState, x: SlipAct): boolean {
  if (!summitOpen(s) || !slipOpen(s) || !SLIP_ACTS.includes(x)) return false;
  const m = s.summit!, gain = NERVES[styleOf(s, m.with)][x];
  m.calm = x; m.mood += gain; m.last = gain;
  return true;
}
// ---------- Empfang beim Staatsbesuch ----------
export const HELLOS: readonly HelloId[] = ['dish', 'dance', 'hat', 'goat', 'choir', 'gong', 'guard', 'tree', 'robot', 'statue', 'camel', 'carpet', 'pillow', 'snail'];
export const helloOpen = (s: GameState): boolean => !!s.summit?.hello && s.summit.hi === undefined && !s.summit.said.length;
export function summitHello(s: GameState, x: SlipAct): boolean {
  if (!summitOpen(s) || !helloOpen(s) || !SLIP_ACTS.includes(x)) return false;
  const m = s.summit!; m.hi = x; m.last = NERVES[styleOf(s, m.with)][x]; m.mood += m.last; return true;
}
// ---------- Händedruck vor den Kameras ----------
export const GRIP_GAIN = [-4, 3, 8] as const;
/** Wie fest mag es der Gast? 0 sanft bis 1 fest */
export const gripAim = (style: string): number => (style === 'conqueror' ? 5 / 6 : style === 'fortress' || style === 'shadow' ? 1 / 6 : 0.5);
export const gripHit = (style: string, v: number): 0 | 1 | 2 => { const d = Math.abs(v - gripAim(style)); return d <= 0.17 ? 2 : d <= 0.3 ? 1 : 0; };
export const gripOpen = (s: GameState): boolean => !!s.summit && s.summit.grip === undefined && !s.summit.said.length;
export function summitGrip(s: GameState, v: number): boolean {
  if (!summitOpen(s) || !gripOpen(s) || !(v === -1 || (v >= 0 && v <= 1))) return false;
  const m = s.summit!; m.grip = v; if (v >= 0) { m.last = GRIP_GAIN[gripHit(styleOf(s, m.with), v)]; m.mood += m.last; } return true;
}
// ---------- Der gemeinsame Abend, nach der letzten Runde ----------
export const TRIPS: readonly TripId[] = ['lake', 'cook', 'bowl', 'opera', 'stars', 'train', 'karaoke', 'wheel', 'clay', 'sled', 'sauna', 'cinema', 'camp', 'maze'], TRIP_GOOD = 12, TRIP_BAD = 3;
/** Drei Vorschläge; einen davon wünscht sich der Gast insgeheim (want). */
export function tripPlan(s: GameState): { want: TripId; ids: TripId[] } {
  const m = s.summit!, open = TRIPS.filter((q) => !s.trips?.includes(q)), pool = open.length ? open : TRIPS, want = pool[hash(m.with + 77, m.until) % pool.length], rest = TRIPS.filter((q) => q !== want), a = hash(m.until, m.with + 5), i = a % rest.length, j = (i + 1 + ((a >>> 8) % (rest.length - 1))) % rest.length, ids = [rest[i], rest[j]];
  ids.splice((a >>> 16) % 3, 0, want); return { want, ids };
}
export const tripOpen = (s: GameState): boolean => !!s.summit && s.summit.said.length >= SUMMIT_TALKS && !slipOpen(s) && s.summit.trip === undefined && !s.summit.door;
export function summitTrip(s: GameState, id: TripId | 'home'): boolean {
  if (!summitOpen(s) || !tripOpen(s)) return false;
  const m = s.summit!; if (id === 'home') { m.trip = id; return true; }
  const { want, ids } = tripPlan(s); if (!ids.includes(id)) return false;
  m.last = id === want ? TRIP_GOOD : TRIP_BAD; m.mood += m.last; m.trip = id; const was = s.trips ?? []; s.trips = [...(was.length >= TRIPS.length ? [] : was), want]; return true;
}
export const askFund = (s: GameState): number => Math.min(Math.max(0, s.countries[s.summit!.with].treasury) * FUND_SHARE, inc(s, s.player) * FUND_DAYS);
export function askOk(s: GameState, a: SummitAsk): boolean {
  const c = s.summit!.with, p = s.player;
  if (a === 'peace') return !hasTruce(s, p, c) && !allied(s, p, c);
  if (a === 'fund') return askFund(s) >= inc(s, p) * 3;
  // Mitten im Krieg lässt sich niemand in ein Bündnis ziehen
  return a === 'friend' || (canAlly(s, p, c) && !enemiesOf(s, p).length);
}
export function askChance(s: GameState, a: SummitAsk): number {
  const m = s.summit!, big = a === 'ally' ? clamp(10 * Math.log2((s.stats[m.with].armyStrength + 1) / (s.stats[s.player].armyStrength + 1)), -10, 25) : 0;
  return clamp(0.5 + (m.mood - NEED[a] - big) / 60, 0.05, 0.95);
}
export function summitAsk(s: GameState, a: SummitAsk): boolean {
  if (!summitOpen(s) || doorOpen(s) || !ASKS.includes(a) || !askOk(s, a)) return false;
  const m = s.summit!, c = m.with, ok = (hash(m.until * 7 + c, m.mood + ASKS.indexOf(a) * 131) % 1000) / 1000 < askChance(s, a);
  if (!ok && askChance(s, a) >= DOOR_MIN) { m.door = a; s.doorNth = (s.doorNth ?? -1) + 1; return true; } // Ganz aussichtslos war es nicht: Der Gast wird an der Tür noch einmal aufgehalten
  return settle(s, a, ok);
}
// ---------- Zweiter Anlauf an der Tür ----------
export const DOORS: readonly DoorId[] = ['rain', 'hat', 'car', 'lift', 'spin'], DOOR_MIN = 0.15, DOOR_GOOD = 4;
export const doorOpen = (s: GameState): boolean => !!s.summit?.door;
export const doorId = (s: GameState): DoorId => DOORS[((s.relSeed ?? 0) + (s.doorNth ?? 0)) % DOORS.length];
/** Trifft die Geste das Wesen des Gastes (wie bei der Panne am Tisch), wird aus dem Nein ein Ja */
export function summitDoor(s: GameState, x: SlipAct): boolean {
  if (!summitOpen(s) || !doorOpen(s) || !SLIP_ACTS.includes(x)) return false;
  const a = s.summit!.door!; return settle(s, a, askOk(s, a) && NERVES[styleOf(s, s.summit!.with)][x] >= DOOR_GOOD);
}
/** Das Treffen endet mit einer Zusage oder einer Absage */
function settle(s: GameState, a: SummitAsk, ok: boolean): boolean {
  const p = s.player, c = s.summit!.with;
  if (!ok) addRelation(s, p, c, -FAIL_REL);
  else if (a === 'friend') addRelation(s, p, c, FRIEND_REL);
  else if (a === 'peace') s.truces.push({ a: p, b: c, until: s.day + 365 * PEACE_YEARS });
  else if (a === 'fund') { const v = askFund(s); s.countries[c].treasury -= v; s.countries[p].treasury += v; }
  else formAlliance(s, p, c);
  if (ok && a !== 'friend') bump(s, 'summits');
  delete s.summit;
  s.events.push({ type: 'summit', how: ok ? a : 'fail', on: c });
  return true;
}
export function summitLeave(s: GameState): boolean {
  if (!s.summit) return false;
  if (s.summit.door) return settle(s, s.summit.door, false);
  s.events.push({ type: 'summit', how: 'leave', on: s.summit.with });
  delete s.summit;
  return true;
}
export function summitStep(s: GameState): void {
  const m = s.summit;
  if (m && (!summitOpen(s) || !s.countries[m.with].alive || atWar(s, s.player, m.with))) delete s.summit;
  else if (m && s.day > m.until) summitLeave(s);
}
