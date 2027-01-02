// Gruppen: bis zu fünf Sammlungen eigener Armeen, die ein Knopf oder eine Taste wieder auswählt. Sie stehen im Spielstand, haben aber auf Regeln und Gegner keine Wirkung.

import type { GameState } from '../sim';
import { t } from './i18n';

export const SQUADS = 5, SQUAD_KEY = 5; // Tasten 5 bis 9, denn 1 bis 4 stellen das Tempo ein
export const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
type S = Pick<GameState, 'armies' | 'player' | 'squads'>;

/** Armeen einer Gruppe, die es noch gibt. */
export function squadIds(s: S, i: number): number[] {
  const ids = new Set(s.squads?.[i] ?? []);
  return ids.size ? s.armies.filter((a) => a.owner === s.player && ids.has(a.id)).map((a) => a.id) : [];
}
/** Merkt sich eine Auswahl als Gruppe; ohne Nummer als nächste freie. Jede Armee gehört zu höchstens einer Gruppe. Liefert die Nummer oder -1. */
export function keepSquad(s: S, ids: Iterable<number>, at = freeSquad(s)): number {
  const pick = new Set(ids), own = s.armies.filter((a) => a.owner === s.player && pick.has(a.id)).map((a) => a.id);
  if (at < 0 || at >= SQUADS || !own.length) return -1;
  s.squads = ROMAN.map((_, i) => (i === at ? own : squadIds(s, i).filter((id) => !pick.has(id))));
  return at;
}
export function dropSquad(s: S, i: number): void {
  const next = ROMAN.map((_, k) => (k === i ? [] : squadIds(s, k)));
  if (next.some((x) => x.length)) s.squads = next; else delete s.squads;
}
export const freeSquad = (s: S): number => ROMAN.findIndex((_, i) => !squadIds(s, i).length);
/** Welche Gruppe ist genau so gewählt? */
export function squadOn(s: S, picked: ReadonlySet<number>): number {
  return ROMAN.findIndex((_, i) => { const x = squadIds(s, i); return x.length > 0 && x.length === picked.size && x.every((id) => picked.has(id)); });
}

/** Leiste im Panel: ein Knopf je Gruppe, dazu Merken oder Vergessen. Merken geht ohne Gruppen erst, wenn mehrere Armeen gewählt sind. */
export function squadBar(s: S, picked: ReadonlySet<number>, c: { esc: (v: unknown) => string; icon: (n: string) => string; fmt: (v: number) => string; touch: boolean; adding?: boolean }): string {
  const all = ROMAN.map((_, i) => squadIds(s, i)), some = all.some((x) => x.length), on = squadOn(s, picked), mine = s.armies.filter((a) => a.owner === s.player && picked.has(a.id)).length;
  const more = mine > 0 && s.armies.some((a) => a.owner === s.player && !picked.has(a.id)) ? `<button class="alt" data-a="addArmy" aria-pressed="${!!c.adding}" title="${c.esc(t(c.touch ? 'sqd_more_t' : 'sqd_more_k'))}">${c.icon('Plus')}${c.esc(t('sqd_more'))}</button>` : '';
  if (!some && mine < 2 && !more) return '';
  const chips = all.map((ids, i) => {
    if (!ids.length) return '';
    const men = s.armies.reduce((n, a) => n + (ids.includes(a.id) ? a.strength : 0), 0), tip = t('sqd_tip', { g: ROMAN[i], n: ids.length }) + (c.touch ? '' : ' ' + t('sqd_key', { k: i + SQUAD_KEY }));
    return `<button data-a="squad" data-v="${i}" aria-pressed="${i === on}" title="${c.esc(tip)}" aria-label="${c.esc(tip)}"><b>${ROMAN[i]}</b><small>${c.esc(c.fmt(men))}</small></button>`;
  }).join('');
  const free = freeSquad(s), act = on >= 0 ? `<button class="alt" data-a="squadDrop" data-v="${on}">${c.icon('X')}${c.esc(t('sqd_drop'))}</button>` : mine > (some ? 0 : 1) && free >= 0 ? `<button class="alt" data-a="squadKeep" title="${c.esc(t('sqd_keep_s') + (c.touch ? '' : ' ' + t('sqd_keep_key', { k: free + SQUAD_KEY })))}">${c.icon('Users')}${c.esc(t('sqd_keep'))}</button>` : '';
  return `<div class="squads" role="group" aria-label="${c.esc(t('sqd'))}">${chips}${more}${act}</div>`;
}
