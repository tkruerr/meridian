// Traditionen der Armeen: Karte zur Verleihung, Karte nach dem Untergang, Zeilen für Militärfenster und Armee.

import { CADRE_XP, FALLEN_ACTS, FALLEN_STAB, fallenBlock, legends, LORE_FX, LORE_GREAT, LORE_GROW, LORE_MAX, LORE_WINS, loreChoices, loreCity, loreDue, MOURN_STAB, OATH_BROKEN, OATH_DAYS, OATH_FX, OATH_KEPT, OATH_WINS, raiseCost, type Army, type FallenAct, type GameState, type LoreId } from '../sim';
import { topicHtml } from './art';
import { bannerHtml } from './banner';
import { DEAL_FILM } from './dealart';
import { lang, t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

const ACT_ICON: Record<FallenAct, string> = { raise: 'Flag', oath: 'Swords', mourn: 'HeartHandshake' };
export const loreName = (s: GameState, x: { id: LoreId; city: number }): string => t('lo_' + x.id, { x: s.cities![x.city]?.[lang()] ?? '' });
const loreFx = (id: LoreId, great = false): string => t(`lo_${id}_s`, { v: Math.round(LORE_FX[id] * (great ? LORE_GROW : 1) * 100) });

export function loreCard(c: WinCtx): string {
  const { s, esc } = c, a = loreDue(s)!, city = loreCity(s, a);
  const btn = (pick: LoreId | 'cadre', head: string, sub: string) => `<button data-cmd="${esc(JSON.stringify({ t: 'lore', id: a.id, pick }))}">${pick === 'cadre' ? `<i class="nobanner">${c.icon('GraduationCap')}</i>` : bannerHtml(pick)}<span>${esc(head)}<small>${esc(sub)}</small></span></button>`;
  const picks = loreChoices(a).map((id) => btn(id, loreName(s, { id, city }), loreFx(id)));
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('hero', 'lore:ask')}<b>${esc(t('lgTitle'))}</b><p>${esc(t('lgText', { n: a.hon!.n, x: s.cities![city][lang()], great: LORE_GREAT, max: LORE_MAX }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.lore}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_lore'))}</small></span></button>${picks.join('')}${btn('cadre', t('lo_cadre'), t('lo_cadre_s', { v: Math.round(CADRE_XP * 100) }))}</div><button class="link" data-a="selArmy" data-v="${a.id}">${esc(t('caShow'))}</button></div>`;
}
export function fallenCard(c: WinCtx): string {
  const { s, esc } = c, x = s.legend!.lost!;
  const n = { x: loreName(s, x), c: x.by >= 0 ? c.name(x.by) : '', v: c.fmt(raiseCost(s)), st: signed(MOURN_STAB), fx: fxText(OATH_FX), d: OATH_DAYS, w: OATH_WINS, k: signed(OATH_KEPT), b: signed(OATH_BROKEN), l: signed(FALLEN_STAB), n: x.n };
  const btns = FALLEN_ACTS.map((act) => {
    const no = fallenBlock(s, act);
    return `<button data-cmd="${esc(JSON.stringify({ t: 'fallen', act }))}" ${no ? 'disabled' : ''}>${c.icon(ACT_ICON[act])}<span>${esc(t('fa_' + act))}<small>${esc(t(no ? (no === 'gold' ? 'pe_no_gold' : 'fa_no_' + no) : `fa_${act}_s`, n))}</small></span></button>`;
  }).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('of_peace', 'fallen:ask', x.by)}${bannerHtml(x.id, 'lost')}<b>${esc(t('fa_title', n))}</b><p>${esc(t('fa_text', n))} ${esc(t('dl_until', { date: c.fdate(x.until) }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.fallen}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_fallen'))}</small></span></button>${btns}</div></div>`;
}
/** Eine Armee mit Namen oder auf dem Weg dorthin, für das Armeefenster. */
export function loreLine(c: WinCtx, a: Army): string {
  const { s, esc } = c;
  if (a.owner !== s.player) return '';
  if (a.lore) return `<p class="lore">${bannerHtml(a.lore.id, a.lore.n >= LORE_GREAT ? 'great' : 'new')}<span><b>${esc(loreName(s, a.lore))}</b><small>${esc(`${loreFx(a.lore.id, a.lore.n >= LORE_GREAT)} · ${t(a.lore.n >= LORE_GREAT ? 'lgWinsGreat' : 'lgWins', { n: a.lore.n, m: LORE_GREAT })}`)}</small></span></p>`;
  return a.hon && legends(s).length < LORE_MAX ? `<p class="hint">${esc(t('lgWay', { n: Math.min(a.hon.n, LORE_WINS), m: LORE_WINS }))}</p>` : '';
}
/** Abschnitt im Militärfenster. */
export function loreHtml(c: WinCtx): string {
  const { s, esc } = c, own = legends(s), o = s.legend?.oath;
  const rows = own.map((a) => `<li>${bannerHtml(a.lore!.id, a.lore!.n >= LORE_GREAT ? 'great' : 'new')}<button class="link grow" data-a="selArmy" data-v="${a.id}"><b>${esc(loreName(s, a.lore!))}</b> <span class="hint">${esc(loreFx(a.lore!.id, a.lore!.n >= LORE_GREAT))}</span></button><span>${esc(t('lgWins', { n: a.lore!.n, m: LORE_GREAT }))}</span></li>`).join('');
  const next = own.length < LORE_MAX ? s.armies.filter((a) => a.owner === s.player && !a.lore && a.hon).sort((x, y) => y.hon!.n - x.hon!.n)[0] : undefined;
  return `<h3>${esc(t('lgHead', { n: own.length, max: LORE_MAX }))}</h3>${rows ? `<ul class="rows">${rows}</ul>` : ''}${o ? `<p class="hint warn">${esc(t('lgOath', { x: loreName(s, o), c: c.name(o.foe), n: o.n, m: OATH_WINS, date: c.fdate(o.until) }))}</p>` : ''}<p class="hint">${esc(t('loreHint', { m: LORE_WINS }))}${next ? ' ' + esc(t('lgNext', { n: next.hon!.n, m: LORE_WINS })) : ''}</p>`;
}
/** Laufender Schwur in der Lageliste. */
export const loreSituation = (c: WinCtx): { cls: string; text: string; c: number }[] => {
  const o = c.s.legend?.oath;
  return o ? [{ cls: 'bad', text: t('lgOath', { x: loreName(c.s, o), c: c.name(o.foe), n: o.n, m: OATH_WINS, date: c.fdate(o.until) }), c: o.foe }] : [];
};
