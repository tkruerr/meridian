// Karte zu einem Weltereignis: was geschieht und wie das eigene Land damit umgeht.

import { answerGold, answersFor, type Answer, type Fx } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { spend: 'Coins', save: 'Scale', close: 'Shield', open: 'Users', build: 'Factory', feast: 'Star', ration: 'Truck', drill: 'ArrowLeftRight', relief: 'Heart', share: 'Handshake', labs: 'FlaskConical', apply: 'Building2', convoy: 'Ship', raid: 'Anchor' };
const ART: Record<string, string> = { crisis: 'slump', plague: 'we_plague', boom: 'festival', oilshock: 'oilfind', drought: 'harvest', breakthrough: 'startup', pirates: 'we_pirates' };
function effects(c: WinCtx, a: Answer): string {
  const gold = answerGold(c.s, a), out: string[] = [];
  if (a.fx) out.push(fxText(a.fx as Fx));
  if (a.stab) out.push(`${signed(a.stab)} ${t('awStab')}`);
  if (a.rel) out.push(`${signed(a.rel)} ${t('awRel')}`);
  if (a.threat) out.push(`${signed(a.threat)} ${t('awThreat')}`);
  if (gold) out.push(t(gold > 0 ? 'awCost' : 'awGain', { v: c.fmt(Math.abs(gold)) }));
  return out.join(' · ');
}
export function answerCard(c: WinCtx): string {
  const { s, esc } = c, w = s.worldEvent!;
  const btns = answersFor(s).map((a) => `<button data-cmd="${esc(JSON.stringify({ t: 'answer', id: a.id }))}" ${answerGold(s, a) > Math.max(0, s.countries[s.player].treasury) ? 'disabled' : ''}>${c.icon(ICON[a.id])}<span>${esc(t('aw_' + w.kind + '_' + a.id))}<small>${esc(effects(c, a))}</small></span></button>`).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(ART[w.kind], 'answer:' + w.kind)}<b>${esc(t('awt_' + w.kind))}</b><p>${esc(t('sit_world_' + w.kind, { cont: w.continent ? t('cont_' + w.continent) : '', date: c.fdate(w.until) }))} ${esc(t('awText'))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.answer}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_answer'))}</small></span></button>${btns}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'answer', id: 'none' }))}">${esc(t('awNone'))}</button></div>`;
}
