// Die Tipprunde (nur Spieler): Mara, Emil und Otto tippen mit dem Spieler um die Wette, was in der Welt als Nächstes geschieht. Wer richtig
// liegt, bekommt einen Punkt und einen dazu für jeden, der danebenlag. Nach sechs Fragen gibt es einen Pokal. Nachhelfen ist erlaubt. Ohne Zufallsstrom.

import { combatTech, warScore } from './actions';
import { bump } from './counters';
import { addRelation } from './diplomacy';
import { ideaNeighbors } from './ideas';
import { asking, dire, quiet } from './pace';
import { addStab } from './realm';
import { findWar } from './state';
import type { GameState, OracleKind, OracleQ, OracleTip, War } from './types';

export const ORACLE_FIRST = 95, ORACLE_GAP = 38, ORACLE_DAYS = 60, ORACLE_ASK = 20, ORACLE_SEASON = 6, ORACLE_REST = 150, ORACLE_END = 40, ORACLE_OPEN = 2;
export const ORACLE_WISH = { mara: 6, emil: 15, otto: 0.1 } as const, ORACLE_LAUGH = 2;
export type OracleWho = keyof typeof ORACLE_WISH;
export const ORACLE_WHO: readonly OracleWho[] = ['mara', 'emil', 'otto'];
export const ORACLE_TIPS: Record<OracleKind, readonly OracleTip[]> = { war: ['a', 'b', 'peace'], city: ['yes', 'no'], rich: ['a', 'b'], news: ['yes', 'no'], climb: ['yes', 'no'] };

