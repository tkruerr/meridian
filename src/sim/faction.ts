// Kräfte im Land (nur Spieler): Militär, Wirtschaft, Volk und Wissenschaft beurteilen die Politik. Zufriedene Kräfte
// helfen, verärgerte schaden, und alle zusammen lassen sich kaum zufriedenstellen. Etwa einmal im Jahr stellt eine
// von ihnen eine Forderung: zusagen und liefern, zusagen und brechen oder gleich ablehnen.
// Auswahl ohne Zufallsstrom der Simulation, damit KI und Kriege unverändert bleiben.

import { labOffer, treeDone } from './lab';
import { buildBlock, citiesOf } from './cities';
import { counter } from './counters';
import { alliesOf } from './diplomacy';
import type { Fx } from './mods';
import { first, grim, dire, quiet } from './pace';
import type { ChatAct, ChatForm, BuildingId, FactionId, GameState } from './types';
import { WONDERS } from './mods';
import { wonderBlock } from './wonders';

export const FACTIONS: readonly FactionId[] = ['army', 'trade', 'people', 'science'];
export const HAPPY = 70, ANGRY = 30, FACTION_STEP = 10;
export const FACTION_FX: Record<FactionId, { good: Fx; bad: Fx }> = {
  army: { good: { dmg: 0.06, def: 0.04 }, bad: { dmg: -0.06, upkeep: 0.05 } },
  trade: { good: { income: 0.05, trade: 0.1 }, bad: { income: -0.05 } },
  people: { good: { stab: 6, manpower: 0.08 }, bad: { stab: -6, manpower: -0.08 } },
  science: { good: { research: 0.12 }, bad: { research: -0.1 } },
};
/** Wer sich übergangen fühlt, wenn eine Kraft eine Zusage bekommt. */
export const RIVAL: Record<FactionId, FactionId> = { army: 'people', people: 'trade', trade: 'science', science: 'army' };
export const DEMAND_ANSWER = 45, DEMAND_FIRST = 72, DEMAND_PAUSE = 60;
export const KEEP = 25, BREAK = -25, REFUSE = -10, ENVY = -6, KEEP_GOLD = 12, BREAK_STAB = 3;
/** Vorschuss: weniger Gold als am Ende, dafür sofort. Wer dann sein Wort bricht, zahlt mehr zurück, als er bekam. */
export const ADVANCE_SHARE = 2 / 3, ADVANCE_BACK = 1.5;

const inWar = (s: GameState, p: number) => s.wars.some((w) => w.a === p || w.b === p);
const levels = (s: GameState, p: number, b: BuildingId) => (s.cities ?? []).reduce((n, x) => n + (s.owner[x.cell] === p ? x.b[b] ?? 0 : 0), 0);
const pacts = (s: GameState, p: number) => (s.trades ?? []).filter((t) => t.r < 0 && (t.a === p || t.b === p)).length;

/** Steht irgendwo ein Ausbau offen, auch wenn gerade Gold oder ein freier Bauplatz fehlt? */
const room = (s: GameState, p: number, b: BuildingId): boolean => citiesOf(s, p).some((i) => ['', 'gold', 'slots', 'busy'].includes(buildBlock(s, p, i, b)));
/** So viele Tageseinnahmen liegen in der Kasse. */
const reserve = (s: GameState, p: number): number => Math.max(0, Math.floor(s.countries[p].treasury / Math.max(0.05, s.stats[p].income)));
/** Fertige Weltwunder und die laufende Baustelle. */
const works = (s: GameState, p: number): number => (s.countries[p].wonders?.length ?? 0) + (s.countries[p].wonder ? 1 : 0);
export const RESERVE = 60, WINS = 3, PAST = 5;

