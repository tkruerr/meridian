// Post der Mächte: Seite im Fenster „Weltrat“ und eine Zeile in der Lage.

import { MAIL_ANSWERS, MAIL_LAUGH, mailOpen, styleOf, summitName, type GameState, type Letter, type MailAnswer } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { LOOK } from './summit';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<MailAnswer, string> = { warm: 'HeartHandshake', cool: 'Hand', cheeky: 'Flag' };
/** Anlässe, die immer wiederkehren, haben drei Fassungen, damit nicht zweimal derselbe Brief in der Liste steht. */
const OFTEN: readonly string[] = ['weak', 'rich', 'rise', 'chat'];
const version = (l: Letter): string => { const n = OFTEN.includes(l.why) ? Math.floor(l.day / 200) % 3 : 0; return n ? `_${n + 1}` : ''; };
const text = (l: Letter, name: (c: number) => string): string => t(`ml_${l.why}_${l.tone}${version(l)}`, { e: l.about === undefined ? '' : name(l.about) });
function letter(c: WinCtx, l: Letter, open: boolean): string {
  const { s, esc } = c, style = styleOf(s, l.c), who = summitName(s, l.c);
  const head = `<div class="genline">${portraitHtml(who, LOOK[style], 4)}<span><b>${esc(who)}</b><small>${flag(c, l.c)}${esc(c.name(l.c))}, ${esc(t('style_' + style))}, ${esc(c.fdate(l.day))}</small></span></div>`;
  const body = `<div class="paper"><blockquote>${esc(text(l, c.name))}</blockquote><i class="stamp" aria-hidden="true">${flag(c, l.c)}</i></div>`;
  if (!open) return `<li class="letter">${head}${body}${l.ans ? `<p class="hint">${esc(t('ml_you_' + l.ans))}</p><blockquote class="${l.v! > 0 ? 'good' : 'bad'}">${esc(t(`ml_re_${l.v! > 0 ? 'good' : 'bad'}_${style}`))}</blockquote><small class="hint">${esc(t('ch_rel', { v: signed(l.v!) }))}</small>` : `<p class="hint">${esc(t('ml_none'))}</p>`}</li>`;
  const btns = MAIL_ANSWERS.map((a) => `<button data-cmd="${esc(JSON.stringify({ t: 'mail', id: l.id, ans: a }))}">${c.icon(ICON[a])}<span>${esc(t('ml_' + a))}<small>${esc(t(`ml_${a}_s`, { v: signed(MAIL_LAUGH) }))}</small></span></button>`).join('');
  return `<li class="letter open">${head}${body}<div class="aims">${btns}</div><small class="hint">${esc(t('ml_hint_' + style))}</small></li>`;
}
export function mailHtml(c: WinCtx): string {
  const { s, esc } = c, list = (s.mail?.list ?? []).filter((l) => s.countries[l.c].alive), open = mailOpen(s);
  if (!s.cities) return '';
  if (!list.length) return `<div class="exhead">${topicHtml('fieldPost', 'poster:letters')}</div><h3>${esc(t('ml'))}</h3><p class="hint">${esc(t('ml_empty'))}</p><ul class="rows mailwhen">${([['Swords', 'ml_w_win'], ['Handshake', 'ml_w_ally'], ['Star', 'ml_w_wonder'], ['Coins', 'ml_w_rich'], ['Trophy', 'ml_w_rise']] as const).map(([i, k]) => `<li>${c.icon(i)}<span class="grow"><b>${esc(t(k))}</b><small>${esc(t(`${k}_s`))}</small></span></li>`).join('')}</ul><p class="hint">${esc(t('ml_w_why'))}</p>`;
  return `<h3>${esc(t('ml'))}</h3><p class="hint">${esc(t('ml_t'))}</p><ul class="letters">${list.map((l) => letter(c, l, open.includes(l))).join('')}</ul>`;
}
export function mailSituation(s: GameState, name: (c: number) => string): { cls: string; text: string; w: 'council'; pg: 'mail'; k: string }[] {
  return mailOpen(s).slice(0, 1).map((l) => ({ cls: 'good', text: t('sit_mail', { c: name(l.c), x: text(l, name) }), w: 'council', pg: 'mail', k: 'mail' + l.id }));
}