function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 7919, 0x9e3779b1) ^ Math.imul((s.oracle?.n ?? 0) + 17, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
const might = (s: GameState, c: number): number => s.stats[c].armyStrength * combatTech(s, c), inc = (s: GameState, c: number): number => Math.max(0.01, s.stats[c].income);
export const oracleRank = (s: GameState): number => s.countries.filter((k) => k.alive && s.stats[k.id].income > s.stats[s.player].income).length + 1;
/** Die Frage, auf die der Spieler noch antworten kann */
export const oracleAsk = (s: GameState): OracleQ | null => (here(s) ? s.oracle?.q.find((q) => q.me === undefined && s.day < q.ask) ?? null : null);
export const oracleOpen = (s: GameState): boolean => !!oracleAsk(s);
export const oracleDone = (s: GameState): boolean => here(s) && s.oracle?.end !== undefined;
/** Punkte in der Reihenfolge Spieler, Mara, Emil, Otto. Bei Gleichstand gewinnt der Spieler. */
export const oracleBest = (s: GameState): 'me' | OracleWho => { const p = s.oracle!.pts, i = p.indexOf(Math.max(...p)); return i ? ORACLE_WHO[i - 1] : 'me'; };

/** Kriege ohne den Spieler, der spannendste zuerst */
const duels = (s: GameState) => s.wars.filter((w) => w.a !== s.player && w.b !== s.player && w.help === undefined && s.day - w.start >= 10 && s.countries[w.a].alive && s.countries[w.b].alive && Math.min(s.stats[w.a].cells, s.stats[w.b].cells) >= 12 && !s.oracle!.q.some((q) => q.a === w.a && q.b === w.b))
  .map((w) => ({ w, f: Math.log(Math.max(1, might(s, w.a)) / Math.max(1, might(s, w.b))) }));
function make(s: GameState, kind: OracleKind): Omit<OracleQ, 'due' | 'ask' | 'tips'> | null {
  const p = s.player;
  if (kind === 'war') { const x = duels(s).filter((d) => Math.abs(d.f) < 1).sort((a, b) => Math.abs(a.f) - Math.abs(b.f))[0]; return x ? { kind, a: x.w.a, b: x.w.b } : null; }
  if (kind === 'city') {
    // Der Stärkere rückt schon vor: Je mehr er vom Land des anderen hält, desto offener ist die Frage
    const ahead = ({ w, f }: { w: War; f: number }): number => (f > 0 ? w.takenA / s.stats[w.b].cells : w.takenB / s.stats[w.a].cells);
    const x = duels(s).filter((d) => Math.abs(d.f) >= 0.35 && ahead(d) > 0.15).sort((a, b) => ahead(b) - ahead(a))[0]; if (!x) return null;
    const [a, b] = x.f > 0 ? [x.w.a, x.w.b] : [x.w.b, x.w.a], cell = s.countries[b].capital;
    return s.owner[cell] === b ? { kind, a, b, cell } : null;
  }
  if (kind === 'rich') {
    // Zwei Länder, die fast gleich reich sind, am liebsten aus der Nachbarschaft
    const l = s.countries.filter((k) => k.alive && k.id !== p && k.continent === s.countries[p].continent).sort((a, b) => inc(s, b.id) - inc(s, a.id) || a.id - b.id).slice(0, 14).map((k) => k.id); let best: [number, number] | null = null, gap = 0.12;
    for (let i = 1; i < l.length; i++) { const g = inc(s, l[i - 1]) / inc(s, l[i]) - 1 + odd(s, i + 40) * 0.05; if (g < gap) { gap = g; best = [l[i - 1], l[i]]; } }
    return best && { kind, a: best[0], b: best[1] };
  }
  // Wo es seit Monaten ruhig ist, wäre die Frage nach dem nächsten Krieg langweilig
  if (kind === 'news' && !s.wars.some((w) => s.day - w.start < 90 && [w.a, w.b].some((c) => s.countries[c].continent === s.countries[p].continent))) return null;
  return kind === 'climb' ? (oracleRank(s) > 1 ? { kind, n: oracleRank(s) } : null) : { kind, n: 0 };
}
/** So tippen die drei: Otto glaubt an Soldaten, Emil an Gold, Mara an das Gute. */
export function oracleTips(s: GameState, q: Omit<OracleQ, 'due' | 'ask' | 'tips'>): [OracleTip, OracleTip, OracleTip] {
  const p = s.player, { a = p, b = p } = q, strong: OracleTip = might(s, a) >= might(s, b) ? 'a' : 'b', rich: OracleTip = inc(s, a) >= inc(s, b) ? 'a' : 'b', calm = (c: number): number => s.countries[c].stab ?? 60;
  if (q.kind === 'war') { const w = findWar(s, a, b), tired = (s.countries[a].weary ?? 0) + (s.countries[b].weary ?? 0) > 0.15 || (w ? s.day - w.start > 45 : false); return [tired ? 'peace' : 'b', rich, strong]; }
  if (q.kind === 'city') return ['no', inc(s, a) > 1.8 * inc(s, b) ? 'yes' : 'no', 'yes'];
  if (q.kind === 'rich') return [calm(a) >= calm(b) ? 'a' : 'b', rich, strong];
  if (q.kind === 'news') return ['no', s.wars.filter((w) => s.countries[w.a].continent === s.countries[p].continent).length > 1 ? 'yes' : 'no', 'yes'];
  return ['yes', s.countries[p].treasury > 25 * inc(s, p) ? 'yes' : 'no', s.wars.some((w) => w.a === p || w.b === p) ? 'yes' : 'no'];
}
/** Wie ist es ausgegangen? null: Die Frage ist geplatzt, niemand bekommt Punkte. */
export function oracleResult(s: GameState, q: OracleQ): OracleTip | null {
  const { a = 0, b = 0 } = q, A = s.countries[a], B = s.countries[b];
  if (q.kind === 'war') { if (!A.alive && !B.alive) return null; if (!A.alive) return 'b'; if (!B.alive) return 'a'; const w = findWar(s, a, b); return !w ? (B.overlord === a ? 'a' : A.overlord === b ? 'b' : 'peace') : warScore(s, w, a) > warScore(s, w, b) ? 'a' : 'b'; }
  if (q.kind === 'city') return s.owner[q.cell!] !== b ? 'yes' : 'no';
  if (q.kind === 'rich') return !A.alive || !B.alive ? null : inc(s, a) >= inc(s, b) ? 'a' : 'b';
  return q.kind === 'climb' ? (oracleRank(s) < q.n! ? 'yes' : 'no') : q.n ? 'yes' : 'no';
}
export function tipOracle(s: GameState, tip: OracleTip, joker?: boolean): boolean {
  const q = oracleAsk(s), x = s.oracle; if (!q || !x || !ORACLE_TIPS[q.kind].includes(tip) || (joker && x.joker)) return false;
  q.me = tip; if (joker) { q.joker = true; x.joker = true; }
  bump(s, 'oracle'); return true;
}
/** Nach der letzten Frage: Der Sieger darf sich etwas wünschen. Gewinnt ein Minister, setzt der Spieler den Verliererhut auf, und das ganze Land lacht. */
export function wishOracle(s: GameState, who: OracleWho): boolean {
  if (!oracleDone(s) || !ORACLE_WHO.includes(who)) return false;
  const x = s.oracle!, p = s.player, k = s.countries[p], best = oracleBest(s), won = best === 'me';
  if (!won && who !== best) return false;
  if (!won) addStab(s, p, ORACLE_LAUGH);
  else if (who === 'mara') { for (const c of ideaNeighbors(s)) addRelation(s, p, c, ORACLE_WISH.mara); }
  else if (who === 'emil') k.treasury += oracleGold(s);
  else k.manpower = Math.min(Math.max(k.manpower, s.stats[p].manpowerCap), k.manpower + oracleMen(s));
  if (won) { x.cups = (x.cups ?? 0) + 1; bump(s, 'oracleCups'); }
  s.events.push({ type: 'oracle', how: won ? 'cup' : 'hat', who });
  delete x.end; delete x.joker; x.q = []; x.pts = [0, 0, 0, 0]; x.asked = 0; x.season++; x.next = s.day + ORACLE_REST;
  return true;
}
export const oracleGold = (s: GameState): number => Math.max(5, Math.round(inc(s, s.player) * ORACLE_WISH.emil)), oracleMen = (s: GameState): number => Math.round(s.stats[s.player].manpowerCap * ORACLE_WISH.otto);
/** Am Ende des Tages: neue Kriege zählen, fällige Fragen auflösen */
export function oracleNews(s: GameState): void {
  const x = s.oracle; if (!x || !here(s)) return;
  const home = s.countries[s.player].continent, war = s.events.some((e) => e.type === 'war' && (s.countries[e.a].continent === home || s.countries[e.b].continent === home));
  for (const q of [...x.q]) {
    if (q.got !== undefined || q.off) continue;
    if (war && q.kind === 'news') q.n = 1;
    if (s.day < q.due) continue;
    const got = oracleResult(s, q); if (got === null) { q.off = true; continue; }
    q.got = got; const all = [q.me, ...q.tips], wrong = all.filter((t) => t !== got).length;
    all.forEach((t, i) => { if (t === got) x.pts[i] += (1 + wrong) * (i === 0 && q.joker ? 2 : 1); });
    if (q.me !== undefined) s.events.push({ type: 'oracle', how: q.me === got ? 'right' : 'wrong', n: q.me === got ? (1 + wrong) * (q.joker ? 2 : 1) : 0 });
  }
}
export function oracleStep(s: GameState): void {
  if (!here(s)) return;
  const x = (s.oracle ??= { n: 0, next: Math.max(s.day + 20, ORACLE_FIRST + Math.floor(odd(s, 5) * 40)), season: 1, asked: 0, q: [], pts: [0, 0, 0, 0] });
  if (x.end !== undefined) { if (s.day >= x.end) wishOracle(s, oracleBest(s) === 'me' ? 'emil' : (oracleBest(s) as OracleWho)); return; }
  if (x.asked >= ORACLE_SEASON) {
    if (x.q.some((q) => q.got === undefined && !q.off) || !quiet(s)) return;
    // Wer kein einziges Mal mitgetippt hat, wird mit der Siegerehrung nicht gestört
    if (!x.q.some((q) => q.me !== undefined)) { x.q = []; x.pts = [0, 0, 0, 0]; x.asked = 0; x.next = s.day + 2 * ORACLE_REST; return; }
    x.end = s.day + ORACLE_END; s.events.push({ type: 'oracle', how: 'end' }); asking(s); return;
  }
  if (s.day < x.next || dire(s) || !quiet(s) || x.q.filter((q) => q.got === undefined && !q.off).length >= ORACLE_OPEN) return;
  const last = x.q[x.q.length - 1]?.kind, kinds = (['war', 'city', 'rich', 'news', 'climb'] as const).filter((k) => k !== last && !(x.q.filter((q) => q.kind === k).length >= (k === 'war' || k === 'city' ? 2 : 1))).sort((a, b) => odd(s, a.length * 7 + a.charCodeAt(0)) - (a === 'war' || a === 'city' ? 0.4 : 0) - odd(s, b.length * 7 + b.charCodeAt(0)) + (b === 'war' || b === 'city' ? 0.4 : 0));
  for (const kind of kinds) {
    const q = make(s, kind); if (!q) continue;
    x.q.push({ ...q, tips: oracleTips(s, q), ask: s.day + ORACLE_ASK, due: s.day + ORACLE_DAYS }); x.n++; x.asked++; x.next = s.day + ORACLE_GAP;
    s.events.push({ type: 'oracle', how: 'ask' }); return;
  }
  x.next = s.day + 10;
}
