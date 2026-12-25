// Staatenbund: Verbündete schließen sich zusammen. Mitglieder gelten untereinander als Verbündete (diplomacy.ts: allied),
// stehen sich also bei und lassen sich durchmarschieren. Der Zusammenhalt (0…100) wächst mit guten Beziehungen und
// gemeinsamen Mitteln; mit ihm steigt die Stufe und die Wirkung des Schwerpunkts. Bei höchstem Zusammenhalt kann die
// Führungsmacht des Spielers deutlich schwächere Mitglieder friedlich mit ihrem Land vereinigen.

import { absorb } from './actions';
import { power } from './ai-diplomacy';
import { danger } from './ai-economy';
import { styleOf } from './ai-style';
import { bump } from './counters';
import { addRelation, allied, alliesOf, leagueOf, leaveLeague, relation, vassalsOf } from './diplomacy';
import { rand } from './rng';
import { addStab } from './realm';
import { atWar, enemiesOf, rebuildAccessMatrix, updateStats } from './state';
import type { GameState, League, LeagueFocus } from './types';

export const LEAGUE_FOCUS: readonly LeagueFocus[] = ['trade', 'defence', 'science'];
export const LEAGUE_REL = 40; // so gut muss die Beziehung zur Führungsmacht sein
export const LEAGUE_MAX = 6;
export const LEAGUE_COST = 60, INVITE_COST = 20, FUND_COST = 30; // Tage Einkommen
export const FUND_GAIN = 12, FUND_DAYS = 90, INVITE_DAYS = 120, FOCUS_DAYS = 180;
export const TIER_AT = [0, 40, 75];
export const UNION_COH = 75, UNION_REL = 60, UNION_YEARS = 3, UNION_DAYS = 730, UNION_COST = 120, UNION_RATIO = 0.5;
const FOCUS_FEAR = 1.2; // ab dieser Gefahr durch Nachbarn geht Verteidigung vor
const ASK_DAYS = 45, ASK_PAUSE = 730; // Einladung an den Spieler: Bedenkzeit, höchstens alle zwei Jahre
const AI_LEAGUES = 5; // so viele Bünde gibt es höchstens zugleich, damit nicht die ganze Welt aneinanderhängt

export const leagueTier = (l: League): number => TIER_AT.filter((x) => l.coh >= x).length;
const days = (s: GameState, c: number, n: number): number => Math.max(0.05, s.stats[c].income) * n;
export const leagueCost = (s: GameState, c: number, what: 'found' | 'invite' | 'fund'): number => days(s, c, what === 'found' ? LEAGUE_COST : what === 'invite' ? INVITE_COST : FUND_COST);

/** Kann c überhaupt einem Bund angehören? */
const free = (s: GameState, c: number): boolean => { const k = s.countries[c]; return !!k?.alive && k.overlord < 0 && k.neutral === undefined && !leagueOf(s, c); };
/** Verbündete, die bei der Gründung mitmachen würden (ohne den Spieler, wenn ein anderes Land gründet). */
export function founders(s: GameState, c: number): number[] {
  const out: number[] = [];
  for (const a of alliesOf(s, c)) if (a !== s.player && free(s, a) && relation(s, c, a) >= LEAGUE_REL && !out.some((b) => atWar(s, a, b))) out.push(a);
  return out;
}
export type LeagueBlock = '' | 'in' | 'free' | 'allies' | 'gold' | 'wait' | 'lead' | 'full' | 'relation' | 'war' | 'coh' | 'big' | 'young';
export function foundBlock(s: GameState, c: number): LeagueBlock {
  if (!s.cities || leagueOf(s, c)) return 'in';
  if (!free(s, c)) return 'free';
  if (founders(s, c).length < 2) return 'allies';
  return s.countries[c].treasury < leagueCost(s, c, 'found') ? 'gold' : '';
}
export function foundLeague(s: GameState, c: number, focus: LeagueFocus): boolean {
  if (foundBlock(s, c) !== '' || !LEAGUE_FOCUS.includes(focus)) return false;
  s.countries[c].treasury -= leagueCost(s, c, 'found');
  const members = [c, ...founders(s, c)];
  s.alliances = s.alliances.filter((x) => !(members.includes(x.a) && members.includes(x.b))); // geht im Bund auf
  (s.leagues ??= []).push({ members, since: Object.fromEntries(members.map((m) => [m, s.day])), focus, coh: 25 });
  rebuildAccessMatrix(s);
  updateStats(s);
  s.events.push({ type: 'league', phase: 'found', by: c, country: -1 });
  return true;
}