/** Zielwert der Stimmung mit Begründungen; die Stimmung wandert langsam dorthin. */
export function factionTarget(s: GameState, f: FactionId): { value: number; parts: { key: string; v: number }[] } {
  const p = s.player, k = s.countries[p], st = s.stats[p], war = inWar(s, p), course = k.course ?? 'balance', tax = k.tax ?? 0, draft = k.draft ?? 0;
  const parts: { key: string; v: number }[] = [];
  const add = (key: string, v: number) => { v = Math.round(v); if (v) parts.push({ key, v }); };
  const n = Math.max(1, st.cityCount ?? 1) * 3;
  if (f === 'army') {
    add('courseMilitary', course === 'military' ? 18 : 0);
    add('courseWelfare', course === 'welfare' ? -8 : 0);
    add('budget', Math.max(-15, Math.min(15, ((st.upkeep / Math.max(0.05, st.income)) - 0.5) * 40)));
    add('barracks', (15 * levels(s, p, 'barracks')) / n);
    add('draft', 8 * draft);
    add('neutral', k.neutral !== undefined ? -15 : 0);
  } else if (f === 'trade') {
    add('tax', -16 * tax);
    add('courseTrade', course === 'trade' ? 15 : course === 'isolation' ? -18 : 0);
    add('pacts', Math.min(16, 5 * pacts(s, p)));
    add('factories', (15 * levels(s, p, 'factory')) / n);
    add('war', war ? -10 : 0);
    add('debt', k.treasury < 0 ? -15 : 0);
  } else if (f === 'people') {
    add('stab', ((k.stab ?? 60) - 60) * 0.6);
    add('tax', -10 * tax);
    add('draft', -8 * draft);
    add('courseWelfare', course === 'welfare' ? 12 : 0);
    add('weary', -40 * (k.weary ?? 0));
    add('peace', war ? 0 : 6);
  } else {
    add('courseScience', course === 'science' ? 15 : 0);
    add('research', [-6, 8, 18][k.resBudget ?? 0]);
    add('universities', (22 * levels(s, p, 'university')) / n);
    add('idle', k.research || (treeDone(s, p) && !labOffer(s, p).length) ? 0 : -10);
    add('courseMilitary', course === 'military' ? -8 : 0);
  }
  return { value: Math.max(0, Math.min(100, 50 + parts.reduce((a, x) => a + x.v, 0))), parts };
}

