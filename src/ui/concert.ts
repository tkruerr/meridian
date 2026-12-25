// Schaubild „Konzert der Mächte“ im Weltrat: die großen Länder um dich herum. Je näher, desto besser die Beziehung.

import { allied, atWar, ranking, relation, type GameState } from '../sim';
import { linked } from '../sim/diplomacy';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const MOST = 10, OWN = 4;
/** Wer gezeigt wird: deine stärksten Feinde und Freunde, danach die größten Mächte. */
export function concertOf(s: GameState, p: number): number[] {
  const all = ranking(s).map((x) => x.id).filter((c) => c !== p && s.countries[c].alive);
  const foes = all.filter((c) => atWar(s, p, c)).slice(0, OWN), friends = all.filter((c) => linked(s, p, c)).slice(0, OWN);
  return [...new Set([...foes, ...friends, ...all])].slice(0, MOST);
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
export function concertHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player;
  if (p < 0) return '';
  const spots = concertSpots(s, p, concertOf(s, p));
  if (spots.length < 3) return '';
  const all: Spot[] = [{ id: p, x: 50, y: 48 }, ...spots], lines: string[] = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], war = atWar(s, a.id, b.id);
    if (!war && !(i ? allied(s, a.id, b.id) : linked(s, a.id, b.id))) continue;
    lines.push(`<line class="${war ? 'war' : i ? 'pact' : 'own'}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" vector-effect="non-scaling-stroke"/>`);
  }
  const ring = (rel: number) => { const r = 1 - ((rel + 100) / 200) * 0.55; return `<ellipse cx="50" cy="48" rx="${r * 43}" ry="${r * 40}" vector-effect="non-scaling-stroke"/>`; };
  const seat = (q: Spot) => {
    const rel = Math.round(relation(s, p, q.id)), cls = atWar(s, p, q.id) ? 'war' : linked(s, p, q.id) ? 'own' : '';
    return `<button class="${cls}" style="left:${q.x.toFixed(1)}%;top:${q.y.toFixed(1)}%" data-a="pick" data-v="${q.id}" title="${esc(c.name(q.id))}">${flag(c, q.id)}<span>${esc(c.name(q.id))}<b class="${rel < 0 ? 'bad' : rel > 0 ? 'good' : ''}">${signed(rel)}</b></span></button>`;
  };
  return `<h3>${esc(t('cc'))}</h3><p class="hint">${esc(t('cc_t'))}</p><div class="concert"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ring(-100)}${ring(0)}${ring(100)}${lines.join('')}</svg><i class="me" style="left:50%;top:48%">${flag(c, p)}</i>${spots.map(seat).join('')}</div>
    <p class="chartkey"><i class="line mine"></i>${esc(t('cc_own'))}<i class="line pact"></i>${esc(t('cc_pact'))}<i class="line shut"></i>${esc(t('cc_war'))}</p>`;
}