/** Aufnahme: Die Führungsmacht lädt ein, oder der Spieler tritt einem fremden Bund bei (dann who = Führungsmacht). */
export function joinBlock(s: GameState, lead: number, who: number): LeagueBlock {
  const l = leagueOf(s, lead);
  if (!l || l.members[0] !== lead) return 'lead';
  if (leagueOf(s, who)) return 'in';
  if (!free(s, who)) return 'free';
  if (l.members.length >= LEAGUE_MAX) return 'full';
  if (relation(s, lead, who) < LEAGUE_REL) return 'relation';
  if (l.members.some((m) => atWar(s, m, who))) return 'war';
  if ((l.nextInvite ?? 0) > s.day) return 'wait';
  return s.countries[lead].treasury < leagueCost(s, lead, 'invite') && who !== s.player ? 'gold' : '';
}
export function joinLeague(s: GameState, lead: number, who: number): boolean {
  if (joinBlock(s, lead, who) !== '') return false;
  const l = leagueOf(s, lead)!;
  if (who !== s.player) s.countries[lead].treasury -= leagueCost(s, lead, 'invite');
  l.members.push(who);
  l.since[who] = s.day;
  l.nextInvite = s.day + INVITE_DAYS;
  l.coh = Math.max(5, l.coh - 5); // neue Stimmen am Tisch
  s.alliances = s.alliances.filter((x) => !(l.members.includes(x.a) && l.members.includes(x.b)));
  rebuildAccessMatrix(s);
  updateStats(s);
  s.events.push({ type: 'league', phase: 'join', by: lead, country: who });
  return true;
}

/** Je enger der Bund schon ist, desto weniger bringt weiteres Geld. */
export const fundGain = (l: League): number => FUND_GAIN * (1 - l.coh / 130);
export function fundBlock(s: GameState, c: number): LeagueBlock {
  const l = leagueOf(s, c);
  if (!l) return 'in';
  if ((l.nextFund?.[c] ?? 0) > s.day) return 'wait';
  return s.countries[c].treasury < leagueCost(s, c, 'fund') ? 'gold' : '';
}
export function fundLeague(s: GameState, c: number): boolean {
  if (fundBlock(s, c) !== '') return false;
  const l = leagueOf(s, c)!;
  s.countries[c].treasury -= leagueCost(s, c, 'fund');
  (l.nextFund ??= {})[c] = s.day + FUND_DAYS;
  l.coh = Math.min(100, l.coh + fundGain(l));
  for (const m of l.members) if (m !== c) addRelation(s, c, m, 4);
  return true;
}
export function setFocus(s: GameState, c: number, focus: LeagueFocus): boolean {
  const l = leagueOf(s, c);
  if (!l || l.members[0] !== c || l.focus === focus || !LEAGUE_FOCUS.includes(focus) || (l.nextFocus ?? 0) > s.day) return false;
  l.focus = focus;
  l.nextFocus = s.day + FOCUS_DAYS;
  updateStats(s);
  return true;
}
export function quitLeague(s: GameState, c: number): boolean {
  const l = leagueOf(s, c);
  if (!l) return false;
  const rest = l.members.filter((m) => m !== c);
  leaveLeague(s, c);
  for (const m of rest) addRelation(s, c, m, -20);
  updateStats(s);
  return true;
}

export const unionCost = (s: GameState, v: number): number => days(s, v, UNION_COST);
export function unionBlock(s: GameState, c: number, v: number): LeagueBlock {
  const l = leagueOf(s, c);
  if (!l || c === v || l.members[0] !== c || !l.members.includes(v)) return 'lead';
  if (s.day - (l.since[v] ?? s.day) < 365 * UNION_YEARS) return 'young';
  if ((l.nextUnion ?? 0) > s.day) return 'wait';
  if (l.coh < UNION_COH) return 'coh';
  if (relation(s, c, v) < UNION_REL) return 'relation';
  if (power(s, v) > UNION_RATIO * power(s, c) || s.stats[v].cells > UNION_RATIO * s.stats[c].cells || vassalsOf(s, v).length) return 'big';
  if (enemiesOf(s, v).length || enemiesOf(s, c).length) return 'war';
  return s.countries[c].treasury < unionCost(s, v) ? 'gold' : '';
}
/** Friedliche Vereinigung: Das Mitglied geht in der Führungsmacht auf, ohne Bedrohung und ohne Aufstände. */
export function unite(s: GameState, c: number, v: number): boolean {
  if (unionBlock(s, c, v) !== '') return false;
  const l = leagueOf(s, c)!;
  s.countries[c].treasury -= unionCost(s, v);
  l.nextUnion = s.day + UNION_DAYS;
  l.coh = Math.max(0, l.coh - 25); // die übrigen fragen sich, wer als Nächstes dran ist
  absorb(s, c, v);
  addStab(s, c, 5);
  if (c === s.player) bump(s, 'unions');
  s.events.push({ type: 'league', phase: 'union', by: c, country: v });
  return true;
}

