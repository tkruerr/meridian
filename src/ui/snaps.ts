// Fotoalbum: Jeder große Augenblick (hour:<…>), der in einem Film zu sehen war, klebt danach als Foto unter „Aufträge“, „Erfolge“.
// Gemerkt wird im Browser, über alle Partien hinweg, mit den Fahnen von damals. Leere Plätze verraten, was es noch zu erleben gibt.

import type { Film } from './cinema';
import type { Land, Shot } from './filmset';
import { t } from './i18n';

export const SNAP_SHELVES = {
  war: ['throne', 'fled', 'eraser', 'breach', 'help', 'pin', 'sealed', 'home', 'leave', 'held', 'wet', 'trap', 'loot', 'raft', 'spring'],
  world: ['brink', 'thaw', 'wall', 'league', 'apart', 'union', 'wedge', 'truce', 'calm', 'kept', 'pals', 'rival', 'against', 'yield', 'freed', 'world'],
  home: ['crown', 'statue', 'cup', 'summit', 'gold', 'dim', 'alone', 'pinky', 'torn', 'back', 'free', 'gone', 'rise', 'choose', 'slip'],
  deed: ['sight', 'heroes', 'route', 'exit', 'pole', 'late', 'soup', 'bars', 'fizzle'],
} as const;
type Shelf = keyof typeof SNAP_SHELVES;
export const SNAP_TABS = Object.keys(SNAP_SHELVES) as Shelf[];
export const SNAP_IDS: readonly string[] = SNAP_TABS.flatMap((k) => [...SNAP_SHELVES[k]]);
/** Platz im Album: Die drei Stufen des Treppchens sind ein Foto */
export const snapOf = (hour: string): string => hour.replace(/^cup\d$/, 'cup');
/** h: das Bild, own und foe: die Länder von damals */
export interface Snap { h: string; own: Land; foe?: Land }

const KEY = 'meridian.snaps';
const small = (l: Land): Land => ({ tag: l.tag, color: [...l.color] });
let book: Record<string, Snap> = (() => { try { const x = JSON.parse(localStorage.getItem(KEY) || '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } })();
export const snapBook = (): Readonly<Record<string, Snap>> => book;
export const snapCount = (): number => SNAP_IDS.filter((id) => book[id]).length;
/** Das Albumfoto zu einem Bild. Wechselt sich eine Szene mit anderen ab, trägt sie ihr Foto unter photo bei sich: Der Augenblick zählt trotzdem. */
export const photoOf = (s: Shot): Extract<Shot, { k: 'question' }> | null => { const v = 'photo' in s && s.photo ? s.photo : s; return v.k === 'question' && v.what === 'one' && v.id.startsWith('hour:') ? v : null; };
/** Klebt ein Bild ein und liefert die Zeile für den Film, wenn es neu ist */
export function snap(shot: Shot): string {
  const s = photoOf(shot); if (!s) return '';
  const h = s.id.slice(5), id = snapOf(h); if (book[id] || !SNAP_IDS.includes(id)) return '';
  book = { ...book, [id]: { h, own: small(s.own), ...(s.foe ? { foe: small(s.foe) } : {}) } };
  try { localStorage.setItem(KEY, JSON.stringify(book)); } catch { /* kein Speicher */ }
  const k = SNAP_TABS.find((x) => (SNAP_SHELVES[x] as readonly string[]).includes(id))!; if (SNAP_SHELVES[k].every((x) => book[x])) party = k;
  return t('sn_new', { n: snapCount(), m: SNAP_IDS.length });
}
let party: Shelf | undefined;
/** Ist gerade eine Seite voll geworden, gibt es dafür genau einmal einen kleinen Film: fünf Fotos der Seite an der Wand */
export function snapParty(): Film | null {
  const k = party; party = undefined; if (!k) return null;
  const five = SNAP_SHELVES[k].slice(0, 5).map((id) => book[id]), all = snapCount() >= SNAP_IDS.length;
  const beats = [{ shot: { k: 'question', what: 'cards', id: '', ids: five.map((x) => 'hour:' + x.h), foes: five.map((x) => x.foe), own: five[4].own } as Shot, chap: t('sn_t'), text: `${t('sn_full', { p: t('sn_s_' + k), n: SNAP_SHELVES[k].length })} ${t(all ? 'sn_r4' : 'sn_full2')}`, sound: 'triumph' as const }];
  return { playable: false, next: () => beats.shift() ?? null };
}
export const snapShot = (x: Snap): Shot => ({ k: 'question', what: 'one', id: 'hour:' + x.h, own: x.own, foe: x.foe });
/** Ein Foto groß ansehen */
export function snapFilm(i: number): Film | null {
  const id = SNAP_IDS[i], x = book[id]; let shown = false;
  return x ? { playable: false, next: () => (shown ? null : ((shown = true), { shot: snapShot(x), chap: t('sn_t'), title: t('sn_' + id), text: t('sn_look') })) } : null;
}
let tab: Shelf = 'war', flip = -1;
/** Leeren Platz umdrehen: Die Rückseite verrät, wie das Foto entsteht */
export const flipSnap = (i: number): void => { flip = flip === i ? -1 : i; };
export const pickSnaps = (i: number): void => { tab = SNAP_TABS[i] ?? 'war'; flip = -1; };
export function snapsHtml(esc: (s: string) => string, thumb: (key: string, pic: Shot) => string): string {
  const n = snapCount(), rank = n >= SNAP_IDS.length ? 4 : n >= 35 ? 3 : n >= 18 ? 2 : n >= 6 ? 1 : 0;
  return `<h3>${esc(t('sn_t'))} · ${n} / ${SNAP_IDS.length}</h3><p class="hint">${esc(t('sn_r' + rank))}</p><div class="shelves">${SNAP_TABS.map((k, i) => `<button data-a="snaps" data-v="${i}" aria-pressed="${k === tab}" class="${k === tab ? 'on' : ''}">${esc(t('sn_s_' + k))}<small>${SNAP_SHELVES[k].filter((id) => book[id]).length} / ${SNAP_SHELVES[k].length}</small></button>`).join('')}</div>
    <div class="album snaps">${[...SNAP_SHELVES[tab]].sort((a, b) => +!book[a] - +!book[b]).map((id) => { const x = book[id], name = `<figcaption><b>${esc(t('sn_' + id))}</b></figcaption>`; return x ? `<figure class="on"><button data-a="snap" data-v="${SNAP_IDS.indexOf(id)}"><img alt="" ${thumb(`snap-${x.h}-${x.own.tag}-${x.foe?.tag ?? ''}`, snapShot(x))}>${name}</button></figure>` : `<figure><button data-a="snapFlip" data-v="${SNAP_IDS.indexOf(id)}" aria-expanded="${SNAP_IDS[flip] === id}">${SNAP_IDS[flip] === id ? `<i class="snapback">${esc(t('sh_' + id))}</i>` : '<i aria-hidden="true">?</i>'}${name}</button></figure>`; }).join('')}</div>`;
}