interface Def { f: FactionId; id: string; days: number; when: (s: GameState, p: number) => boolean; goal: (s: GameState, p: number) => number; now: (s: GameState, p: number) => number; /** erst am Ende der Frist geprüft */ end?: boolean }
export const DEMANDS: readonly Def[] = [
  { f: 'army', id: 'armies', days: 240, when: () => true, goal: (s, p) => s.stats[p].armies + Math.max(1, Math.round(s.stats[p].armies * 0.2)), now: (s, p) => s.stats[p].armies },
  { f: 'army', id: 'barracks', days: 300, when: (s, p) => levels(s, p, 'barracks') < 3 * (s.stats[p].cityCount ?? 0), goal: (s, p) => levels(s, p, 'barracks') + 1, now: (s, p) => levels(s, p, 'barracks') },
  { f: 'army', id: 'general', days: 200, when: (s, p) => s.armies.some((a) => a.owner === p && !a.gen), goal: (s) => counter(s, 'generals') + 1, now: (s) => counter(s, 'generals') },
  { f: 'army', id: 'fort', days: 300, when: (s, p) => room(s, p, 'fort'), goal: (s, p) => levels(s, p, 'fort') + 1, now: (s, p) => levels(s, p, 'fort') },
  { f: 'army', id: 'wins', days: 200, when: inWar, goal: (s) => counter(s, 'battles') + WINS, now: (s, p) => (inWar(s, p) ? counter(s, 'battles') : Infinity) },
  { f: 'trade', id: 'pact', days: 240, when: (s, p) => pacts(s, p) < 4, goal: (s, p) => pacts(s, p) + 1, now: pacts },
  { f: 'trade', id: 'factory', days: 300, when: (s, p) => levels(s, p, 'factory') < 3 * (s.stats[p].cityCount ?? 0), goal: (s, p) => levels(s, p, 'factory') + 1, now: (s, p) => levels(s, p, 'factory') },
  { f: 'trade', id: 'lowtax', days: 240, end: true, when: (s, p) => (s.countries[p].tax ?? 0) >= 0, goal: (s, p) => 1 - (s.countries[p].tax ?? 0), now: (s, p) => -(s.countries[p].tax ?? 0) },
  { f: 'trade', id: 'port', days: 300, when: (s, p) => room(s, p, 'port'), goal: (s, p) => levels(s, p, 'port') + 1, now: (s, p) => levels(s, p, 'port') },
  { f: 'trade', id: 'reserve', days: 240, end: true, when: (s, p) => !inWar(s, p) && reserve(s, p) < RESERVE, goal: () => RESERVE, now: reserve },
  { f: 'people', id: 'peace', days: 300, end: true, when: inWar, goal: () => 1, now: (s, p) => (inWar(s, p) ? 0 : 1) },
  { f: 'people', id: 'nowar', days: 365, when: (s, p) => !inWar(s, p) && s.day > 300, goal: () => 1, now: () => 0, end: true },
  { f: 'people', id: 'stab', days: 300, when: (s, p) => (s.countries[p].stab ?? 60) < 75, goal: (s, p) => Math.round(Math.min(80, (s.countries[p].stab ?? 60) + 8)), now: (s, p) => s.countries[p].stab ?? 60 },
  { f: 'people', id: 'ally', days: 300, when: (s, p) => alliesOf(s, p).length < 2, goal: (s, p) => alliesOf(s, p).length + 1, now: (s, p) => alliesOf(s, p).length },
  { f: 'science', id: 'wonder', days: 360, when: (s, p) => !s.countries[p].wonder && WONDERS.some((w) => ['', 'gold'].includes(wonderBlock(s, p, w.id))), goal: (s, p) => works(s, p) + 1, now: works },
  { f: 'science', id: 'tech', days: 480, when: (s, p) => (s.countries[p].techs?.length ?? 0) < 28, goal: (s, p) => (s.countries[p].techs?.length ?? 0) + 2, now: (s, p) => s.countries[p].techs?.length ?? 0 },
  { f: 'science', id: 'university', days: 300, when: (s, p) => levels(s, p, 'university') < 3 * (s.stats[p].cityCount ?? 0), goal: (s, p) => levels(s, p, 'university') + 1, now: (s, p) => levels(s, p, 'university') },
  { f: 'science', id: 'budget', days: 240, end: true, when: (s, p) => (s.countries[p].resBudget ?? 0) < 2, goal: (s, p) => (s.countries[p].resBudget ?? 0) + 1, now: (s, p) => s.countries[p].resBudget ?? 0 },
];
export const demandDef = (id: string): Def => DEMANDS.find((d) => d.id === id)!;
/** Fortschritt der laufenden Forderung. */
export function demandState(s: GameState): { have: number; goal: number } | null {
  const d = s.factions?.demand;
  return d ? { have: Math.min(d.goal, demandDef(d.id).now(s, s.player)), goal: d.goal } : null;
}
export const demandGold = (s: GameState): number => Math.max(1, s.stats[s.player].income) * KEEP_GOLD * (s.factions?.demand?.chat ? 1 + CHAT_GOLD : 1);
export const advanceGold = (s: GameState): number => demandGold(s) * ADVANCE_SHARE;
export function factionFx(s: GameState): Fx[] {
  const m = s.factions?.mood;
  return m ? FACTIONS.flatMap((f) => (m[f] >= HAPPY ? [FACTION_FX[f].good] : m[f] <= ANGRY ? [FACTION_FX[f].bad] : [])) : [];
}

