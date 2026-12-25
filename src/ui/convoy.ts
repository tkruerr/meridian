// Karten „Geleitzug“: eigene Fracht auf den Weg schicken oder aus drei Meldungen schließen, wo der feindliche Zug fährt.

import { CONVOY_OWN, convoyBlock, convoyFleets, convoyPay, convoyRisk, DECOY_HIT, LOST_STAB, type ConvoyAct } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Partial<Record<ConvoyAct, string>> = { direct: 'Ship', detour: 'Earth', escort: 'Shield', decoy: 'Target', home: 'Anchor', split: 'Split' };
const LANE_Y = [16, 60, 104];
/** Seekarte mit drei Wegen; die Meldungen stehen an dem Weg, den sie nennen. */
function chart(c: WinCtx): string {
  const { esc } = c, x = c.s.convoy!;
  const row = (l: number) => {
    const y = LANE_Y[l], marks = [l === x.storm ? 'storm' : '', l === x.radio ? 'radio' : '', l === x.boat ? 'boat' : ''].filter(Boolean);
    return `<path d="M14 60Q60 ${y} 160 ${y}T306 60" class="${l === x.storm ? 'shut' : ''}"/>${marks.map((m, i) => `<text x="${160 + (i - (marks.length - 1) / 2) * 88}" y="${y + 4}" class="${m}">${esc(t('cv_m_' + m))}</text>`).join('')}`;
  };
  return `<svg class="seaway" viewBox="0 0 320 120" role="img" aria-label="${esc(t('cv_map'))}">${[0, 1, 2].map(row).join('')}<circle cx="14" cy="60" r="5"/><circle cx="306" cy="60" r="5"/></svg>`;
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
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml(own ? 'convoy' : 'blockade')}<b>${esc(t(own ? 'cv_own' : 'cv_foe', n))}</b><p>${esc(t(own ? 'cv_own_t' : 'cv_foe_t', n))}</p>${hints}<div class="aims">${acts.map(btn).join('')}</div>${own ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'convoy', act: 'none' }))}">${esc(t('cv_none'))}</button>`}</div>`;
}
export function convoySituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const x = c.s.convoy;
  if (!x?.act) return [];
  return [{ cls: '', text: t(x.side === 'foe' ? 'sit_cv_hunt' : x.act === 'decoy' ? 'sit_cv_decoy' : 'sit_cv_sail', { c: c.name(x.foe), date: c.fdate(x.until), v: c.fmt(convoyPay(c.s, x.act)) }), c: x.foe }];
}
