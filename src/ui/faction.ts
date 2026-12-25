// Kräfte im Land im Fenster „Staat“: Stimmung, Gründe und die laufende Forderung.

import { ANGRY, BREAK_STAB, ENVY, FACTIONS, FACTION_FX, HAPPY, KEEP, REFUSE, RIVAL, demandDef, demandGold, demandState, factionTarget, type FactionId, type Fx } from '../sim';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import type { WinCtx } from './windows';

const ICON: Record<FactionId, string> = { army: 'Swords', trade: 'Coins', people: 'Users', science: 'FlaskConical' };
const signed = (v: number) => (v > 0 ? '+' : '−') + Math.abs(v);

/** Sprecher einer Kraft; jedes Land hat eigene Gesichter. */
const face = (c: WinCtx, f: FactionId) => portraitHtml(`${f}${c.s.countries[c.s.player].tag}`, f === 'army' ? 'attack' : f, f === 'army' ? 4 : 0);

export function factionHtml(c: WinCtx, fxText: (fx: Fx) => string): string {
  const { s, esc } = c, x = s.factions;
  if (!x) return '';
  const row = (f: FactionId) => {
    const v = Math.round(x.mood[f]), tg = factionTarget(s, f), fx = v >= HAPPY ? FACTION_FX[f].good : v <= ANGRY ? FACTION_FX[f].bad : null;
    const why = tg.parts.map((p) => `<span class="fx ${p.v > 0 ? 'good' : 'bad'}">${esc(t('fp_' + p.key))} ${signed(p.v)}</span>`).join(' ');
    const effect = fx ? t('faNow', { fx: fxText(fx) }) : t('faAt', { n: HAPPY, fx: fxText(FACTION_FX[f].good) });
    return `<li>${face(c, f)}<span class="grow"><b>${c.icon(ICON[f])}${esc(t('fa_' + f))} ${v}${tg.value === v ? '' : ` ${tg.value > v ? '↗' : '↘'} ${tg.value}`}</b><span class="bar ${v <= ANGRY ? 'low' : v >= HAPPY ? 'ok' : ''}"><i style="width:${v}%"></i></span><small>${esc(effect)}</small><span class="why">${why}</span></span></li>`;
  };
  return `<h3>${esc(t('factions'))}</h3>${demandHtml(c)}<ul class="rows factions">${FACTIONS.map(row).join('')}</ul><p class="hint">${esc(t('faHint', { a: HAPPY, b: ANGRY }))}</p>`;
}
export const demandText = (id: string, goal: number): string => t('fd_' + id, { n: goal });
function demandHtml(c: WinCtx): string {
  const { s, esc } = c, d = s.factions!.demand;
  if (!d) return '';
  const st = demandState(s)!, cmd = (yes: boolean) => esc(JSON.stringify({ t: 'demand', yes }));
  const head = `${face(c, d.f)}<b>${c.icon(ICON[d.f])}${esc(t('faWants', { f: t('fa_' + d.f) }))}</b><p>${esc(demandText(d.id, d.goal))}</p>`;
  if (d.yes) return `<div class="demand">${head}<p class="hint">${esc(t('faDue', { date: c.fdate(d.until), a: Math.floor(st.have), b: d.goal }))}${d.id === 'nowar' || demandDef(d.id).end ? ' ' + esc(t('faEnd')) : ''}</p></div>`;
  return `<div class="demand">${head}<p class="hint">${esc(t('faOffer', { days: demandDef(d.id).days, keep: KEEP, v: c.fmt(demandGold(s)), stab: BREAK_STAB, rival: t('fa_' + RIVAL[d.f]), envy: -ENVY }))}</p>
    <div class="row"><button data-cmd="${cmd(true)}">${esc(t('faYes'))}</button><button data-cmd="${cmd(false)}">${esc(t('faNo', { n: REFUSE }))}</button></div><p class="hint">${esc(t('faAnswer', { date: c.fdate(d.until) }))}</p></div>`;
}
