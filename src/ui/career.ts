// Beförderung eines Generals: Bildnis, Stufe und die Wahl zwischen zwei Begabungen und einer Ehrung.

import { generalLevel, HONOUR_STAB, promotion, talentChoices, type GeneralTrait } from '../sim';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import type { WinCtx } from './windows';

const ICON: Record<GeneralTrait | 'honour', string> = { attack: 'Swords', defence: 'Shield', march: 'FastForward', siege: 'Castle', morale: 'Flag', honour: 'Medal' };
/** Alle Begabungen eines Generals als Text. */
export const talents = (g: { trait: GeneralTrait; extra?: GeneralTrait[] }): string => [g.trait, ...(g.extra ?? [])].map((x) => t('gt_' + x)).join(', ');
export function careerCard(c: WinCtx): string {
  const { s, esc } = c, a = promotion(s)!, g = a.gen!, lvl = generalLevel(g.xp);
  const btn = (pick: GeneralTrait | 'honour', label: string, sub: string) => `<button data-cmd="${esc(JSON.stringify({ t: 'promote', id: a.id, pick }))}">${c.icon(ICON[pick])}<span>${esc(label)}<small>${esc(sub)}</small></span></button>`;
  return `<div class="offer waraim career" role="dialog"><div class="genline">${portraitHtml(g.name, g.trait, lvl)}<span><b>${esc(g.name)}</b><small>${esc(`${talents(g)}, ${t('genLevel', { n: lvl })}`)}</small></span></div><p>${esc(t('caText', { n: g.xp }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.career}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_career'))}</small></span></button>${talentChoices(a).map((x) => btn(x, t('caLearn', { x: t('gt_' + x) }), t('gtd_' + x))).join('')}${btn('honour', t('caHonour'), t('caHonourSub', { n: HONOUR_STAB }))}</div><button class="link" data-a="selArmy" data-v="${a.id}">${esc(t('caShow'))}</button></div>`;
}