/** Einladung eines Bot-Bundes an den Spieler: Antwort. Schweigen ist ein höfliches Nein ohne Folgen. */
export function answerLeague(s: GameState, yes: boolean): boolean {
  const q = s.leagueAsk;
  if (!q) return false;
  delete s.leagueAsk;
  return yes ? joinLeague(s, q.from, s.player) : true;
}

/** Monatlicher Wandel des Zusammenhalts (für Anzeige und Schritt). */
export function cohesionTrend(s: GameState, l: League): number {
  const lead = l.members[0], rest = l.members.slice(1);
  const rel = rest.reduce((n, m) => n + relation(s, lead, m), 0) / Math.max(1, rest.length);
  return 0.5 + Math.max(-2, Math.min(2, (rel - 30) / 25)) - l.coh / 30 - (s.countries[lead].threat >= 40 ? 2 : 0) - 0.15 * Math.max(0, l.members.length - 3);
}
export function leagueStep(s: GameState): void {
  if (s.leagueAsk && (s.leagueAsk.until <= s.day || joinBlock(s, s.leagueAsk.from, s.player) !== '')) delete s.leagueAsk;
  if (s.day % 30 !== 20 || !s.leagues?.length) return;
  for (const l of [...s.leagues]) {
    l.coh = Math.max(0, Math.min(100, l.coh + cohesionTrend(s, l)));
    for (const m of l.members.slice(1)) if (m !== s.player && relation(s, l.members[0], m) < 0) leaveLeague(s, m);
    if (l.coh <= 0 && l.members.length) while (s.leagues.includes(l)) leaveLeague(s, l.members[l.members.length - 1]);
  }
}

/** Welchen Schwerpunkt würde die Führungsmacht `id` wählen? In Gefahr Verteidigung, sonst nach ihrem Spielstil. */
export function wantedFocus(s: GameState, id: number, members: number[]): LeagueFocus {
  const style = styleOf(s, id), fighting = members.filter((m) => enemiesOf(s, m).length > 0).length;
  if (style === 'fortress' || fighting * 2 > members.length || danger(s, id) > FOCUS_FEAR) return 'defence';
  return style === 'trader' || style === 'conqueror' ? 'trade' : 'science'; // Eroberer brauchen Geld für ihr Heer
}

/** KI: selten einen Bund gründen, ihn pflegen und Freunde einladen. */
export function aiLeague(s: GameState, id: number): void {
  if (!s.cities) return;
  const l = leagueOf(s, id);
  if (!l) {
    if ((s.leagues?.length ?? 0) < AI_LEAGUES && enemiesOf(s, id).length === 0 && alliesOf(s, id).length >= 2 && rand(s) < 0.006) foundLeague(s, id, wantedFocus(s, id, [id, ...founders(s, id)]));
    return;
  }
  if (rand(s) < 0.012 && s.countries[id].treasury > days(s, id, 3 * FUND_COST)) fundLeague(s, id);
  if (l.members[0] === id && rand(s) < 0.01) setFocus(s, id, wantedFocus(s, id, l.members));
  // Den Spieler einladen, wenn er in der Nähe liegt und befreundet ist
  const p = s.player;
  if (p >= 0 && l.members[0] === id && !s.leagueAsk && (s.nextLeagueAsk ?? 0) <= s.day && rand(s) < 0.03 && l.members.some((m) => s.stats[m].neighbors.includes(p) || allied(s, m, p)) && joinBlock(s, id, p) === '') {
    s.leagueAsk = { from: id, until: s.day + ASK_DAYS };
    s.nextLeagueAsk = s.day + ASK_PAUSE;
    s.events.push({ type: 'leagueAsk', from: id, to: p });
  }
  if (l.members[0] !== id || l.coh < TIER_AT[1] || rand(s) > 0.02) return;
  const c = s.stats[id].neighbors.find((n) => n !== s.player && joinBlock(s, id, n) === '');
  if (c !== undefined) joinLeague(s, id, c);
}
