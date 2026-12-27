// Karte der Machtprobe über dem Seitenpanel: Worum es geht, wie die Chancen stehen und was jeder Schritt kostet.

import { SD_CLAIM, SD_COST, SD_GOLD, SD_ROUNDS, SD_SCOUT, sdBlock, sdTell, sdFights, sdSeen, styleOf, summitName, type ShowdownAct } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, type WinCtx } from './windows';

export function showdownCard(c: WinCtx): string {
  const { s, esc, fmt } = c, d = s.showdown!, p = s.player, day = s.stats[p].income, foe = c.name(d.foe);
  const v = { c: foe, d: d.third >= 0 ? c.name(d.third) : '', gold: fmt(SD_GOLD * day), n: Math.round(SD_CLAIM / 30) };
  const [lo, hi] = sdSeen(s, d).map((x) => Math.round(x * 100));
  const odds = lo === hi ? t('sdOdds', { v: lo }) : t('sdGuess', { lo, hi });
  const btn = (act: ShowdownAct, label: string, sub: string) => {
    const b = sdBlock(s, act);
    return `<button data-cmd="${esc(JSON.stringify({ t: 'showdown', act }))}" ${b ? 'disabled' : ''}><span>${esc(label)}<small>${esc(b === 'gold' ? t('bb_gold') : b === 'early' ? t('sdEarly') : sub)}</small></span></button>`;
  };
  const last = d.round === SD_ROUNDS - 1, tell = sdTell(s, d);
  return `<div class="offer dilemma showdown" role="dialog">${topicHtml('sd_' + d.stake, 'film:1')}<span class="hint">${esc(t('sdRound', { n: d.round + 1, max: SD_ROUNDS }))}</span><b>${flag(c, d.foe)} ${esc(t('sd_' + d.stake, v))}</b>
    <span class="hint">${esc(t('sdt_' + d.stake, v))} ${esc(t('sdStyle', { c: foe, s: t('style_' + styleOf(s, d.foe)) }))} ${esc(t('dl_until', { date: c.fdate(d.until) }))}</span>
    ${tell && !d.scouted ? `<span class="hint"><b>${esc(t('tl_title'))}</b> ${esc(t('tl_' + tell, { who: summitName(s, d.foe) }))}</span>` : ''}<div class="odds"><b>${esc(odds)}</b><span class="range"><i style="left:${lo}%;width:${Math.max(2, hi - lo)}%"></i></span>${d.scouted ? ` ${esc(t(sdFights(s, d) ? 'sdFight' : 'sdBluff', v))}` : ''}${d.noDeal ? ` <span class="bad">${esc(t('sdNoDeal', v))}</span>` : ''}</div>
    ${btn('raise', t(last ? 'sdLast' : 'sdRaise', { v: fmt(SD_COST[d.round] * day) }), t(last ? 'sdLastSub' : 'sdRaiseSub'))}
    ${btn('deal', t('sdDeal'), t(d.stake === 'market' ? 'sdDealGold' : 'sdDealSub', { v: fmt(0.3 * SD_GOLD * day) }))}
    ${btn('yield', t('sdYield'), t('sdYieldSub', { stab: 4 + 2 * d.round }))}
    ${d.scouted ? '' : btn('scout', t('sdScout', { v: fmt(SD_SCOUT * day) }), t('sdScoutSub'))}<button class="link" data-a="film" data-v="1">${esc(t('fm_watch'))}</button></div>`;
}
