// Forschungsbund (nur Spieler): Die Labore zweier befreundeter Länder arbeiten zusammen. Was der eine schon kann, lernt der andere schneller,
// am gleichen Fach forschen beide zügiger. Der Partner gewinnt genauso. Der Bund endet mit Krieg oder Zerwürfnis. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import { atWar, lacks } from './state';
import { LAB_BY_ID, TECHS } from './techtree';
import type { GameState } from './types';

export const SCHOLAR_REL = 30, SCHOLAR_END = 10; // so gut muss die Beziehung für den Bund sein, darunter zerbricht er
export const SCHOLAR_DAYS = 20, SCHOLAR_WARM = 5, SCHOLAR_LEAVE = -15; // Gründung in Tagen Einkommen; Beziehung bei Beginn und bei Austritt
export const SCHOLAR_WAIT = 180; // Tage nach dem Ende bis zum nächsten Bund
export const SCHOLAR_KNOWS = 0.4, SCHOLAR_SAME = 0.25, SCHOLAR_BASE = 0.1; // Tempo: Partner kann es schon, forscht gerade daran, sonst

const knows = (s: GameState, c: number, id: string): boolean => !!s.countries[c].techs?.includes(id) || !!s.countries[c].labs?.includes(id);
/** Hat das Land alle Technologien? Dann zählen seine Durchbrüche. */
const topped = (s: GameState, c: number): boolean => (s.countries[c].techs?.length ?? 0) >= TECHS.length;
/** Beide am Ende des Baums: Sie arbeiten gemeinsam an Durchbrüchen. */
export const scholarTop = (s: GameState, a: number, b: number): boolean => topped(s, a) && topped(s, b);
export const scholarMate = (s: GameState): number => s.scholar?.by ?? -1;
/** Mehrtempo, das `c` durch den Bund bei der Technologie `id` hat. */
export function scholarBoost(s: GameState, c: number, id?: string): number {
  const by = s.scholar?.by ?? -1;
  if (by < 0 || (c !== s.player && c !== by)) return 0;
  const o = c === by ? s.player : by;
  return id && knows(s, o, id) ? SCHOLAR_KNOWS : id && (s.countries[o].research?.id === id || (LAB_BY_ID[id] && scholarTop(s, c, o))) ? SCHOLAR_SAME : SCHOLAR_BASE;
}
/** Was `a` kann und `b` noch nicht: Technologien, und Durchbrüche, sobald `b` selbst so weit ist. */
export const scholarGives = (s: GameState, a: number, b: number): number => new Set([...(s.countries[a].techs ?? []), ...(topped(s, b) ? s.countries[a].labs ?? [] : [])].filter((x) => !knows(s, b, x))).size;
export const scholarCost = (s: GameState): number => SCHOLAR_DAYS * Math.max(0.05, s.stats[s.player].income);

export type ScholarBlock = '' | 'war' | 'have' | 'wait' | 'relation' | 'gold';
export function scholarBlock(s: GameState, c: number): ScholarBlock {
  const p = s.player;
  if (p < 0 || c === p || !s.countries[p]?.alive || !s.countries[c]?.alive || s.exile || atWar(s, p, c)) return 'war';
  if (scholarMate(s) >= 0) return 'have';
  if (s.day < (s.scholar?.next ?? 0)) return 'wait';
  return relation(s, p, c) < SCHOLAR_REL ? 'relation' : lacks(s, p, scholarCost(s)) ? 'gold' : '';
}
/** Die lohnendsten Partner: wer am meisten kann, was dem Spieler fehlt, bei Gleichstand der bessere Freund. */
export function scholarPicks(s: GameState, n = 3): number[] {
  const p = s.player;
  return s.countries.filter((k) => k.id !== p && k.alive && !atWar(s, p, k.id) && relation(s, p, k.id) >= SCHOLAR_REL)
    .map((k) => ({ id: k.id, v: (scholarGives(s, k.id, p) + (scholarTop(s, p, k.id) ? 5 : 0)) * 1000 + relation(s, p, k.id) })).sort((a, b) => b.v - a.v || a.id - b.id).slice(0, n).map((x) => x.id);
}
export function scholarJoin(s: GameState, c: number): boolean {
  if (scholarBlock(s, c) !== '') return false;
  s.countries[s.player].treasury -= scholarCost(s);
  s.scholar = { by: c, since: s.day, got: 0, next: 0 };
  addRelation(s, s.player, c, SCHOLAR_WARM);
  s.events.push({ type: 'scholar', how: 'on', by: c, n: 0 });
  return true;
}
function close(s: GameState, how: 'off' | 'lost'): void {
  const x = s.scholar!;
  s.events.push({ type: 'scholar', how, by: x.by, n: Math.floor(x.got) });
  s.scholar = { by: -1, since: s.day, got: 0, next: s.day + SCHOLAR_WAIT };
}
export function scholarLeave(s: GameState): boolean {
  const by = scholarMate(s);
  if (by < 0) return false;
  addRelation(s, s.player, by, SCHOLAR_LEAVE);
  close(s, 'off');
  return true;
}
/** Einmal am Tag vor der Forschung: hinfälliger Bund endet, sonst zählt mit, wie viele Forschungstage er gespart hat. */
export function scholarStep(s: GameState): void {
  const by = scholarMate(s), p = s.player;
  if (by < 0) return;
  if (!s.countries[p]?.alive || !s.countries[by].alive || s.exile || atWar(s, p, by) || relation(s, p, by) < SCHOLAR_END) close(s, 'lost');
  else if (s.countries[p].research) s.scholar!.got += scholarBoost(s, p, s.countries[p].research!.id);
}
