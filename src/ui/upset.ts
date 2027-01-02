// Umsturz: Abschnitt im Geheimdienstfenster, Karten bei Entdeckung und Sieg, Zeile unter „Lage“.

import { relation, UPSET_EDGE, UPSET_FAIL, UPSET_FROM, UPSET_LORD, UPSET_OPEN, UPSET_PAY, UPSET_PICK, UPSET_READY, UPSET_STEPS, UPSET_WEAK, UPSET_WIN, UPSETS, upsetBlock, upsetCost, upsetGain, upsetLord, upsetOdds, upsetPrice, upsetReady, upsetStepBlock, type UpsetAct, type UpsetStep } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { bar, signed, type WinCtx } from './windows';

const ICON: Record<UpsetStep, string> = { fund: 'Coins', radio: 'Megaphone', guard: 'Shield', hide: 'Eye' };
const pct = (v: number): number => Math.round(v * 100);
const btn = (c: WinCtx, act: UpsetAct, icon: string, text: string, sub: string, off = false, cls = ''): string =>
  `<button ${cls ? `class="${cls}"` : ''} data-cmd="${c.esc(JSON.stringify({ t: 'upset', act }))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${c.esc(text)}<small>${c.esc(sub)}</small></span></button>`;
const heat = (c: WinCtx, v: number): string => `<div class="heat upheat" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${c.esc(t('um_sus'))}"><i style="left:${v}%"></i></div><div class="heatends"><span>${c.esc(t('um_sus'))}: ${v} %</span><span>${c.esc(t('um_edge', { n: UPSET_EDGE }))}</span></div>`;

