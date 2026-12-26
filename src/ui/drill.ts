// Im Militärfenster: Manöver im Frieden.

import { DRILL_CAP, DRILL_DAYS, DRILL_GAP, DRILL_IDS, DRILLS, SHOW_REL, JOINT_REL, drillBlock, drillCost, enemiesOf } from '../sim';
import { drillArt } from './art';
import { t } from './i18n';
import type { WinCtx } from './windows';

export function drillHtml(c: WinCtx): string {
  const { s, esc } = c, d = s.drill, awe = s.drillAwe;
  if (!s.cities || enemiesOf(s, s.player).length) return '';
  const wait = !d && (s.drillNext ?? 0) > s.day;
  const now = d ? t('dr_on', { what: t('dr_' + d.id), date: c.fdate(d.until) }) : [awe && awe.until > s.day ? t('dr_awe', { n: Math.round((DRILLS[awe.id].awe - 1) * 100), date: c.fdate(awe.until) }) : '', wait ? t('dr_wait', { date: c.fdate(s.drillNext!) }) : ''].filter(Boolean).join(' ');
  const rows = DRILL_IDS.map((id) => {
    const why = drillBlock(s, id), k = DRILLS[id], tip = why === 'army' || why === 'ally' || why === 'gold' ? t('dr_no_' + why) : '';
    return `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'drill', id }))}" ${why ? 'disabled' : ''} title="${esc(tip)}">${drillArt(id)}<span><b>${esc(t('dr_' + id))}</b><small>${esc(t('drd_' + id, { x: Math.round(k.xp * 100), a: Math.round((k.awe - 1) * 100), r: String(id === 'show' ? SHOW_REL : JOINT_REL).replace('-', '−'), v: c.fmt(drillCost(s, id)) }))}${tip ? ` <em class="bad">${esc(tip)}</em>` : ''}</small></span></button>`;
  }).join('');
  return `<h3>${esc(t('dr'))}</h3><p class="hint">${esc(now || t('dr_hint', { d: DRILL_DAYS, cap: Math.round(DRILL_CAP * 100), m: Math.round(DRILL_GAP / 30) }))}</p>${d || wait ? '' : `<div class="vrules open maneuvers">${rows}</div>`}`;
}
