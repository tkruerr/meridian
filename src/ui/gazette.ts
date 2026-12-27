// Der Palastkurier: Redaktionstisch mit drei Meldungen, Wahl des Tons und die gedruckte Titelseite.

import { GAZ_FINE, GAZ_OOPS, GAZ_RANKS, GAZ_REL, GAZ_STAB, GAZ_START, gazetteFx, gazetteGain, gazetteGroup, gazetteRank, gazetteRisk, gazetteSides, gazetteTones, type GazetteAct, type GazetteTale, type GazetteTone } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { percent, t } from './i18n';
import { cityName, fxText, signed, type WinCtx } from './windows';

const SCENE: Record<Exclude<GazetteTale['k'], 'fun'>, string> = { war: 'gaz_war', peace: 'gaz_peace', pact: 'gaz_pact', fall: 'gaz_war', bond: 'gaz_bond', free: 'gaz_free', marvel: 'gaz_marvel', pride: 'gaz_marvel', tech: 'gaz_tech', built: 'gaz_built', win: 'gaz_win' };
const ICON: Record<GazetteTone, string> = { fact: 'Check', side: 'Heart', loud: 'Megaphone' };
const headline = (c: WinCtx, x: GazetteTale, tone: GazetteTone): string => t(x.k === 'fun' ? `gaz_f${x.x}_${tone}` : `gaz_${x.k}_${tone}`, { a: x.a === undefined ? '' : c.name(x.a), b: x.b === undefined ? '' : c.name(x.b), city: x.city === undefined ? '' : cityName(c.s, x.city, c.lang), x: x.k === 'tech' ? t('tech_' + x.x) : x.k === 'marvel' || x.k === 'pride' ? t('wo_' + x.x) : '' });
export function gazetteCard(c: WinCtx): string {
  const { s, esc, fmt } = c, g = s.gazette!, k = g.card!, x = g.pick === undefined ? undefined : g.desk![g.pick], pc = (v: number) => `${Math.round(v * 100)}${percent()}`, num = (v: number) => fmt(v * 1000);
  const n = { v: num(g.fans), date: c.fdate(g.until!), r: pc(gazetteRisk(s)), l: pc(GAZ_OOPS), st: GAZ_FINE };
  const btn = (act: GazetteAct, at: number, icon: string, title: string, sub: string) => `<button data-cmd="${esc(JSON.stringify({ t: 'gazette', act, at }))}">${c.icon(icon)}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const next = GAZ_RANKS[gazetteRank(s)], now = fxText(gazetteFx(s));
  const bar = `<div class="thlead"><span>${esc(t('gaz_fans', n))}</span><i><u style="width:${Math.min(100, Math.round((g.fans / (next?.from ?? g.fans)) * 100))}%"></u></i><b>${esc(next ? t('gaz_next', { v: num(next.from), fx: fxText(next.fx) }) : now)}</b></div>`;
  const wrap = (pic: string, head: string, body: string, btns: string[], hint: string) => `<div class="offer dilemma waraim" role="dialog">${pic}<div class="whois">${castHtml('rita')}<b>${esc(head)}</b></div>${body}<div class="aims">${btns.join('')}</div><p class="hint">${esc(hint)}</p></div>`;
  if (k === 'desk') return wrap(topicHtml('gaz_desk'), t('gaz_desk_h'), `<p>${esc(g.n ? t('gaz_desk_t') : t('gaz_first', n))}</p>${bar}`, g.desk!.map((y, i) => btn('pick', i, { world: 'Earth', own: 'Landmark', fun: 'PawPrint' }[gazetteGroup(y)], headline(c, y, 'fact'), t('gaz_g_' + gazetteGroup(y)) + (g.last === gazetteGroup(y) ? ` · ${t('gaz_again')}` : ''))), t('gaz_until', n));
  if (k === 'tone') {
    const y = x!, own = gazetteGroup(y) === 'own', sides = gazetteSides(y);
    const sub = (tone: GazetteTone): string => [t('gaz_plus', { v: num(gazetteGain(s, y, tone)) }), own && `${t('gaz_stab')} ${signed(tone === 'loud' ? GAZ_STAB * 2 : GAZ_STAB)}`, tone === 'side' ? `${c.name(sides[0])} ${signed(GAZ_REL.help)}, ${c.name(sides[1])} ${signed(GAZ_REL.blame)}` : !own && [y.a, y.b].filter((q) => q !== undefined).map((q) => `${c.name(q!)} ${signed(GAZ_REL[tone])}`).join(', '), tone === 'loud' && t('gaz_risk', n)].filter(Boolean).join(' · ');
    return wrap(topicHtml(y.k === 'fun' ? 'gaz_f' + y.x : SCENE[y.k]), t('gaz_tone_h'), `<p>${esc(t('gaz_tone_t'))}</p>`, [...gazetteTones(y).map((tone) => btn(tone, 0, ICON[tone], headline(c, y, tone), `${t('gaz_t_' + tone)}: ${sub(tone)}`)), btn('back', 0, 'ArrowLeft', t('gaz_back'), t('gaz_back_s'))], t('gaz_warn', n));
  }
  const tone = g.tone ?? 'fact', y = x!, d = (g.n * 7 + (s.relSeed ?? 0)) % 4;
  const page = `<div class="gazpage"><header><i>${esc(c.fdate(s.day))}</i><b>${esc(t('gaz_mast'))}</b><i>${esc(t('gaz_no', { n: g.n + 1 }))}</i></header><h4>${esc(headline(c, y, tone))}</h4>${topicHtml(y.k === 'fun' ? 'gaz_f' + y.x : SCENE[y.k])}<div><p>${esc(t(`gaz_x_${tone}`))}</p><p><b>${esc(t('gaz_ad'))}</b> ${esc(t('gaz_ad' + d))}</p></div></div>`;
  return wrap('', t('gaz_page_h'), `${page}<p><strong>${esc(t('gaz_sold', { n: num(g.gain ?? 0), v: fmt(g.gold ?? 0) }))}</strong></p>${bar}`, [btn('ok', 0, 'Check', t('gaz_ok'), t('gaz_ok_s'))], g.fans <= GAZ_START * 2 ? t('gaz_hint') : t('gaz_until', n));
}
