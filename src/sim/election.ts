// Wahlen (nur Spieler): Alle vier Jahre stimmt das Land ab. Die Stimmung der vier Kräfte ist die Umfrage, ein Gegenkandidat
// wirbt um die unzufriedenste, und der Spieler hat drei Züge im Wahlkampf. Versprechen werden danach eingefordert (faction.ts).
// Wer verliert, regiert mit Koalition weiter, entlässt seine Regierung oder erkennt das Ergebnis nicht an.

import { DEMANDS, demandDef, FACTION_FX, FACTIONS } from './faction';
import { addStab } from './realm';
import { bump } from './counters';
import { grim } from './pace';
import type { Fx } from './mods';
import { ranking } from './victory';
import type { CampaignAct, FactionId, GameState, LostAct, PlacardTheme } from './types';
import { namesOf } from './units';

export const VOTE_FIRST = 365 * 3, VOTE_EVERY = 365 * 4, CAMPAIGN_DAYS = 75, HOLD_DAYS = 30, CAMPAIGN_MOVES = 3;
export const WEIGHT: Record<FactionId, number> = { people: 0.4, trade: 0.2, army: 0.2, science: 0.2 };
export const FOE_PULL = 12, PROMISE_GAIN = 16, TOUR_GAIN = 3, GIFT_GAIN = 10, FLAG_GAIN = 12, FLAG_THREAT = 5, SMEAR_GAIN = 5, SMEAR_ODDS = 0.6;
export const TOUR_DAYS = 12, GIFT_DAYS_COST = 30, NOISE = 4, STRONG = 57;
export const STRONG_FX: Fx = { income: 0.05, research: 0.05, stab: 5 }, NARROW_FX: Fx = { stab: 2 }, COALITION_COST: Fx = { income: -0.08 };
export const LOST_DAYS = 40, DEFY_STAB = -18, DEFY_THREAT = 10, DEFY_MOOD = -25, RENEW_DAYS = 45, DELAY_STAB = -8;
export const CAMPAIGN: readonly CampaignAct[] = ['tour', 'gifts', 'flag', 'smear'];
const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
function roll(s: GameState, k: number): number {
  let h = Math.imul(s.player + 0x51f1 + k * 977, 0x9e3779b1) ^ Math.imul((s.vote?.on ?? 0) + (s.relSeed ?? 0), 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
export const campaignOn = (s: GameState): boolean => !!s.vote && !s.vote.lost && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const lostOpen = (s: GameState): boolean => !!s.vote?.lost && s.player >= 0 && s.countries[s.player].alive && !s.exile;
/** Zuspruch einer Kraft in Prozent. Vor dem Wahlkampf noch ohne Gegner und Versprechen. */
export function support(s: GameState, f: FactionId): number {
  const x = s.vote, mood = s.factions?.mood[f] ?? 50;
  // Wer nur mäßig zufrieden ist, wählt trotzdem eher das Bekannte
  return clamp(22 + mood * 0.5 - (x?.foe.f === f ? FOE_PULL : 0) + (x?.plus[f] ?? 0) + (x?.all ?? 0), 3, 97);
}
/** Bilanz der letzten Jahre: Gründe mit Punkten auf das Gesamtergebnis. */
export function record(s: GameState): { key: 'rank' | 'income' | 'land' | 'loss' | 'war' | 'debt'; v: number }[] {
  const p = s.player, k = s.countries[p], m = s.voteMark, st = s.stats[p], out: { key: 'rank' | 'income' | 'land' | 'loss' | 'war' | 'debt'; v: number }[] = [];
  if (m) {
    const r = ranking(s).findIndex((x) => x.id === p) + 1;
    if (r !== m.rank) out.push({ key: 'rank', v: Math.round(clamp((m.rank - r) * 0.7, -4, 4)) });
    out.push({ key: 'income', v: Math.round(clamp((st.income / Math.max(0.05, m.income) - 1.08) * 12, -5, 5)) });
    if (st.cells > m.cells * 1.05) out.push({ key: 'land', v: 2 }); else if (st.cells < m.cells * 0.95) out.push({ key: 'loss', v: -6 });
  }
  if ((k.weary ?? 0) > 0.25) out.push({ key: 'war', v: -Math.round(8 * k.weary!) });
  if (k.treasury < 0) out.push({ key: 'debt', v: -3 });
  return out.filter((x) => x.v);
}
/** Umfrage: erwarteter Anteil in Prozent. */
export const poll = (s: GameState): number => clamp(FACTIONS.reduce((n, f) => n + WEIGHT[f] * support(s, f), 0) + record(s).reduce((n, x) => n + x.v, 0), 5, 95);
export const campaignCost = (s: GameState, a: CampaignAct): number => (a === 'tour' ? inc(s) * TOUR_DAYS : a === 'gifts' ? inc(s) * GIFT_DAYS_COST : 0);
export function campaignBlock(s: GameState, a: CampaignAct | 'promise', f?: FactionId): '' | 'done' | 'used' | 'gold' | 'none' {
  const x = s.vote!;
  if (x.used.length >= CAMPAIGN_MOVES) return 'done';
  if (x.used.includes(a)) return 'used';
  if (a === 'promise') return f && promiseFor(s, f) ? '' : 'none';
  return campaignCost(s, a) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '';
}
/** Was eine Kraft als Versprechen hören will. */
export function promiseFor(s: GameState, f: FactionId): { id: string; goal: number } | null {
  const pool = DEMANDS.filter((d) => d.f === f && d.id !== s.factions?.demand?.id && d.when(s, s.player));
  if (!pool.length) return null;
  // Rangfolge je Wahl fest, damit der Wunsch nicht springt, wenn ein anderer kurz nicht passt
  const rank = (d: (typeof pool)[number]) => roll(s, 3 + DEMANDS.indexOf(d)), d = pool.reduce((a, b) => (rank(b) < rank(a) ? b : a));
  return { id: d.id, goal: d.goal(s, s.player) };
}
export function campaign(s: GameState, a: CampaignAct | 'promise' | 'shut' | 'open' | 'delay', f?: FactionId): boolean {
  if (!campaignOn(s)) return false;
  const x = s.vote!, k = s.countries[s.player];
  if (a === 'shut' || a === 'open') { x.shut = a === 'shut'; return true; }
  if (a === 'delay') {
    if (!canDelay(s)) return false;
    addStab(s, s.player, DELAY_STAB); s.voteNext = x.on + 365; delete s.vote; s.delayed = true;
    s.events.push({ type: 'vote', how: 'delay', v: 0 });
    return true;
  }
  if ((a !== 'promise' && !CAMPAIGN.includes(a)) || (a === 'promise' && (!f || !FACTIONS.includes(f))) || campaignBlock(s, a, f)) return false;
  const add = (g: FactionId, v: number) => { x.plus[g] = (x.plus[g] ?? 0) + v; };
  k.treasury -= a === 'promise' ? 0 : campaignCost(s, a);
  if (a === 'promise') { x.promise = { f: f!, ...promiseFor(s, f!)! }; add(f!, PROMISE_GAIN); }
  else if (a === 'tour') x.all += TOUR_GAIN;
  else if (a === 'gifts') add('people', GIFT_GAIN);
  else if (a === 'flag') { add('army', FLAG_GAIN); k.threat = Math.min(100, k.threat + FLAG_THREAT); }
  else { const ok = roll(s, 1) < SMEAR_ODDS; x.all += ok ? SMEAR_GAIN : -SMEAR_GAIN; x.smear = ok ? 'hit' : 'back'; }
  x.used.push(a);
  return true;
}
// ---------- Dein Wahlplakat: nur in der Szene, vor dem ersten Zug ----------
export const PLACARD_THEMES: readonly PlacardTheme[] = ['bread', 'tree', 'gear', 'book', 'boat', 'dog'], PLACARD_POSES = 3, PLACARD_GAIN = [0, 1, 3] as const;
export const placardOpen = (s: GameState): boolean => campaignOn(s) && s.vote!.placard === undefined && !s.vote!.used.length;
/** Drei Hintergründe zur Auswahl */
export const placardOffers = (s: GameState): PlacardTheme[] => PLACARD_THEMES.map((x, i) => [x, roll(s, 20 + i)] as const).sort((a, b) => a[1] - b[1]).slice(0, 3).map((x) => x[0]);
/** Woran die Leute auf der Straße gerade denken */
export const placardWish = (s: GameState): PlacardTheme => placardOffers(s)[Math.floor(roll(s, 31) * 3)];
/** bg null: ohne Plakat. Ein Treffer ist der Wunsch der Leute, der andere ein Spruch, der zum Bild passt */
export function placardVote(s: GameState, bg: PlacardTheme | null, say?: PlacardTheme): boolean {
  if (!placardOpen(s)) return false; const x = s.vote!, l = placardOffers(s); if (bg === null) { x.placard = -1; return true; }
  if (!l.includes(bg) || !say || !l.includes(say)) return false;
  x.placard = (bg === placardWish(s) ? 1 : 0) + (say === bg ? 1 : 0); x.all += PLACARD_GAIN[x.placard]; return true;
}
/** Im Krieg lässt sich die Wahl einmal um ein Jahr verschieben. */
export const canDelay = (s: GameState): boolean => campaignOn(s) && !s.delayed && s.wars.some((w) => w.a === s.player || w.b === s.player);

const mark = (s: GameState) => { const p = s.player; return { rank: ranking(s).findIndex((r) => r.id === p) + 1, income: s.stats[p].income, cells: s.stats[p].cells }; };
function decide(s: GameState): void {
  const x = s.vote!, v = clamp(Math.round((poll(s) + (roll(s, 2) * 2 - 1) * NOISE) * 10) / 10, 3, 97), won = v >= 50;
  s.voteNext = x.on + VOTE_EVERY;
  s.voteMark = mark(s);
  delete s.delayed;
  delete s.mandate;
  if (won) {
    s.mandate = { kind: v >= STRONG ? 'strong' : 'narrow', until: s.voteNext, v };
    addStab(s, s.player, v >= STRONG ? 6 : 2);
    bump(s, 'elections');
    if (x.promise) due(s, x.promise);
    delete s.vote;
  } else { x.lost = { v, until: s.day + LOST_DAYS }; s.asked = s.day; }
  s.events.push({ type: 'vote', how: won ? (v >= STRONG ? 'strong' : 'narrow') : 'lost', v });
}
/** Nach dem Sieg wird das Versprechen fällig; eine offene Forderung tritt dahinter zurück. */
function due(s: GameState, q: { f: FactionId; id: string; goal: number }): void {
  if (s.factions) s.factions.demand = { f: q.f, id: q.id, goal: q.goal, yes: true, until: s.day + demandDef(q.id).days };
}
export const renewCost = (s: GameState): number => inc(s) * RENEW_DAYS;
export function answerLost(s: GameState, a: LostAct): boolean {
  if (!lostOpen(s) || !['coal', 'renew', 'defy'].includes(a)) return false;
  const x = s.vote!, p = s.player, k = s.countries[p], m = s.factions?.mood;
  if (a === 'renew') {
    if (k.treasury < renewCost(s)) return false;
    k.treasury -= renewCost(s);
    if (s.cabinet) { s.cabinet.in = {}; delete s.cabinet.affair; s.cabinet.next = s.day; }
  } else if (a === 'coal') { s.mandate = { kind: 'coal', until: s.voteNext!, v: x.lost!.v, f: x.foe.f, name: x.foe.name }; if (m) m[x.foe.f] = Math.min(100, m[x.foe.f] + 15); }
  else { addStab(s, p, DEFY_STAB); k.threat = Math.min(100, k.threat + DEFY_THREAT); if (m) m.people = Math.max(0, m.people + DEFY_MOOD); }
  delete s.vote;
  s.events.push({ type: 'vote', how: a, v: x.lost!.v });
  return true;
}
export function voteStep(s: GameState): void {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile) return;
  if (!s.voteMark) { s.voteMark = mark(s); s.voteNext ??= Math.max(VOTE_FIRST, s.day + 365); }
  if (s.mandate && s.day > s.mandate.until + 400) delete s.mandate;
  const x = s.vote;
  if (x?.lost) { if (s.day > x.lost.until) answerLost(s, 'coal'); return; }
  if (x) { if (s.day >= x.on) decide(s); return; }
  if (s.day < s.voteNext! - CAMPAIGN_DAYS || !s.factions) return;
  if (grim(s)) { // Steht der Feind im Land, wählt niemand: Monat für Monat verschoben, ohne dass es etwas kostet
    s.voteNext = s.day + CAMPAIGN_DAYS + HOLD_DAYS;
    if (!s.delayed) { s.delayed = true; s.events.push({ type: 'vote', how: 'hold', v: 0 }); }
    return;
  }
  const m = s.factions.mood, f = [...FACTIONS].sort((a, b) => m[a] - m[b] || FACTIONS.indexOf(a) - FACTIONS.indexOf(b))[0], l = namesOf(s.countries[p]);
  s.vote = { on: Math.max(s.voteNext!, s.day + 30), foe: { name: '', f }, plus: {}, all: 0, used: [] };
  s.vote.foe.name = l[Math.floor(roll(s, 0) * l.length)];
  s.asked = s.day;
  s.events.push({ type: 'vote', how: 'start', v: Math.round(poll(s)) });
}
export function mandateFx(s: GameState): Fx[] {
  const m = s.mandate;
  return !m ? [] : m.kind === 'strong' ? [STRONG_FX] : m.kind === 'narrow' ? [NARROW_FX] : [COALITION_COST, FACTION_FX[m.f!].good];
}
