// Album der Kampagne: welche Szenen und Antworten schon erlebt sind, über alle Partien hinweg.

import { SAGA_CHAPTERS, SAGA_RIDDLES, SAGA_SCENES, SAGA_TASKS, type Saga } from '../sim';
import { cardPic } from './cardpic';
import type { Land } from './filmset';
import { t } from './i18n';

const KEY = 'meridian.saga.album';
const VALID = new Set(SAGA_SCENES.flatMap((q) => q.opt.map((_, i) => `${q.id}_${i}`)));
export function seenPicks(): Set<string> {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return new Set(Array.isArray(v) ? v.filter((k): k is string => VALID.has(k)) : []); } catch { return new Set(); }
}
/** Rätsel, die schon einmal ohne den sicheren Umweg gelöst wurden, über alle Partien hinweg. */
const WISE = 'meridian.saga.riddles';
export function solved(): Set<string> {
  try { const v: unknown = JSON.parse(localStorage.getItem(WISE) ?? '[]'); return new Set(Array.isArray(v) ? SAGA_RIDDLES.filter((id) => v.includes(id)) : []); } catch { return new Set(); }
}
/** Aufgaben über alle Partien hinweg: id_0 geschafft, id_1 gescheitert. */
const DEEDS = 'meridian.saga.tasks', DEED = new Set(SAGA_TASKS.flatMap((q) => [q.id + '_0', q.id + '_1']));
export function seenTasks(): Set<string> {
  let got: Set<string>;
  try { const v: unknown = JSON.parse(localStorage.getItem(DEEDS) ?? '[]'); got = new Set(Array.isArray(v) ? v.filter((k): k is string => DEED.has(k)) : []); } catch { got = new Set(); }
  // Ältere Alben kennen nur Szenen: Führt zu einer gesehenen Szene allein der Erfolg einer Aufgabe, dann ist sie geschafft
  const picks = seenPicks();
  for (const q of SAGA_TASKS) if (SAGA_SCENES.find((k) => k.id === q.won)?.opt.some((_, i) => picks.has(`${q.won}_${i}`)) && SAGA_TASKS.every((k) => k === q ? k.lost !== q.won : k.won !== q.won && k.lost !== q.won) && !SAGA_SCENES.some((k) => k.opt.some((o) => o.next === q.won))) got.add(q.id + '_0');
  return got;
}
/** Nimmt alle bisherigen Antworten einer Geschichte auf, auch die aus einem älteren Spielstand. */
export function keepPicks(x: Pick<Saga, 'log' | 'wise'>): void {
  const known = solved(), wise = SAGA_RIDDLES.filter((id) => known.has(id) || x.wise?.includes(id));
  if (wise.length > known.size) try { localStorage.setItem(WISE, JSON.stringify(wise)); } catch { /* ohne Speicher zählt niemand mit */ }
  const did = seenTasks(), deeds = new Set([...did, ...x.log.map((l) => `${l.id}_${l.opt}`).filter((k) => DEED.has(k))]);
  if (deeds.size > did.size) try { localStorage.setItem(DEEDS, JSON.stringify([...deeds])); } catch { /* ohne Speicher bleibt die Liste leer */ }
  const old = seenPicks(), all = new Set([...old, ...x.log.map((l) => `${l.id}_${l.opt}`).filter((k) => VALID.has(k))]);
  if (all.size === old.size) return;
  try { localStorage.setItem(KEY, JSON.stringify([...all])); } catch { /* ohne Speicher bleibt das Album leer */ }
}
const tried = (got: Set<string>, id: string, n: number): number => Array.from({ length: n }, (_, i) => +got.has(`${id}_${i}`)).reduce((a, b) => a + b, 0);
/** Antworten einer Szene, die in früheren Partien liegen blieben; leer, wenn die Szene selbst neu ist. */
export function untried(id: string, n: number): number[] {
  const got = seenPicks(), left = Array.from({ length: n }, (_, i) => i).filter((i) => !got.has(`${id}_${i}`));
  return left.length < n ? left : [];
}
/** Zwischenspiele, die beim nächsten Mal warten dürfen. Was noch zu einer unbekannten Szene oder einem unbekannten Ende führt, zählt nicht dazu. */
export function knownSides(ends: readonly string[]): string[] {
  const got = seenPicks(), seen = (id: string): boolean => !!tried(got, id, SAGA_SCENES.find((q) => q.id === id)!.opt.length);
  const open: Record<string, boolean> = { bird: !seen('words') || !seen('perch') || !ends.includes('bird'), goat: !ends.includes('goat'), choir: !ends.includes('song') };
  return SAGA_SCENES.filter((q) => q.during && seen(q.id) && !open[q.id]).map((q) => q.id);
}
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
/** Rätsel: Das Album weiß nur, was gewählt wurde, nicht, ob es stimmte. Also steht dort keine Folge. */
const RIDDLES: ReadonlySet<string> = new Set(SAGA_RIDDLES);
/** Aufgeschlagene Szene: die eigenen Antworten mit Bild und Folge. Was noch keiner probiert hat, bleibt ein Fragezeichen. */
function albumPage(q: (typeof SAGA_SCENES)[number], got: Set<string>, own: Land, esc: (x: string) => string): string {
  const v = { foe: t('sg_al_foe'), pal: t('sg_al_pal'), m: 'Dragan', row: '1, 2, 3', d0: '?', d1: '?', d2: '?', w0: '?', w1: '?', w2: '?', h0: '?', h1: '?', h2: '?' };
  return `<li class="page"><ul>${q.opt.map((_, i) => { const k = `${q.id}_${i}`, after = RIDDLES.has(q.id) && i < 3 ? '' : t('sg_re_' + k); return got.has(k)
    ? `<li>${cardPic('', 'saga:' + k, own, own)}<span><b>${esc(t('sg_' + k, v))}</b>${!after || after === 'sg_re_' + k ? '' : `<small>${esc(after)}</small>`}</span></li>`
    : `<li class="off"><i>?</i><span><b>${esc(t('sg_al_untried'))}</b></span></li>`; }).join('')}</ul></li>`;
}
/** Die Aufgaben eines Kapitels: geschafft, gescheitert oder noch nie versucht, dann mit der Szene, die dorthin führt. */
function taskList(ch: number, did: Set<string>, esc: (x: string) => string, icon: (n: string) => string): string {
  return `<ul class="deeds">${SAGA_TASKS.filter((q) => q.ch === ch).map((q) => {
    const won = did.has(q.id + '_0'), lost = did.has(q.id + '_1'), from = SAGA_SCENES.find((k) => k.opt.some((o) => o.next === q.id));
    return `<li class="${won ? 'won' : lost ? 'lost' : ''}">${icon(won ? 'Check' : lost ? 'X' : 'Lock')}<span><b>${esc(t(won || lost ? 'sg_' + q.id : 'sg_al_never'))}</b><small>${esc(won || lost ? t(won ? 'sg_al_did' : 'sg_al_failed') : from ? t('sg_al_after', { x: t('sg_' + from.id) }) : '')}</small></span></li>`; }).join('')}</ul>`;
}
/** Wie viele Rätsel schon selbst gelöst sind, in einem Satz. */
export const wiseText = (n = solved().size): string => t(n === SAGA_RIDDLES.length ? 'sg_al_wiseAll' : 'sg_al_wise', { n, m: SAGA_RIDDLES.length });
/** open: aufgeklapptes Kapitel. page: aufgeschlagene Szene (Platz in SAGA_SCENES, ab 1) */
export function albumHtml(open: number, page: number, own: Land, esc: (x: string) => string, icon: (n: string) => string): string {
  const got = seenPicks(), all = albumCount(), won = solved(), wise = won.size, did = seenTasks();
  const chapters = Array.from({ length: SAGA_CHAPTERS }, (_, i) => i + 1).map((ch) => {
    const list = SAGA_SCENES.filter((q) => q.ch === ch), have = list.filter((q) => tried(got, q.id, q.opt.length)).length;
    const tiles = ch !== open ? '' : `<ul class="storybook">${list.map((q) => { const n = tried(got, q.id, q.opt.length); return n
      ? `<li class="got"><button data-a="sagaPage" data-v="${SAGA_SCENES.indexOf(q) + 1}" aria-expanded="${SAGA_SCENES[page - 1] === q}">${cardPic('', 'scene:' + (PIC[q.id] ?? q.id), own, own)}<b>${esc(t('sg_' + q.id))}</b><small>${esc(t('sg_al_opt', { n, m: q.opt.length }))}${RIDDLES.has(q.id) ? ` · ${esc(t(won.has(q.id) ? 'sg_al_right' : 'sg_al_open'))}` : ''}</small></button></li>${SAGA_SCENES[page - 1] === q ? albumPage(q, got, own, esc) : ''}`
      : `<li><i>${icon('Lock')}</i><b>${esc(t('sg_al_none'))}</b><small>${esc(albumHint(q.id))}</small></li>`; }).join('')}</ul><h4>${esc(t('sg_al_tasks'))}</h4>${taskList(ch, did, esc, icon)}`;
    return `<button data-a="sagaAlbum" data-v="${ch}" aria-expanded="${ch === open}">${icon(ch === open ? 'ArrowDown' : 'ArrowRight')}<span>${esc(`${t('sg_chapter', { n: ch })}: ${have ? t('sg_ch' + ch) : '?'}`)}</span><small>${have}/${list.length}</small></button>${tiles}`;
  }).join('');
  return `<h3>${esc(t('sg_al'))}</h3><p class="hint">${esc(t('sg_al_t', all))} ${esc(wiseText(wise))}</p><div class="albumlist">${chapters}</div>`;
}
