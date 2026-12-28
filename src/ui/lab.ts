// Durchbrüche: Karte mit drei Ideen der Labore, dieselbe Auswahl steht im Forschungsfenster.

import { LAB_BY_ID, labCost, labOffer, researchRate, scholarMate } from '../sim';
import { techHtml, topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { fxHtml, hint, type WinCtx } from './windows';

const days = (c: WinCtx, id?: string) => Math.max(1, Math.ceil(labCost(c.s, c.s.player) / Math.max(0.01, researchRate(c.s, c.s.player, id))));
/** Was der Partner im Forschungsbund schon geschafft hat, geht schneller. */
const helped = (c: WinCtx, id: string): string => { const by = scholarMate(c.s); return by >= 0 && c.s.countries[by].labs?.includes(id) ? `<small class="good">${c.esc(t('lab_mate', { c: c.name(by), n: days(c, id) }))}</small>` : ''; };
const btn = (c: WinCtx, id: string) => `<button data-cmd="${c.esc(JSON.stringify({ t: 'research', id }))}">${techHtml(id)}<span>${c.esc(t('tech_' + id))}<small>${c.esc(t('xt_' + id))}</small><small>${fxHtml(LAB_BY_ID[id].fx, c)}</small>${helped(c, id)}</span></button>`;
export function labCard(c: WinCtx): string {
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('lab', 'lab:ask')}<b>${c.esc(t('lab_t'))}</b><p>${c.esc(t('lab_p', { n: days(c, labOffer(c.s, c.s.player).find((x) => !helped(c, x))) }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.lab}">${c.icon('Play')}<span>${c.esc(t('spr_go'))}<small>${c.esc(t('dls_go_lab'))}</small></span></button>${labOffer(c.s, c.s.player).map((id) => btn(c, id)).join('')}</div></div>`;
}
/** Im Forschungsfenster: die Auswahl, solange nichts läuft, und alle bisherigen Durchbrüche. */
export function labHtml(c: WinCtx): string {
  const k = c.s.countries[c.s.player], had = k.labs ?? [], list = k.research ? [] : labOffer(c.s, c.s.player);
  return `${list.length ? `<h3>${c.esc(t('lab_t'))}</h3>${hint(c, t('lab_p', { n: days(c, labOffer(c.s, c.s.player).find((x) => !helped(c, x))) }))}<div class="aims labs">${list.map((id) => btn(c, id)).join('')}</div>` : ''}${had.length ? `<h3>${c.esc(t('lab_had'))}</h3><ul class="labhad">${[...new Set(had)].map((id) => { const n = had.filter((x) => x === id).length; return `<li>${techHtml(id)}<span><b>${c.esc(t('tech_' + id))}${n > 1 ? ` (${n}×)` : ''}</b><small>${fxHtml(Object.fromEntries(Object.entries(LAB_BY_ID[id].fx).map(([k, v]) => [k, v! * n])), c)}</small></span></li>`; }).join('')}</ul>` : ''}`;
}
