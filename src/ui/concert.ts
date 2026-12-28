// Schaubild „Konzert der Mächte“ im Weltrat: die großen Länder um dich herum. Je näher, desto besser die Beziehung.

import { allied, atWar, relation } from '../sim';
import { linked } from '../sim/diplomacy';
import { concertOf, concertSpots, type Spot } from './concertplan';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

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
    <p class="chartkey"><span><i class="line mine"></i>${esc(t('cc_own'))}</span><span><i class="line pact"></i>${esc(t('cc_pact'))}</span><span><i class="line shut"></i>${esc(t('cc_war'))}</span></p>`;
}