// ---------- Plauderei vor der Forderung: nur in der Szene ----------
export const CHAT_GOLD = 0.4, CHAT_MOOD = [-3, 5] as const;
export const CHAT_FORMS: readonly ChatForm[] = ['hum', 'rush', 'cold', 'party', 'bags', 'tired'], CHAT_ACTS: readonly ChatAct[] = ['joke', 'quick', 'tea'];
export const chatOpen = (s: GameState): boolean => { const d = s.factions?.demand; return !!d && !d.yes && d.chat === undefined; };
export const chatForm = (s: GameState): ChatForm => CHAT_FORMS[Math.floor(mix(Math.floor(s.factions!.demand!.until) * 5 + 3, s.player + 17 + (s.relSeed ?? 0)) * CHAT_FORMS.length)];
export const chatWish = (x: ChatForm): ChatAct => CHAT_ACTS[CHAT_FORMS.indexOf(x) % 3];
export function chatDemand(s: GameState, c: number, act: ChatAct): boolean {
  if (c !== s.player || !chatOpen(s) || !CHAT_ACTS.includes(act)) return false;
  const d = s.factions!.demand!, hit = act === chatWish(chatForm(s)) ? 1 : 0; d.chat = hit; shift(s, d.f, CHAT_MOOD[hit]); return true;
}
function shift(s: GameState, f: FactionId, d: number): void {
  const m = s.factions!.mood;
  m[f] = Math.max(0, Math.min(100, m[f] + d));
}
function close(s: GameState, how: 'kept' | 'broken' | 'refused'): void {
  const x = s.factions!, d = x.demand!, k = s.countries[s.player];
  shift(s, d.f, how === 'kept' ? KEEP : how === 'broken' ? BREAK : REFUSE);
  const gold = how === 'kept' && !d.paid ? demandGold(s) : how === 'broken' && d.paid ? -d.paid * ADVANCE_BACK : 0;
  k.treasury += gold;
  if (how === 'broken') k.stab = Math.max(0, (k.stab ?? 60) - BREAK_STAB);
  s.events.push({ type: 'demand', f: d.f, id: d.id, how, gold, ...(d.paid ? { paid: d.paid } : {}) });
  x.last = d.id;
  x.past = [...(x.past ?? []), d.id].slice(-PAST);
  delete x.demand;
  x.next = s.day + DEMAND_PAUSE;
}
/** Antwort des Spielers auf eine Forderung. */
export function answerDemand(s: GameState, c: number, yes: boolean, advance = false): boolean {
  const d = s.factions?.demand;
  if (c !== s.player || !d || d.yes) return false;
  if (!yes) { close(s, 'refused'); return true; }
  d.yes = true;
  d.until = s.day + demandDef(d.id).days;
  shift(s, RIVAL[d.f], ENVY);
  if (advance) {
    d.paid = advanceGold(s); s.countries[c].treasury += d.paid;
    s.events.push({ type: 'demand', f: d.f, id: d.id, how: 'advance', gold: d.paid });
  }
  return true;
}

function mix(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function factionStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p]?.alive) return;
  const x = (s.factions ??= { mood: { army: 50, trade: 50, people: 50, science: 50 }, next: s.day + first(s, DEMAND_FIRST, 813, 22, 55) });
  if (s.day % FACTION_STEP === 0) for (const f of FACTIONS) {
    const t = factionTarget(s, f).value, v = x.mood[f];
    x.mood[f] = v < t ? Math.min(t, v + 1) : Math.max(t, v - 1);
  }
  const d = x.demand;
  if (d) {
    const def = demandDef(d.id);
    if (d.id === 'nowar' && d.yes && inWar(s, p)) close(s, 'broken');
    else if (d.yes && !def.end && def.now(s, p) >= d.goal) close(s, 'kept');
    else if (s.day >= d.until) close(s, !d.yes ? 'refused' : d.id === 'nowar' || def.now(s, p) >= d.goal ? 'kept' : 'broken');
    return;
  }
  if (s.day < x.next || dire(s) || !quiet(s)) return;
  // Unzufriedene melden sich eher zu Wort
  // Was zuletzt schon dran war, kommt erst wieder, wenn nichts Neues passt
  const bad = grim(s); // steht der Feind im Land, geht es nur noch ums Überleben
  const open = DEMANDS.filter((q) => q.id !== x.last && (!bad || q.f === 'army' || q.id === 'peace') && q.when(s, p)), fresh = open.filter((q) => !x.past?.includes(q.id)), pool = fresh.length ? fresh : open, w = pool.map((q) => 110 - x.mood[q.f]);
  let r = mix(s.day * 17 + 5, p + 91 + (s.relSeed ?? 0)) * w.reduce((a, b) => a + b, 0), i = 0;
  while (i < pool.length - 1 && (r -= w[i]) > 0) i++;
  if (!pool.length) { x.next = s.day + 30; return; }
  x.demand = { f: pool[i].f, id: pool[i].id, goal: pool[i].goal(s, p), until: s.day + DEMAND_ANSWER };
  s.events.push({ type: 'demand', f: pool[i].f, id: pool[i].id, how: 'new', gold: 0 });
}
