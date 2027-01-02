// Der Weltrichter (nur Spieler, im Frieden): Zwei Nachbarländer streiten sich und bitten den Spieler um ein Urteil. Er darf zwei von vier Zeugen
// hören. Manche wissen Bescheid, andere sind mit einer Seite verwandt. Nach dem Urteil kommt die Wahrheit ans Licht. Kluge Urteile versöhnen
// die Streithähne und machen berühmt, falsche entzweien sie. Manchmal liegt ein Umschlag mit Gold dabei. Ohne Zufallsstrom.

import { addRelation, linked, relation } from './diplomacy';
import type { Fx } from './mods';
import { debut, quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState, JudgeAct, JudgeVoice } from './types';

export const JDG_FIRST = 330, JDG_EVERY = 640, JDG_PATIENCE = 60, JDG_OPEN = 25, JDG_WAIT = 12, JDG_HEAR = 2, JDG_CASES = 16;
/** Wie oft ein Zeuge recht hat. Verwandte geben immer ihrer Seite recht. */
export const JDG_VOICES: Record<JudgeVoice, number> = { prof: 0.9, child: 0.88, nun: 0.86, post: 0.68, cook: 0.66, sailor: 0.62, kinA: -1, kinB: -2 };
const SURE: readonly JudgeVoice[] = ['prof', 'child', 'nun'], SOSO: readonly JudgeVoice[] = ['post', 'cook', 'sailor'];
export const JDG_REL = { right: 18, lose: -4, wronged: -18, lucky: 10, split: 4, peace: 15, strife: -25, calm: 5 } as const;
export const JDG_STAB = 1, JDG_BRIBE = 20, JDG_CAUGHT = 0.4, JDG_SHAME = 4;
export const JDG_RANKS: readonly { from: number; fx: Fx }[] = [{ from: 2, fx: { threat: -0.1 } }, { from: 4, fx: { threat: -0.2, stab: 2 } }, { from: 7, fx: { threat: -0.3, stab: 3, trade: 0.1 } }];

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 197 + 13, 0x9e3779b1) ^ Math.imul((s.judge?.n ?? 0) * 89 + s.player * 11 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const judgeOpen = (s: GameState): boolean => !!s.judge?.card && here(s);
export const judgeRank = (s: GameState): number => JDG_RANKS.filter((r) => (s.judge?.wise ?? 0) >= r.from).length;
export const judgeFx = (s: GameState): Fx => JDG_RANKS[judgeRank(s) - 1]?.fx ?? {};
export const judgeGold = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * JDG_BRIBE;
/** Wem dieser Zeuge recht gibt: 0 der ersten, 1 der zweiten Seite */
export function judgeSays(s: GameState, i: number): 0 | 1 {
  const v = s.judge!.voices![i], sure = JDG_VOICES[v];
  if (sure < 0) return v === 'kinA' ? 0 : 1;
  return odd(s, 40 + i) < sure ? s.judge!.truth! : (1 - s.judge!.truth!) as 0 | 1;
}
/** Stimmt nicht, was dieser Zeuge sagt? Im Gerichtssaal sieht man es ihm kurz an. */
export const judgeFalse = (s: GameState, i: number): boolean => judgeSays(s, i) !== s.judge!.truth;
/** Zwei streitende Nachbarn, bevorzugt vom eigenen Kontinent */
function pair(s: GameState): [number, number] | null {
  const p = s.player, ok = (c: number): boolean => s.countries[c].alive && c !== p && !atWar(s, c, p) && s.stats[c].cells > 2, out: { a: number; b: number; v: number }[] = [];
  for (const k of s.countries) if (ok(k.id)) for (const b of s.stats[k.id].neighbors) {
    if (b <= k.id || !ok(b) || atWar(s, k.id, b) || linked(s, k.id, b)) continue;
    out.push({ a: k.id, b, v: (k.continent === s.countries[p].continent ? 40 : 0) - relation(s, k.id, b) * 0.4 + odd(s, 100 + k.id * 7 + b) * 45 });
  }
  const best = out.sort((x, y) => y.v - x.v || x.a - y.a || x.b - y.b)[0];
  return best ? [best.a, best.b] : null;
}
function open(s: GameState): boolean {
  const j = s.judge!, two = pair(s);
  if (!two) return false;
  const pick = (l: readonly JudgeVoice[], key: number): JudgeVoice => l[Math.floor(odd(s, key) * l.length)], one = pick(SOSO, 4);
  const list: JudgeVoice[] = [pick(SURE, 3), one, odd(s, 5) < 0.5 ? 'kinA' : 'kinB', odd(s, 6) < 0.5 ? pick(SOSO.filter((x) => x !== one), 7) : 'kinA'];
  if (list[2] === list[3]) list[3] = 'kinB';
  j.a = two[0]; j.b = two[1]; j.truth = odd(s, 1) < 0.5 ? 0 : 1; j.voices = list.map((v, i) => [odd(s, 20 + i), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]); j.heard = []; j.topic = (j.n * 7 + Math.floor((s.relSeed ?? 0) % JDG_CASES)) % JDG_CASES;
  if (odd(s, 8) < 0.45) j.bribe = odd(s, 9) < 0.5 ? 0 : 1;
  j.card = 'case'; j.until = s.day + JDG_OPEN;
  s.events.push({ type: 'judge', how: 'case', c: j.a, on: j.b });
  return true;
}
/** Zum Üben: ein Streitfall, der sofort verhandelt wird */
export function openJudge(s: GameState, seed: number): boolean { s.judge = { n: seed % 900, next: 0, wise: 0 }; return open(s); }
export const judgeActs = (s: GameState): readonly JudgeAct[] => (s.judge?.card === 'case' ? ['a', 'b', 'split', ...(s.judge.bribe !== undefined ? ['take' as const] : [])] : ['ok']);
/** Rat für Minister: die verlässlichen Zeugen hören und ihnen glauben */
export function judgeAdvice(s: GameState): [JudgeAct, number] {
  const j = s.judge!;
  if (j.card === 'end') return ['ok', 0];
  const order = j.voices!.map((v, i) => ({ v: JDG_VOICES[v], i })).filter((x) => x.v > 0).sort((x, y) => y.v - x.v);
  const next = order.find((x) => !j.heard!.includes(x.i));
  if (next && j.heard!.length < JDG_HEAR) return ['hear', next.i];
  return [judgeSays(s, order[0].i) ? 'b' : 'a', 0];
}
const both = (s: GameState): boolean => s.countries[s.judge!.a!].alive && s.countries[s.judge!.b!].alive;
export function meetJudge(s: GameState, act: JudgeAct, at = 0): boolean {
  if (!judgeOpen(s)) return false;
  const j = s.judge!, over = (): void => { s.judge = { n: j.n + 1, next: s.day + JDG_EVERY, wise: j.wise }; };
  if (j.card === 'end') { if (act !== 'ok') return false; over(); return true; }
  if (act === 'hear') { if (j.heard!.length >= JDG_HEAR || j.heard!.includes(at) || !j.voices![at]) return false; j.heard!.push(at); return true; }
  if (!judgeActs(s).includes(act)) return false;
  if (act === 'take') { s.countries[s.player].treasury += judgeGold(s); j.paid = true; j.verdict = j.bribe; } else j.verdict = act === 'split' ? 2 : act === 'b' ? 1 : 0;
  delete j.card; delete j.until; j.next = s.day + JDG_WAIT;
  return true;
}
/** Die Wahrheit kommt ans Licht */
function reveal(s: GameState): void {
  const j = s.judge!, p = s.player, ids = [j.a!, j.b!], right = ids[j.truth!], other = ids[1 - j.truth!];
  const rel = (c: number, v: number): void => { if (!atWar(s, p, c)) addRelation(s, p, c, v); };
  if (j.verdict === 2) { rel(right, JDG_REL.split); rel(other, JDG_REL.split); addRelation(s, right, other, JDG_REL.calm); j.out = 'split'; }
  else if (j.verdict === j.truth) { rel(right, JDG_REL.right); rel(other, JDG_REL.lose); addRelation(s, right, other, JDG_REL.peace); addStab(s, p, JDG_STAB); if (!j.paid) j.wise++; j.out = 'right'; }
  else { rel(right, JDG_REL.wronged); rel(other, JDG_REL.lucky); addRelation(s, right, other, JDG_REL.strife); addStab(s, p, -JDG_STAB); j.wise = Math.max(0, j.wise - 1); j.out = 'wrong'; }
  if (j.paid && odd(s, 11) < JDG_CAUGHT) { addStab(s, p, -JDG_SHAME); j.wise = 0; j.caught = true; }
  j.card = 'end'; j.until = s.day + JDG_OPEN;
  s.events.push({ type: 'judge', how: j.caught ? 'caught' : j.out!, c: right, on: other });
}
export function judgeStep(s: GameState): void {
  if (!here(s)) { delete s.judge; return; }
  if (!s.judge) { if (s.day < 5) return; s.judge = { n: 0, next: debut(s, 'judge', Math.max(s.day + 20, JDG_FIRST)), wise: 0 }; }
  const j = s.judge;
  if (j.a !== undefined && (!both(s) || atWar(s, j.a, j.b!))) { s.judge = { n: j.n + 1, next: s.day + JDG_EVERY / 2, wise: j.wise }; return; } // eins der Länder ist untergegangen, oder sie schießen schon
  if (j.card) { if (s.day >= j.until!) meetJudge(s, j.card === 'end' ? 'ok' : 'split'); return; }
  if (s.day < j.next) return;
  if (j.verdict !== undefined) { reveal(s); return; }
  if (enemiesOf(s, s.player).length || (s.day < j.next + JDG_PATIENCE && !quiet(s))) return;
  if (!open(s)) j.next = s.day + 120;
}