/** Abschnitt im Geheimdienst: das laufende Vorhaben oder der Vorschlag fürs gewählte Land. */
export function upsetHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.upset;
  if (!s.cities) return '';
  if (!x) {
    const why = upsetBlock(s, c.sel);
    if (c.sel < 0 || c.sel === s.player || why === 'none') return `<section class="cold waraim">${topicHtml('upset')}<h3>${esc(t('um'))}</h3><p>${esc(t('um_intro'))}</p>${s.day < UPSET_FROM ? `<p class="hint">${esc(t('um_no_early', { date: c.fdate(UPSET_FROM) }))}</p>` : ''}</section>`;
    const n = { c: c.name(c.sel), v: Math.round(s.countries[c.sel].stab ?? 60) }, gold = c.fmt(UPSET_PAY * upsetPrice(s, c.sel));
    if (why && why !== 'gold') return `<section class="cold waraim"><h3>${esc(t('um_in', n))}</h3><p class="hint">${esc(t('um_no_' + why, { ...n, date: c.fdate(s.upsetNext ?? UPSET_FROM) }))}</p></section>`;
    return `<section class="cold waraim">${topicHtml('upset')}<h3>${esc(t('um_in', n))}</h3><p>${esc(t('um_t', n))}</p><p class="hint">${esc(t((s.countries[c.sel].stab ?? 60) < 58 ? 'um_soft' : 'um_hard', n))}</p><div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'upset', act: 'start', foe: c.sel }))}" ${why ? 'disabled' : ''}>${c.icon('Megaphone')}<span>${esc(t('um_start'))}<small>${esc(t('um_start_s', { v: gold }))}</small></span></button></div></section>`;
  }
  const n = { c: c.name(x.foe) }, v = Math.floor(x.v), sus = Math.round(x.sus), head = `${topicHtml('upset')}<h3>${esc(t('um_in', n))}</h3>`;
  if (x.won || x.ask) return `<section class="cold waraim">${head}<p>${esc(t(x.won ? 'um_won_wait' : 'um_out_wait', n))}</p></section>`;
  const steps = UPSET_STEPS.filter((id) => !['done', 'out'].includes(upsetStepBlock(s, id))).map((id) => {
    const g = upsetGain(s, id), what = id === 'guard' ? t('um_d_guard', { n: pct(UPSETS.guard.odds) }) : id === 'hide' ? t('um_d_hide') : t('um_d_' + id, { n: Math.round(g.v), s: -UPSETS[id].stab });
    return btn(c, id, ICON[id], t('um_' + id), `${what} ${t(x.out ? 'um_cost_out' : 'um_cost', { d: UPSETS[id].days, v: c.fmt(upsetCost(s, id)), s: signed(Math.round(g.sus)) })}`, upsetStepBlock(s, id) !== '');
  }).join('');
  const odds = pct(upsetOdds(s)), ready = upsetReady(s);
  const go = btn(c, 'go', 'Swords', ready ? t('um_go', { n: odds }) : t('um_go_no', { n: UPSET_READY }), t('um_go_s'), !ready, 'war');
  const now = x.doing ? t('um_doing', { what: t('um_' + x.doing.id), date: c.fdate(x.doing.until) }) : t(ready ? 'um_next' : 'um_pick', { n: UPSET_READY, date: c.fdate(x.since + UPSET_OPEN) });
  return `<section class="cold waraim">${head}<p><b>${esc(t('um_v', { v }))}</b></p>${bar(x.v / 100, ready ? 'ok' : '')}${x.guards ? `<p class="good">${esc(t('um_guards', { n: x.guards, m: UPSETS.guard.most }))}</p>` : ''}${x.out ? `<p class="bad">${esc(t('um_known', n))}</p>` : heat(c, sus)}<p>${esc(now)}</p><div class="aims">${go}${steps}${btn(c, 'drop', 'X', t('um_drop'), t('um_drop_s'))}</div></section>`;
}
/** Aufgeflogen: Jetzt zählt jede Stunde. */
export function upsetOutCard(c: WinCtx): string {
  const { s, esc } = c, x = s.upset!, n = { c: c.name(x.foe) }, ready = upsetReady(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('upset', 'upset:out', x.foe)}<b>${esc(t('um_out_h'))}</b><p>${esc(t('um_out_t', n))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.upset}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_upset'))}</small></span></button>${
    btn(c, 'rush', 'Swords', ready ? t('um_rush', { n: pct(upsetOdds(s)) }) : t('um_go_no', { n: UPSET_READY }), t('um_rush_s'), !ready, 'war')}${
    btn(c, 'pull', 'ArrowLeft', t('um_pull'), t('um_pull_s'))}${
    btn(c, 'dare', 'Megaphone', t('um_dare'), t('um_dare_s'))}</div><p class="hint">${esc(t('um_out_until', { date: c.fdate(x.ask) }))}</p></div>`;
}
/** Gelungen: Wer regiert von nun an? */
export function upsetWonCard(c: WinCtx): string {
  const { s, esc } = c, x = s.upset!, n = { c: c.name(x.foe) }, lord = upsetLord(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('upsetWon', 'upset:won', x.foe)}<b>${esc(t('um_won_h', n))}</b><p>${esc(t('um_won_t', n))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.upset}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_upset'))}</small></span></button>${
    btn(c, 'friend', 'HeartHandshake', t('um_friend'), t('um_friend_s', { v: UPSET_WIN.threat }))}${
    btn(c, 'free', 'Vote', t('um_free'), t('um_free_s', { v: UPSET_WIN.stab, w: -UPSET_WIN.calm }))}${
    btn(c, 'lord', 'Crown', t('um_lord'), lord ? t('um_lord_s') : t('um_lord_no', { n: UPSET_LORD, p: pct(UPSET_WEAK) }), !lord)}</div><p class="hint">${esc(t('um_won_until', { date: c.fdate(x.won! + UPSET_PICK) }))}</p></div>`;
}
export function upsetSituation(c: WinCtx): { cls: string; text: string; w: 'spy'; pg: 'upset'; c?: number }[] {
  const { s } = c, x = s.upset;
  if (!x || x.won || x.ask) return [];
  const n = { c: c.name(x.foe), v: Math.floor(x.v), s: Math.round(x.sus), n: pct(upsetOdds(s)) };
  return [{ cls: upsetReady(s) ? 'good' : !x.out && x.sus >= UPSET_EDGE ? 'bad' : '', text: t(upsetReady(s) ? 'sit_um_ready' : x.doing ? 'sit_um' : 'sit_um_idle', n), w: 'spy', pg: 'upset', c: x.foe }];
}
/** Was bei einem Fehlschlag droht, für den Hinweis im Landfenster. */
export const upsetTip = (c: WinCtx, foe: number): string => t('um_tip', { c: c.name(foe), r: relation(c.s, c.s.player, foe), v: -UPSET_FAIL.rel });
