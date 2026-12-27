// Das Schild der Weltmaschine auf der Karte: Solange eine Regel gilt oder bevorsteht, steckt ihr Bild als Messingmarke auf dem Nullmeridian.
// Ein Tipp darauf öffnet den Abschnitt im Weltrat.

import { gearNow, type GameState } from '../sim';
import { gearPic, gearText } from './gears';
import { t } from './i18n';

export interface SignHost { s: () => GameState; date: (day: number) => string; at: (cell: number) => { x: number; y: number; k: number } | null; open: () => void }
/** Feld der Marke: auf dem Nullmeridian an der englischen Küste */
export const signCell = (s: Pick<GameState, 'W'>): number => Math.floor((90 - 53) * s.W / 360) * s.W + (s.W >> 1);
/** Welche Marke zu sehen ist; leer heißt keine */
export const signKey = (s: GameState): string => { const g = s.gears?.cur; return s.player >= 0 && g && s.day < g.until ? `${g.id}${gearNow(s) ? '' : '?'}` : ''; };
export function mountGearSign(host: SignHost, before: HTMLElement): () => void {
  const el = Object.assign(document.createElement('button'), { className: 'gearsign', hidden: true, type: 'button' });
  before.before(el);
  const map = () => document.querySelector('#map canvas');
  let from: { x: number; y: number } | null = null, shown = '', last = '';
  // Mausrad und Ziehen gehören weiter der Karte
  el.addEventListener('wheel', (e) => { e.preventDefault(); map()?.dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false });
  el.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY }; if (!e.shiftKey) map()?.dispatchEvent(new PointerEvent('pointerdown', e)); });
  el.addEventListener('click', (e) => {
    const pulled = e.detail > 0 && from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8; from = null;
    if (!pulled) host.open();
  });
  return () => {
    const s = host.s(), g = s.gears?.cur, key = signKey(s), mark = key && key + document.documentElement.lang;
    if (mark !== shown) {
      shown = mark; last = '';
      if (key && g) {
        const on = !key.endsWith('?'), pic = document.createElement('img'); pic.alt = ''; pic.src = gearPic(g.id);
        el.replaceChildren(pic); el.classList.toggle('soon', !on);
        el.title = `${t('ger')}: ${t('ger_' + g.id)}\n${gearText(g.id)}\n${on ? t('ger_until', { date: host.date(g.until) }) : t('ger_from', { date: host.date(g.from) })}`;
        el.setAttribute('aria-label', el.title);
      }
    }
    const q = key ? host.at(signCell(s)) : null;
    if (el.hidden !== !q) el.hidden = !q;
    if (q) { const m = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) scale(${(q.k * 0.85).toFixed(2)})`; if (m !== last) el.style.transform = last = m; }
  };
}
