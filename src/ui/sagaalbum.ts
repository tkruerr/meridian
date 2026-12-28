// Album der Kampagne: welche Szenen und Antworten schon erlebt sind, über alle Partien hinweg.

import { SAGA_CHAPTERS, SAGA_SCENES, SAGA_TASKS, type Saga } from '../sim';
import { cardPic } from './cardpic';
import type { Land } from './filmset';
import { t } from './i18n';

const KEY = 'meridian.saga.album';
const VALID = new Set(SAGA_SCENES.flatMap((q) => q.opt.map((_, i) => `${q.id}_${i}`)));
export function seenPicks(): Set<string> {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return new Set(Array.isArray(v) ? v.filter((k): k is string => VALID.has(k)) : []); } catch { return new Set(); }
}
/** Nimmt alle bisherigen Antworten einer Geschichte auf, auch die aus einem älteren Spielstand. */
export function keepPicks(x: Pick<Saga, 'log'>): void {
  const old = seenPicks(), all = new Set([...old, ...x.log.map((l) => `${l.id}_${l.opt}`).filter((k) => VALID.has(k))]);
  if (all.size === old.size) return;
  try { localStorage.setItem(KEY, JSON.stringify([...all])); } catch { /* ohne Speicher bleibt das Album leer */ }
}
const tried = (got: Set<string>, id: string, n: number): number => Array.from({ length: n }, (_, i) => +got.has(`${id}_${i}`)).reduce((a, b) => a + b, 0);
/** Was davor kommt, als Hinweis auf eine Szene, die noch fehlt. */
export function albumHint(id: string): string {
  const q = SAGA_SCENES.find((k) => k.id === id)!, task = SAGA_TASKS.find((k) => k.won === id || k.lost === id), last = SAGA_SCENES.find((k) => k.opt.some((o) => o.next === id));
  if (id === 'wrong' || id === 'decoy') return t('sg_al_' + id); // dorthin führt keine feste Antwort
  if (q.during) return t('sg_al_during', { x: t('sg_' + q.during[0]) });
  if (task) return t(task.won === id ? 'sg_al_won' : 'sg_al_lost', { x: t('sg_' + task.id) });
  return last ? t('sg_al_after', { x: t('sg_' + last.id) }) : '';
}
export function albumCount(): { n: number; m: number; a: number; b: number } {
  const got = seenPicks();
  return { n: SAGA_SCENES.filter((q) => tried(got, q.id, q.opt.length)).length, m: SAGA_SCENES.length, a: got.size, b: VALID.size };
}
/** Verräter und Freunde wechseln, das Album zeigt je eine Fassung. */
const PIC: Record<string, string> = { judge: 'judge_mara', pal: 'pal_mara', eve: 'eve_mara' };
export function albumHtml(open: number, own: Land, esc: (x: string) => string, icon: (n: string) => string): string {
  const got = seenPicks(), all = albumCount();
  const chapters = Array.from({ length: SAGA_CHAPTERS }, (_, i) => i + 1).map((ch) => {
    const list = SAGA_SCENES.filter((q) => q.ch === ch), have = list.filter((q) => tried(got, q.id, q.opt.length)).length;
    const tiles = ch !== open ? '' : `<ul class="storybook">${list.map((q) => { const n = tried(got, q.id, q.opt.length); return n
      ? `<li class="got">${cardPic('', 'scene:' + (PIC[q.id] ?? q.id), own, own)}<b>${esc(t('sg_' + q.id))}</b><small>${esc(t('sg_al_opt', { n, m: q.opt.length }))}</small></li>`
      : `<li><i>${icon('Lock')}</i><b>${esc(t('sg_al_none'))}</b><small>${esc(albumHint(q.id))}</small></li>`; }).join('')}</ul>`;
    return `<button data-a="sagaAlbum" data-v="${ch}" aria-expanded="${ch === open}">${icon(ch === open ? 'ArrowDown' : 'ArrowRight')}<span>${esc(`${t('sg_chapter', { n: ch })}: ${have ? t('sg_ch' + ch) : '?'}`)}</span><small>${have}/${list.length}</small></button>${tiles}`;
  }).join('');
  return `<h3>${esc(t('sg_al'))}</h3><p class="hint">${esc(t('sg_al_t', all))}</p><div class="albumlist">${chapters}</div>`;
}
