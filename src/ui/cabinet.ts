// Kabinett: Karte zur Besetzung eines Amtes, Karte zu einer Affäre und die Übersicht im Fenster „Staat“.

import { AFFAIR_DAYS, BACK_STAB, DROP_STAB, FIRE_STAB, HUSH_LEAK, LEAK_STAB, MINISTERS, POSTS, candidates, hushCost, ministerFx, openPost, veteran, type AffairAct, type Fx, type MinisterId } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { cmdBtn, fxText, signed, type WinCtx } from './windows';

const face = (name: string, id: MinisterId, vet = false) => portraitHtml(name, MINISTERS[id].look, vet ? 3 : 1);
const both = (c: WinCtx, id: MinisterId, vet = false): string => {
  const fx = ministerFx(id, vet), up = Object.fromEntries(Object.entries(fx).filter(([k]) => k in MINISTERS[id].up)) as Fx;
  return `<span class="fx good">${c.esc(fxText(up))}</span> <span class="fx bad">${c.esc(fxText(MINISTERS[id].down))}</span>`;
};
export function cabinetCard(c: WinCtx): string {
  const { s, esc } = c, post = openPost(s)!;
  const list = candidates(s, post).map((x) => `<button data-cmd="${esc(JSON.stringify({ t: 'hire', id: x.id }))}">${face(x.name, x.id)}<span>${esc(x.name)}, ${esc(t('mi_' + x.id))}<small>${both(c, x.id)}</small></span></button>`).join('');
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('cab_' + post, 'cabinet:' + post)}<b>${esc(t('cab_' + post))}</b><p>${esc(t('cabText'))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.cabinet}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_cabinet'))}</small></span></button>${list}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'hire', id: '' }))}">${esc(t('cabLater'))}</button></div>`;
}
export function affairCard(c: WinCtx): string {
  const { s, esc } = c, a = s.cabinet!.affair!, m = s.cabinet!.in[a.post]!, cost = hushCost(s), poor = s.countries[s.player].treasury < cost;
  const btn = (act: AffairAct, ic: string, n: Record<string, string | number>, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'affair', act }))}" ${off ? 'disabled' : ''}>${c.icon(ic)}<span>${esc(t('af_' + act))}<small>${esc(t(off ? 'bb_gold' : 'afd_' + act, n))}</small></span></button>`;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('cab_affair', 'affair:ask')}<div class="genline">${face(m.name, m.id, veteran(s, a.post))}<span><b>${esc(t('af_title'))}</b><small>${esc(`${m.name}, ${t('cabp_' + a.post)}`)}</small></span></div><p>${esc(t('af_kind' + a.kind, { name: m.name }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.affair}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_affair'))}</small></span></button>${btn('back', 'Shield', { v: signed(BACK_STAB) })}${btn('drop', 'UserX', { v: signed(DROP_STAB) })}${btn('hush', 'Coins', { v: c.fmt(cost), p: Math.round(HUSH_LEAK * 100), w: signed(LEAK_STAB) }, poor)}</div><small class="hint">${esc(t('af_wait', { date: c.fdate(a.until), n: AFFAIR_DAYS }))}</small></div>`;
}
const SEAT: Record<(typeof POSTS)[number], string> = { eco: 'Coins', war: 'Swords', dip: 'Handshake' }; // Zeichen für ein leeres Amt
export function cabinetHtml(c: WinCtx): string {
  const { s, esc } = c, k = s.cabinet;
  const rows = POSTS.map((x) => {
    const m = k?.in[x];
    if (!m) return `<li><span class="seat"><svg viewBox="0 0 56 56" aria-hidden="true"><ellipse cx="28" cy="22" rx="9" ry="11"/><path d="M5 56q1-17 16-20h14q15 3 16 20z"/></svg>${c.icon(SEAT[x])}</span><span class="grow"><b>${esc(t('cabp_' + x))}</b><small>${esc(t('cabEmpty'))}</small></span></li>`;
    const vet = veteran(s, x), busy = k!.affair?.post === x;
    return `<li>${face(m.name, m.id, vet)}<span class="grow"><b>${esc(m.name)}</b> <span class="hint">${esc(t('cabp_' + x))}, ${esc(t('mi_' + m.id))}${vet ? `, ${esc(t('cabVet'))}` : ''}</span><small>${both(c, m.id, vet)}</small></span>${cmdBtn(c, esc(t('cabFire')), { t: 'fire', post: x }, busy ? t('af_title') : '', t('cabFireHint', { v: signed(FIRE_STAB) }))}</li>`;
  }).join('');
  return `<h3>${esc(t('cab'))}</h3><ul class="rows">${rows}</ul><p class="hint">${esc(t('cabHint'))}</p>`;
}
