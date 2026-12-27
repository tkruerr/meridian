// Fini, die Praktikantin: Karten für Kennenlernen, Lektion, Auftrag und den ersten echten Posten.

import { FINI_JOBS, FINI_LEARN, FINI_TRAITS, FINI_VICE, finiFit, finiHost, finiJobFx, finiLesson, finiOdds, finiOrder, finiPrize, finiRound, type FiniJob, type FiniTrait } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { percent, t } from './i18n';
import { fxText, signed, type WinCtx } from './windows';

const ICON: Record<FiniJob, string> = { brave: 'Swords', wit: 'FlaskConical', heart: 'Heart', vice: 'Trophy' };
const FULL = 18; // so viel ist mit einem einzigen Schwerpunkt ungefähr zu schaffen
export function finiCard(c: WinCtx): string {
  const { s, esc, fmt } = c, f = s.fini!, k = f.card!, pc = (v: number) => `${Math.round(v * 100)}${percent()}`, host = finiHost(s), n = { date: c.fdate(f.until!), x: FINI_LEARN, m: FINI_VICE, c: host < 0 ? '' : c.name(host) };
  const btn = (act: string, icon: string, title: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'fini', act }))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const prize = (x: FiniTrait): string => { const g = finiPrize(s, x); return [g.men && t('fni_men', { v: fmt(g.men) }), g.brain && t('fni_brain', { v: pc(g.brain) }), g.gold && t('fni_gold', { v: fmt(g.gold) }), g.rel && t('fni_rel', { ...n, v: signed(g.rel) }), g.stab && t('fni_stab', { v: signed(g.stab) })].filter(Boolean).join(', '); };
  const learn = (x: FiniTrait) => t('fni_learn', { t: t('fni_' + x), v: signed(FINI_LEARN) });
  const i = k === 'lesson' ? finiLesson(s) : k === 'quest' ? finiRound(s) : 0;
  const btns = k === 'meet' ? [btn('yes', 'HeartHandshake', t('fni_yes'), t('fni_yes_s')), btn('no', 'Hourglass', t('fni_no'), t('fni_no_s'))]
    : k === 'lesson' ? finiOrder(s).map((x) => btn(x, ICON[x], t(`fni_l${i}_${x}`), learn(x)))
    : k === 'quest' ? finiOrder(s).map((x) => btn(x, ICON[x], t(`fni_q${i}_${x}`), `${t('fni_odds', { v: pc(finiOdds(s, x)) })} · ${prize(x)}`))
    : FINI_JOBS.map((x) => btn(x, ICON[x], t('fni_job_' + x), finiFit(s, x) ? `${t('fni_ever')} ${fxText(finiJobFx(s, x))}` : t('fni_need', n), !finiFit(s, x)));
  const bars = k === 'meet' ? '' : `<div class="polarm fnibars">${FINI_TRAITS.map((x) => `<div class="mood"><span>${esc(t('fni_' + x))}</span><i><u style="width:${Math.min(100, (f[x] / FULL) * 100)}%"></u></i><b>${f[x]}</b></div>`).join('')}</div>`;
  const head = k === 'lesson' ? t(`fni_l${i}_h`) : t(`fni_${k}_h`), text = k === 'lesson' ? t(`fni_l${i}`) : k === 'quest' ? t('fni_q' + i) : t(`fni_${k}_t`);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(k === 'lesson' ? 'fini_l' + i : 'fini_' + k)}<div class="whois">${castHtml('fini')}<b>${esc(head)}</b></div><p>${esc(text)}</p>${bars}<div class="aims">${btns.join('')}</div><p class="hint">${esc(t(k === 'quest' ? 'fni_quest_n' : 'fni_until', n))}</p></div>`;
}
