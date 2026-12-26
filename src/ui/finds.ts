// Fundstücke auf der Karte: ein Bild zum Antippen, das an seiner Stelle auf der Karte klebt, eine Sprechblase mit dem Fund
// und die Seite „Fundbuch“ bei den Medaillen.

import { FIND_ALL_DAYS, FIND_IDS, FIND_MOOD, findGold, FINDS, type FindId, type GameState } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const g = (d: string): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
const eye = (x: number, y: number, r = 1.8): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="#101a2e"/>`;
export const FIND_ART: Record<FindId, string> = {
  balloon: g('<path d="M32 4c14 0 21 10 21 20 0 11-10 17-15 24H26C21 41 11 35 11 24 11 14 18 4 32 4z" fill="#e8583f"/><path d="M32 4c6 0 9 10 9 20 0 11-3 17-5 24h-8c-2-7-5-13-5-24C23 14 26 4 32 4z" fill="#f4ead2"/><path d="M32 4c2 0 3 10 3 20 0 11-1 17-1 24h-4c0-7-1-13-1-24 0-10 1-20 3-20z" fill="#e6b93f"/><path d="M27 48l1 5M37 48l-1 5" stroke="#5a3a22" stroke-width="1.5"/><rect x="26" y="52" width="12" height="9" rx="2" fill="#9c6a40"/><circle cx="32" cy="50" r="2.6" fill="#e8b98c"/>'),
  chest: g('<path d="M8 30c0-12 6-18 12-18h24c6 0 12 6 12 18z" fill="#9c6a40"/><path d="M8 30h48v24H8z" fill="#7c4a22"/><path d="M14 30c4-8 10-9 18-9s14 1 18 9z" fill="#ffd36b"/><circle cx="24" cy="26" r="4" fill="#e6b93f"/><circle cx="35" cy="24" r="4.5" fill="#fff0b0"/><circle cx="43" cy="27" r="3" fill="#e8583f"/><path d="M8 30h48v5H8zM15 35h5v19h-5zM44 35h5v19h-5z" fill="#e6b93f"/><rect x="27" y="32" width="10" height="11" rx="2" fill="#f4ead2"/><circle cx="32" cy="37" r="2" fill="#101a2e"/>'),
  sheep: g('<path d="M20 46v12M27 48v11M39 48v11M46 46v12" stroke="#2a2430" stroke-width="4" stroke-linecap="round"/><g fill="#f7f3ea"><circle cx="22" cy="36" r="11"/><circle cx="33" cy="30" r="12"/><circle cx="44" cy="35" r="11"/><circle cx="33" cy="42" r="12"/></g><ellipse cx="50" cy="28" rx="9" ry="11" fill="#2a2430"/><path d="M42 23l-6 2M58 23l5 3" stroke="#2a2430" stroke-width="4" stroke-linecap="round"/><circle cx="47" cy="17" r="5" fill="#f7f3ea"/><circle cx="53" cy="17" r="5" fill="#f7f3ea"/><circle cx="47" cy="27" r="2.4" fill="#fff"/><circle cx="54" cy="27" r="2.4" fill="#fff"/>' + eye(47.6, 27.4, 1.2) + eye(54.6, 27.4, 1.2)),
  ufo: g('<path d="M22 40l-9 20h38l-9-20z" fill="#a8f0b4" opacity=".45"/><path d="M19 28c0-12 6-18 13-18s13 6 13 18z" fill="#9fd3ee"/><ellipse cx="32" cy="23" rx="5" ry="6.5" fill="#74c26a"/><ellipse cx="30" cy="22" rx="1.6" ry="2.4" fill="#101a2e"/><ellipse cx="34.4" cy="22" rx="1.6" ry="2.4" fill="#101a2e"/><ellipse cx="32" cy="34" rx="28" ry="10" fill="#8b99ad"/><ellipse cx="32" cy="31" rx="22" ry="6" fill="#c7d2de"/><g fill="#ffd36b"><circle cx="12" cy="35" r="2.6"/><circle cx="25" cy="40" r="2.6"/><circle cx="39" cy="40" r="2.6"/><circle cx="52" cy="35" r="2.6"/></g>'),
  bones: g('<ellipse cx="32" cy="52" rx="29" ry="9" fill="#5b3722"/><g fill="none" stroke-linecap="round"><path d="M20 50C4 38 6 16 22 9M44 50C60 38 58 16 42 9" stroke="#8a6a45" stroke-width="9"/><path d="M20 50C4 38 6 16 22 9M44 50C60 38 58 16 42 9" stroke="#f7eed8" stroke-width="6"/><path d="M32 22v28M23 28q9-6 18 0M22 36q10-6 20 0M23 44q9-6 18 0" stroke="#8a6a45" stroke-width="7"/><path d="M32 22v28M23 28q9-6 18 0M22 36q10-6 20 0M23 44q9-6 18 0" stroke="#efe0bf" stroke-width="4"/></g><path d="M3 53q8-7 15-3 7-5 14 0 8-5 14 0 8-4 15 3-6 9-29 9T3 53z" fill="#7a4d30"/><path d="M12 55h5M28 57h7M46 55h6" stroke="#9a6a45" stroke-width="2" stroke-linecap="round"/>'),
  kite: g('<path d="M36 4l18 20-22 24L16 20z" fill="#e8583f"/><path d="M36 4l-4 44L16 20z" fill="#e6b93f"/><path d="M16 20l38 4M36 4l-4 44" stroke="#101a2e" stroke-width="1.6"/><circle cx="29" cy="20" r="2.2" fill="#101a2e"/><circle cx="39" cy="21" r="2.2" fill="#101a2e"/><path d="M29 28q5 5 10 1" stroke="#101a2e" stroke-width="2" fill="none"/><path d="M32 48c-8 4 4 8-6 13" stroke="#f4ead2" stroke-width="2" fill="none"/><path d="M24 51l8 3-8 4zM34 52l-7 3 5 4z" fill="#7fb2c9"/>'),
  bottle: g('<path d="M4 50q7-6 14 0t14 0 14 0 14 0v10H4z" fill="#3f86ad"/><g transform="rotate(38 32 32)"><rect x="22" y="20" width="20" height="34" rx="7" fill="#74c2a0" opacity=".85"/><rect x="27" y="8" width="10" height="15" rx="2" fill="#74c2a0" opacity=".85"/><rect x="27.5" y="3" width="9" height="7" rx="2" fill="#9c6a40"/><rect x="27" y="25" width="10" height="24" rx="2" fill="#f4ead2"/><path d="M27 36h10" stroke="#e8583f" stroke-width="3"/></g><path d="M4 54q7-6 14 0t14 0 14 0 14 0v8H4z" fill="#5fa6cc"/>'),
  whale: g('<path d="M30 16c-1-8-7-9-10-6M30 16c1-8 7-9 10-6" stroke="#bfe6fa" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M6 40c0-14 12-22 25-22 14 0 18 10 21 16 2-5 1-9-3-13 6-1 9 2 10 5 1-3 3-5 5-5 0 11-5 20-13 26-5 4-13 6-22 6C15 53 6 50 6 40z" fill="#3f6f96"/><path d="M7 43c6 4 22 5 34 1-4 6-9 9-18 9-9-1-15-4-16-10z" fill="#dce9f2"/><path d="M8 41q7 3 14 0" stroke="#24435e" stroke-width="2" fill="none"/>' + eye(20, 34, 2.4) + '<path d="M2 56q7-5 14 0t14 0 14 0 14 0v6H2z" fill="#5fa6cc"/>'),
  duck: g('<path d="M6 40c8 4 14 0 20-3h20c8 0 14 4 12 10-3 8-12 11-24 11S8 54 6 40z" fill="#ffd23f"/><circle cx="42" cy="22" r="15" fill="#ffd23f"/><path d="M54 21c6-2 9 0 8 3s-6 5-10 3z" fill="#ff8a3a"/><path d="M20 44c5 5 14 5 18-1" stroke="#dba51f" stroke-width="3" fill="none" stroke-linecap="round"/>' + eye(46, 18, 2.8) + '<circle cx="47" cy="17" r="1" fill="#fff"/><path d="M2 55q7-5 14 0t14 0 14 0 14 0v7H2z" fill="#5fa6cc"/>'),
  wreck: g('<path d="M30 6l3 0 2 34h-4z" fill="#7c4a22"/><path d="M33 9c10 2 14 9 14 18l-13 2z" fill="#e9dcc0"/><path d="M37 14l4 6-6 2z" fill="#3f86ad"/><path d="M4 34l56 6c-3 10-9 17-16 19H16C9 54 5 45 4 34z" fill="#8a5a35"/><path d="M7 42l50 5M11 50l42 3" stroke="#5a3a22" stroke-width="2"/><path d="M20 42l9 1-1 8-7-2z" fill="#1c1420"/><path d="M2 55q7-5 14 0t14 0 14 0 14 0v7H2z" fill="#5fa6cc"/>'),
};
const plain = (v: string): string => v.replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`);
/** Was der Fund bringt, in einer Zeile. */
export function findText(s: GameState, id: FindId, fmt: (v: number) => string): string {
  const w = FINDS[id];
  return [w.gold ? t('fun_gold', { v: fmt(findGold(s, id)) }) : '', w.stab ? t('fun_stab', { v: w.stab }) : '', w.mood ? `${t('fun_mood_' + w.mood)} (+${FIND_MOOD})` : ''].filter(Boolean).join(', ');
}
export interface FindHost { s: () => GameState; fmt: (v: number) => string; at: (cell: number) => { x: number; y: number; k: number } | null; take: () => boolean }
/** Legt das Fundstück über die Karte. Zurück kommt eine Funktion für jedes Bild; sie rührt den Baum nur an, wenn sich etwas ändert. */
export function mountFinds(host: FindHost, before: HTMLElement): () => void {
  const el = Object.assign(document.createElement('button'), { className: 'find', hidden: true, type: 'button' }), say = Object.assign(document.createElement('div'), { className: 'findsay', hidden: true });
  say.setAttribute('role', 'status'); before.before(el); before.after(say);
  // Das Fundstück liegt über der Karte: Mausrad, Ziehen und Aufziehen gehören trotzdem der Karte, sonst klemmt sie dort
  const map = () => document.querySelector('#map canvas');
  let from: { x: number; y: number } | null = null;
  el.addEventListener('wheel', (e) => { e.preventDefault(); map()?.dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false });
  el.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY }; if (!e.shiftKey) map()?.dispatchEvent(new PointerEvent('pointerdown', e)); });
  let high = 200, roof = 60, shown = '', cell = -1, sayCell = -1, until = 0, last = '', lastSay = '';
  el.addEventListener('click', (e) => {
    const pulled = e.detail > 0 && from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8; from = null;
    if (pulled) return; // die Karte wurde gezogen, nicht das Fundstück angetippt
    const s = host.s(), now = s.finds?.now; if (!now) return;
    const text = findText(s, now.id, host.fmt), all = s.finds!.got.length === FIND_IDS.length - 1 && !s.finds!.got.includes(now.id), bonus = FIND_ALL_DAYS * Math.max(0.05, s.stats[s.player].income);
    if (!host.take()) return;
    sayCell = now.cell; until = performance.now() + 6500; lastSay = ''; high = 0;
    say.innerHTML = `<span>${FIND_ART[now.id]}<b>${plain(t('fun_' + now.id))}</b>${plain(t(`fun_${now.id}_s`))}<em>${plain(text)}</em>${all ? `<em>${plain(t('fun_all', { v: host.fmt(bonus) }))}</em>` : `<small>${plain(t('fun_book'))}: ${s.finds!.got.length} / ${FIND_IDS.length}</small>`}</span>`;
  });
  return () => {
    const s = host.s(), now = s.player >= 0 ? s.finds?.now : undefined, key = now ? `${now.id}${now.cell}` : '';
    if (key !== shown) { shown = key; cell = now?.cell ?? -1; last = ''; if (now) { el.innerHTML = FIND_ART[now.id]; el.className = `find ${now.id}`; el.setAttribute('aria-label', t('fun_see', { a: t('fun_' + now.id) })); } }
    const q = now ? host.at(cell) : null;
    if (el.hidden !== !q) el.hidden = !q;
    if (q) { const m = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) scale(${q.k.toFixed(2)})`; if (m !== last) el.style.transform = last = m; }
    const talk = performance.now() < until && s.player >= 0, z = talk ? host.at(sayCell) : null;
    if (say.hidden !== !z) say.hidden = !z;
    if (z && !high) { high = (say.firstElementChild as HTMLElement).offsetHeight; roof = (document.querySelector('.top')?.getBoundingClientRect().bottom ?? 50) + 6; }
    if (z) { const w = Math.min(150, innerWidth / 2 - 8), m = `translate(${Math.max(w + 6, Math.min(innerWidth - w - 6, z.x)).toFixed(1)}px,${(z.y - 40 - high > roof ? z.y - 40 : Math.max(roof + high, z.y + 18 + high)).toFixed(1)}px)`; if (m !== lastSay) say.style.transform = lastSay = m; }
  };
}
export function findBook(c: WinCtx): string {
  const got = c.s.finds?.got ?? []; if (!c.s.finds) return '';
  return `<h3>${c.esc(t('fun_book'))} · ${got.length} / ${FIND_IDS.length}</h3><ul class="findbook">${FIND_IDS.map((x) => { const on = got.includes(x), n = c.esc(on ? t('fun_' + x) : t('fun_unknown')); return `<li class="${on ? 'on' : ''}" title="${n}">${FIND_ART[x]}<small>${on ? n : '?'}</small></li>`; }).join('')}</ul><p class="hint">${c.esc(t('fun_hint'))}</p>`;
}
