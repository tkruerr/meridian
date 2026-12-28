// Wirbelstürme: Vorhersage von Wetterfrosch Quaki mit drei Antworten, die Hilfe danach und die Hinweise in der Lage.

import { STORM_AID_BIG_REL, STORM_AID_REL, STORM_AID_STAB, STORM_BRAVE, STORM_CITY, STORM_STAB, STORM_TRUE, inStorm, stormAhead, stormCell, stormCost, stormOn, stormName, stormWarn, stormWind, type StormAct } from '../sim';
import { make } from './art';
import { percent, t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, type WinCtx } from './windows';

const INK = '#1a2238', FROG = '#62b257', BELLY = '#d7ecb0', COAT = '#f2c233';
/** Quaki im gelben Regenmantel; hinter ihm der brummige Sturm oder, danach, ein Regenbogen über dem Dorf */
const pic = (k: 'warn' | 'help'): string => make('storm-' + k, 330, 140, 3, (c) => {
  const warn = k === 'warn', g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, warn ? '#2c3a63' : '#6fb7e0'); g.addColorStop(1, warn ? '#8fa3b8' : '#fdeac0'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineJoin = c.lineCap = 'round';
  if (warn) {
    // Ein Wirbelsturm mit Augenbrauen
    glow(c, 'rgba(230,240,255,.35)', 226, 60, 80); for (let i = 0; i < 7; i++) { const y = 18 + i * 13, w = 62 - i * 7.4; oval(c, i % 2 ? '#c3cfde' : '#dfe7f0', 226 + Math.sin(i * 1.3) * 6, y, w, 9.5); }
    for (const q of [-1, 1]) { oval(c, '#fff', 226 + q * 14, 42, 9, 10); oval(c, INK, 224 + q * 12, 44, 4); line(c, INK, 4, 226 + q * 26, 26, 226 + q * 8, 33); } c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.arc(226, 68, 9, 3.6, 5.82); c.stroke();
    for (const [x, y, r] of [[176, 92, 0.5], [282, 84, -0.6], [290, 38, 0.9]]) { c.save(); c.translate(x, y); c.rotate(r); box(c, '#c9523a', -8, -3, 16, 6, 1); c.restore(); } oval(c, '#fff', 168, 48, 9, 5); oval(c, '#fff', 161, 45, 4); line(c, INK, 1.6, 165, 53, 164, 58); line(c, INK, 1.6, 171, 53, 172, 58);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = (i * 47) % 330, y = (i * 31) % 116; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 11); c.stroke(); }
  } else { ['#e0523a', '#f0a23f', '#ffd75e', '#6fbf6a', '#4f9bd0', '#8a68b8'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 6; c.globalAlpha = 0.8; c.beginPath(); c.arc(214, 124, 98 - i * 6, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1; }
  c.fillStyle = warn ? '#3f6a58' : '#6fa95a'; c.beginPath(); c.moveTo(0, 122); c.quadraticCurveTo(165, 100, 330, 122); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  for (const [x, col] of [[186, '#c9523a'], [214, '#7a4a86'], [246, '#3f7ea6'], [276, '#c9523a']] as [number, string][]) { box(c, '#f3dcc0', x, 106, 20, 20, 1); c.fillStyle = col; c.beginPath(); c.moveTo(x - 3, 107); c.lineTo(x + 10, 95); c.lineTo(x + 23, 107); c.fill(); box(c, '#ffd75e', x + 7, 113, 6, 7, 1); }
  // Leiter und Frosch
  for (const x of [44, 74]) line(c, '#8a5a30', 4, x, 140, x + 4, 88); for (let i = 0; i < 4; i++) line(c, '#8a5a30', 3.4, 46 + i, 132 - i * 12, 75 + i, 132 - i * 12);
  c.fillStyle = COAT; c.beginPath(); c.moveTo(38, 104); c.quadraticCurveTo(42, 64, 64, 62); c.quadraticCurveTo(86, 64, 92, 104); c.closePath(); c.fill(); line(c, '#c9962a', 2, 65, 68, 65, 104); for (const y of [78, 90]) oval(c, INK, 69, y, 1.8);
  oval(c, FROG, 64, 48, 25, 19); for (const q of [-1, 1]) { oval(c, FROG, 64 + q * 14, 32, 9.5); oval(c, '#fff', 64 + q * 14, 31, 6.4); oval(c, INK, 65.6 + q * 14, 32, 3.3); oval(c, 'rgba(232,120,110,.55)', 64 + q * 17, 52, 4.4, 2.6); oval(c, FROG, 64 + q * 20, 106, 10, 5); }
  oval(c, BELLY, 64, 57, 15, 7); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); if (warn) c.ellipse(64, 55, 7, 5, 0, 0, 7); else c.arc(64, 49, 13, 0.4, 2.74); c.stroke(); if (warn) oval(c, '#7a2f2a', 64, 55, 6, 4);
  c.fillStyle = COAT; c.beginPath(); c.moveTo(42, 30); c.quadraticCurveTo(64, 6, 86, 30); c.quadraticCurveTo(64, 21, 42, 30); c.fill();
  line(c, COAT, 8, 84, 76, 104, warn ? 60 : 66); oval(c, FROG, 107, warn ? 57 : 63, 5); if (warn) { c.fillStyle = '#fff6df'; c.beginPath(); c.moveTo(106, 58); c.lineTo(118, 34); c.lineTo(146, 40); c.lineTo(136, 66); c.closePath(); c.fill(); c.strokeStyle = '#c9523a'; c.lineWidth = 2.4; c.beginPath(); c.arc(127, 49, 6, 0, 5); c.stroke(); } else { oval(c, '#f3f0e6', 116, 66, 13, 6); oval(c, '#e08a3a', 116, 64, 10, 3.6); for (const x of [110, 117]) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 58); c.quadraticCurveTo(x - 4, 53, x, 48); c.stroke(); } }
});
const city = (c: WinCtx, i: number): string => { const x = c.s.cities![i]; return document.documentElement.lang === 'en' ? x.en : x.de; };
const btn = (c: WinCtx, act: StormAct, icon: string, title: string, sub: string): string => {
  const v = stormCost(c.s, act), poor = c.s.countries[c.s.player].treasury < v;
  return `<button ${poor ? 'disabled' : `data-cmd="${c.esc(JSON.stringify({ t: 'storm', act }))}"`}>${c.icon(icon)}<span>${c.esc(title)}<small>${c.esc(poor ? t('pe_no_gold', { v: c.fmt(v) }) : sub)}</small></span></button>`;
};
export function stormCard(c: WinCtx): string {
  const { s, esc, fmt } = c, l = stormAhead(s), name = t('stm_n' + stormName(s));
  return `<div class="offer dilemma waraim storm" role="dialog"><img class="topic" alt="" src="${pic('warn')}"><b>${esc(t('stm_h', { x: name }))}</b><p>${esc(t(['stm_t', 'stm_t1', 'stm_t2', 'stm_t3'][(s.storm?.n ?? 0) % 4], { x: name, n: Math.round(STORM_TRUE * 100) + percent() }))}</p><ul class="pirports">${l.slice(0, 3).map((x) => `<li><span><b>${esc(city(c, x.city))}</b><small>${esc(t('stm_in', { n: Math.max(1, x.days) }))}</small></span><button class="pin" data-a="goCell" data-v="${s.cities![x.city].cell}" aria-label="${esc(t('pir_show'))}">${c.icon('MapPin')}</button></li>`).join('')}</ul>${l.length > 3 ? `<p class="hint">${esc(t('stm_more', { n: l.length - 3 }))}</p>` : ''}<div class="aims">${btn(c, 'bags', 'Shield', t('stm_bags'), t('stm_bags_s', { v: fmt(stormCost(s, 'bags')), n: STORM_BRAVE }))}${btn(c, 'mills', 'Wind', t('stm_mills'), t('stm_mills_s', { v: fmt(stormCost(s, 'mills')), g: fmt(stormWind(s)) }))}${btn(c, 'wait', 'Hourglass', t('stm_wait'), t('stm_wait_s'))}</div><p class="hint">${esc(t('stm_rule', { v: fmt(Math.round(s.stats[s.player].income * STORM_CITY * 10) / 10), n: STORM_STAB }))}</p></div>`;
}
export function stormHelpCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.storm!.need!, v = (a: StormAct): string => fmt(stormCost(s, a));
  return `<div class="offer dilemma waraim storm" role="dialog"><img class="topic" alt="" src="${pic('help')}"><b class="from">${flag(c, x.c)}${esc(t('stm_need_h', { c: c.name(x.c) }))}</b><p>${esc(t(['stm_need', 'stm_need1', 'stm_need2'][x.name % 3], { x: t('stm_n' + x.name), n: x.cities }))}</p><div class="aims">${btn(c, 'aid', 'CookingPot', t('stm_aid'), t('stm_aid_s', { v: v('aid'), n: STORM_AID_REL, m: STORM_AID_STAB }))}${btn(c, 'big', 'Hammer', t('stm_big'), t('stm_aid_s', { v: v('big'), n: STORM_AID_BIG_REL, m: STORM_AID_STAB }))}${btn(c, 'no', 'X', t('stm_no'), t('stm_no_s'))}</div></div>`;
}
export function stormSituation(c: WinCtx): { cls: string; text: string; look: number }[] {
  const { s } = c; if (!stormOn(s) || stormWarn(s)) return [];
  const x = t('stm_n' + stormName(s)), l = stormAhead(s), wet = s.armies.filter((a) => a.owner === s.player && inStorm(s, a.cell)).length, out: { cls: string; text: string; look: number }[] = [];
  if (l.length) out.push({ cls: s.storm!.pick === 'bags' ? '' : 'bad', text: t('sit_stm', { x, city: city(c, l[0].city), n: Math.max(1, l[0].days) }), look: stormCell(s) });
  if (wet) out.push({ cls: 'bad', text: t('sit_stm_wet', { x, n: wet }), look: stormCell(s) });
  return out;
}
