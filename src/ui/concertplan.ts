// Wer im Konzert der Mächte steht und wo. Ohne Oberfläche, damit es sich prüfen lässt.

import { atWar, ranking, relation, type GameState } from '../sim';
import { linked } from '../sim/diplomacy';

const MOST = 10, OWN = 4, BIG = 5;
/** Wer gezeigt wird: deine stärksten Feinde und Freunde, die größten Mächte und wer mit ihnen verbündet oder im Krieg ist. */
export function concertOf(s: GameState, p: number): number[] {
  const all = ranking(s).map((x) => x.id).filter((c) => c !== p && s.countries[c].alive);
  const foes = all.filter((c) => atWar(s, p, c)).slice(0, OWN), friends = all.filter((c) => linked(s, p, c)).slice(0, OWN);
  const core = [...new Set([...foes, ...friends, ...all.slice(0, BIG)])], near = all.filter((c) => core.some((k) => k !== c && (atWar(s, c, k) || linked(s, c, k))));
  return [...new Set([...core, ...near, ...all])].slice(0, MOST);
}
export interface Spot { id: number; x: number; y: number }
/** Plätze in Prozent: rundum nach Himmelsrichtung der Hauptstadt sortiert, Abstand nach Beziehung. */
export function concertSpots(s: GameState, p: number, ids: readonly number[]): Spot[] {
  const at = (c: number) => { const cell = s.countries[c].capital; return [cell % s.W, Math.floor(cell / s.W)]; }, [px, py] = at(p);
  const angle = (c: number) => { const [x, y] = at(c); let dx = x - px; if (dx > s.W / 2) dx -= s.W; else if (dx < -s.W / 2) dx += s.W; return Math.atan2(y - py, dx); };
  const list = ids.map((id) => ({ id, a: angle(id) })).sort((u, v) => u.a - v.a || u.id - v.id), n = list.length;
  return list.map(({ id }, i) => {
    const a = -Math.PI + ((i + 0.5) / n) * Math.PI * 2, r = 1 - (Math.max(-100, Math.min(100, relation(s, p, id))) + 100) / 200 * 0.55;
    return { id, x: 50 + Math.cos(a) * r * 43, y: 48 + Math.sin(a) * r * 40 };
  });
}
