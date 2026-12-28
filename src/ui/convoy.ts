// Karten „Geleitzug“: eigene Fracht auf den Weg schicken oder aus drei Meldungen schließen, wo der feindliche Zug fährt.

import { CONVOY_OWN, convoyBlock, convoyFleets, convoyPay, convoyRisk, DECOY_HIT, HUNT_SHIPS, HUNT_SHOTS, huntOpen, LOST_STAB, type ConvoyAct } from '../sim';
import { topicHtml } from './art';
import { HUNT_FILM } from './hunt';
import { inTurn } from './films';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Partial<Record<ConvoyAct, string>> = { direct: 'Ship', detour: 'Earth', escort: 'Shield', decoy: 'Target', home: 'Anchor', split: 'Split' };
const LANE_Y = [16, 60, 104];
/** Seekarte mit drei Wegen; die Meldungen stehen an dem Weg, den sie nennen. */
const MARK: Record<string, string> = {
  storm: '<path class="ic" d="M-9 2a5 5 0 0 1 1-9 6.5 6.5 0 0 1 12-1 5 5 0 0 1 4 10z"/><path class="bolt" d="M1 1l-4 6h4l-2 5 6-7H1l2-4z"/>',
  radio: '<path class="ic" d="M-1-3h2l3 12h-8z"/><circle class="ic" cy="-5" r="2.2"/><path class="wave" d="M-5-1a6 6 0 0 1 0-8M5-1a6 6 0 0 0 0-8M-8 2a10 10 0 0 1 0-14M8 2a10 10 0 0 0 0-14"/>',
  boat: '<path class="ic" d="M-10 3h20l-4 6H-6zM-1 1v-13l8 13zM-3 1v-9l-6 9z"/>',
};
function chart(c: WinCtx): string {
  const { esc } = c, x = c.s.convoy!;
  const row = (l: number) => {
    const y = LANE_Y[l], marks = [l === x.storm ? 'storm' : '', l === x.radio ? 'radio' : '', l === x.boat ? 'boat' : ''].filter(Boolean);
    return `<path d="M34 60Q70 ${y} 160 ${y}T286 60" class="lane${l === x.storm ? ' shut' : ''}"/>${marks.map((m, i) => { const at = 160 + (i - (marks.length - 1) / 2) * 92; return `<g transform="translate(${at} ${y})" class="${m}"><rect x="-40" y="-13" width="80" height="26" rx="3"/><g transform="translate(-26 1)">${MARK[m]}</g><text x="-12" y="4">${esc(t('cv_m_' + m))}</text></g>`; }).join('')}`;
  };
  const swell = [[70, 38], [226, 36], [96, 84], [232, 88], [118, 40], [196, 80]].map(([a, b]) => `M${a} ${b}q4-4 8 0t8 0`).join('');
  return `<svg class="seaway" viewBox="0 0 320 120" role="img" aria-label="${esc(t('cv_map'))}"><path class="coast" d="M0 0H26l-6 12 10 14-8 16 16 12-2 14-14 10 8 16-10 12 4 14H0z"/><path class="coast" d="M320 0h-22l4 14-12 12 6 16-16 12 4 16 14 8-8 18 12 10-6 14h24z"/><path class="swell" d="${swell}"/>${[0, 1, 2].map(row).join('')}<circle cx="34" cy="60" r="4.5"/><circle cx="286" cy="60" r="4.5"/></svg>`;
}
export function convoyCard(c: WinCtx): string {
  const { s, esc } = c, x = s.convoy!, own = x.side === 'own', pct = (v: number) => Math.round(v * 100), few = convoyFleets(s);
  const n = { c: c.name(x.foe), h: pct(DECOY_HIT), f: signed(LOST_STAB), g: c.fmt(x.gold) };
  const btn = (a: ConvoyAct) => {
    const no = convoyBlock(s, a), label = a.startsWith('lane') ? 'cv_lane' + a[4] : 'cv_' + a;
    const small = no ? t(few ? 'cv_need2' : 'cv_need1') : t(a.startsWith('lane') ? 'cv_lane_s' : `cv_${a}_s`, { ...n, v: c.fmt(convoyPay(s, a)), p: pct(own ? convoyRisk(s, a) : 0) });
    return `<button data-cmd="${esc(JSON.stringify({ t: 'convoy', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a] ?? 'Crosshair')}<span>${esc(t(label))}<small>${esc(small)}</small></span></button>`;
  };
  const acts: ConvoyAct[] = own ? [...CONVOY_OWN] : [...([0, 1, 2] as const).filter((l) => l !== x.storm).map((l) => `lane${l}` as ConvoyAct), 'split'];
  const lane = (l: number) => t('cv_lane' + l);
  const hints = own ? '' : `${chart(c)}<ul class="clues"><li>${esc(t('cv_storm', { l: lane(x.storm!) }))}</li><li>${esc(t('cv_radio', { l: lane(x.radio!) }))}</li><li>${esc(t('cv_boat', { l: lane(x.boat!) }))}</li></ul>`;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml(own ? 'convoy' : 'blockade', own ? undefined : 'play:hunt')}<b>${esc(t(own ? 'cv_own' : 'cv_foe', n))}</b><p>${esc(t(own ? inTurn('cv_own_t', 4, x.until) : 'cv_foe_t', n))}</p>${hints}<div class="aims">${huntOpen(s) ? `<button data-a="film" data-v="${HUNT_FILM}">${c.icon('Crosshair')}<span>${esc(t('hnt_go'))}<small>${esc(t('hnt_go_s', { n: HUNT_SHOTS - (x.shots?.length ?? 0), v: c.fmt(x.gold / HUNT_SHIPS) }))}</small></span></button>` : ''}${x.shots ? '' : acts.map(btn).join('')}</div>${own || x.shots ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'convoy', act: 'none' }))}">${esc(t('cv_none'))}</button>`}</div>`;
}
export function convoySituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const x = c.s.convoy;
  if (!x?.act) return [];
  return [{ cls: '', text: t(x.side === 'foe' ? 'sit_cv_hunt' : x.act === 'decoy' ? 'sit_cv_decoy' : 'sit_cv_sail', { c: c.name(x.foe), date: c.fdate(x.until), v: c.fmt(convoyPay(c.s, x.act)) }), c: x.foe }];
}
