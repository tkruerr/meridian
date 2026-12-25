// Der Tisch des Gegenbündnisses: in der Mitte das Ziel, ringsum die Runde, freie Stühle für weitere Mitstreiter.

import { RING_MAX, type GameState } from '../sim';
import { t } from './i18n';
import { flag, type WinCtx } from './windows';

/** Plätze in Prozent: zuerst der eigene, dann abwechselnd links und rechts. */
const SEATS: [number, number][] = [[50, 84], [19, 66], [81, 66], [27, 22], [73, 22]];
export function ringTable(c: WinCtx, x: NonNullable<GameState['ring']>): string {
  const { esc } = c, who = [c.s.player, ...x.members], open = x.hit === undefined && x.due === undefined;
  const chairs = SEATS.slice(0, RING_MAX + 1).map(([px, py], i) => {
    const X = px * 6.4, Y = py * 2.5, dx = 320 - X, dy = 118 - Y, L = Math.hypot(dx, dy) || 1, on = i < who.length, talk = i === who.length && !!x.talk;
    return `<g transform="translate(${X.toFixed(0)} ${Y.toFixed(0)}) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(0)})"><path class="chair" d="M-34 -25Q-44 0 -34 25" fill="none" stroke="${on ? '#e6b93f' : '#51647c'}" stroke-width="5" stroke-linecap="round"/></g>${on || talk ? `<path class="tie${on ? '' : ' talk'}" d="M${(X + (dx / L) * 40).toFixed(0)} ${(Y + (dy / L) * 32).toFixed(0)}L${(320 - (dx / L) * 52).toFixed(0)} ${(118 - (dy / L) * 40).toFixed(0)}"/>` : ''}`;
  }).join('');
  const seat = SEATS.slice(0, RING_MAX + 1).map(([px, py], i) => {
    const id = who[i] ?? (i === who.length ? x.talk?.with : undefined), cls = i < who.length ? 'in' : id !== undefined ? 'maybe' : 'free';
    if (id === undefined && !open) return '';
    return `<span class="${cls}" style="left:${px}%;top:${py}%">${id === undefined ? '<i></i>' : flag(c, id)}<small>${esc(id === undefined ? t('rt_free') : c.name(id))}</small></span>`;
  }).join('');
  return `<div class="ringtable ${x.hit !== undefined ? 'hit' : x.due !== undefined ? 'out' : ''}"><svg viewBox="0 0 640 250" aria-hidden="true"><defs><radialGradient id="rtl" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#8a6a3c"/><stop offset=".55" stop-color="#4a3826"/><stop offset="1" stop-color="#241d1b"/></radialGradient></defs>
    <ellipse cx="320" cy="124" rx="196" ry="88" fill="rgba(0,0,0,.45)"/><ellipse cx="320" cy="118" rx="196" ry="88" fill="url(#rtl)" stroke="#16100c" stroke-width="2"/><ellipse cx="320" cy="118" rx="184" ry="79" fill="none" stroke="rgba(241,220,170,.18)"/>
    <g transform="rotate(-3 320 118)"><rect x="262" y="78" width="116" height="80" fill="#dccfa8" stroke="rgba(40,26,10,.6)"/><path d="M300 78v80M340 78v80" stroke="rgba(70,58,44,.25)"/></g>
    <g class="lines">${chairs}</g></svg><span class="foe" style="left:50%;top:47%">${flag(c, x.foe)}<small>${esc(c.name(x.foe))}</small></span>${seat}</div>`;
}
