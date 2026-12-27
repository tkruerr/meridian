// Funki, der kleine Phönix: Karte zum Neuanfang nach einer schweren Niederlage und der Abschnitt unter Staat.

import { PHOENIX_DAYS, PHOENIX_FX, PHOENIX_HEIR, PHOENIX_PAL_REL, PHOENIX_PLANS, PHOENIX_STAB, PHOENIX_WON_STAB, phoenixBlock, phoenixDone, phoenixGift, phoenixGoal, type PhoenixPlan } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { bar, fxText, signed, type WinCtx } from './windows';

const INK = '#1a2238';
/** Kalte Asche im Morgenlicht, darauf ein leuchtendes Küken mit einer halben Eierschale als Helm. Ringsum wächst wieder Gras. */
const pic = (): string => make('phoenix', 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#4a5a86'); g.addColorStop(0.55, '#e59a7c'); g.addColorStop(1, '#fbd89a'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  glow(c, 'rgba(255,232,160,.85)', 262, 86, 60); oval(c, '#fff0b8', 262, 90, 19);
  c.fillStyle = '#5b6a7a'; c.beginPath(); c.moveTo(0, 100); c.lineTo(46, 72); c.lineTo(92, 98); c.lineTo(140, 80); c.lineTo(200, 100); c.lineTo(330, 92); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  // Häuser mit Gerüst und neuem Dach
  box(c, '#d9c3a0', 28, 72, 34, 32, 2); c.fillStyle = '#c0553f'; c.beginPath(); c.moveTo(24, 73); c.lineTo(45, 55); c.lineTo(66, 73); c.fill(); box(c, '#7a4e30', 40, 88, 10, 16, 1.5); box(c, '#fff0b8', 32, 78, 7, 7, 1); for (const x of [70, 86]) line(c, '#8a5a34', 2, x, 104, x, 62); for (const y of [68, 82]) line(c, '#8a5a34', 2, 62, y, 90, y);
  c.fillStyle = '#6f9a58'; c.beginPath(); c.moveTo(0, 112); c.quadraticCurveTo(80, 98, 165, 106); c.quadraticCurveTo(250, 98, 330, 110); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  // Ascheplatz mit verkohlten Balken
  oval(c, '#3d3a44', 165, 118, 62, 14); oval(c, '#55515d', 165, 115, 52, 10); for (const [x1, y1, x2, y2] of [[118, 120, 146, 106], [212, 120, 186, 106], [132, 124, 164, 114], [200, 125, 170, 115]]) { line(c, '#23202a', 6, x1, y1, x2, y2); line(c, '#e8743c', 1.4, x1 + 4, y1 - 1, x2 - 3, y2 + 1); }
  glow(c, 'rgba(255,190,80,.95)', 165, 82, 52);
  // Das Küken
  for (const [a, l, f] of [[-0.5, 30, '#e8532f'], [0, 35, '#f28c2e'], [0.5, 30, '#e8532f']] as const) { c.save(); c.translate(140, 92); c.rotate(-1.35 + a); c.fillStyle = f; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(l * 0.7, -9, l, 0); c.quadraticCurveTo(l * 0.7, 9, 0, 6); c.fill(); c.restore(); }
  oval(c, '#f28c2e', 165, 90, 25, 22); oval(c, '#ffd36a', 169, 96, 16, 14); oval(c, '#f9a53a', 172, 65, 17); for (const q of [-1, 1]) { c.save(); c.translate(165 + q * 20, 88); c.rotate(q * 0.75); oval(c, '#e8532f', q * 5, 0, 12, 7); oval(c, '#ffbf4d', q * 3, 0, 7, 3.6); c.restore(); }
  for (const q of [-1, 1]) { oval(c, '#fff', 174 + q * 6.4, 65, 4.6, 5.2); oval(c, INK, 175 + q * 6.2, 65.6, 2.5, 3); oval(c, '#fff', 176 + q * 6.2, 64.2, 0.9); } c.fillStyle = '#e8532f'; c.beginPath(); c.moveTo(171, 71); c.lineTo(183, 72.5); c.lineTo(174, 77); c.fill(); oval(c, 'rgba(232,83,47,.45)', 162, 72, 3, 2); oval(c, 'rgba(232,83,47,.45)', 187, 70, 2.4, 2);
  c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(155, 57); c.quadraticCurveTo(156, 38, 172, 38); c.quadraticCurveTo(188, 38, 190, 56); c.lineTo(185, 52); c.lineTo(180, 58); c.lineTo(174, 52); c.lineTo(168, 58); c.lineTo(162, 52); c.fill(); oval(c, '#e9d9b8', 168, 46, 1.8); oval(c, '#e9d9b8', 179, 48, 1.3);
  for (const x of [158, 172]) { line(c, '#c8602a', 2.4, x, 110, x, 116); line(c, '#c8602a', 2, x - 4, 118, x, 115); line(c, '#c8602a', 2, x + 4, 118, x, 115); }
  for (const [x, y] of [[126, 50], [206, 44], [218, 74], [114, 78], [148, 28], [194, 26]]) oval(c, '#ffd36a', x, y, 1.9); for (const [x, y, f] of [[98, 118, '#e58ac0'], [238, 116, '#fff'], [288, 122, '#e8604c'], [18, 124, '#f2c53d']] as const) { line(c, '#3f6b38', 1.8, x, y + 9, x, y); line(c, '#3f6b38', 1.8, x, y + 6, x + 5, y + 2); for (let q = 0; q < 5; q++) oval(c, f, x + Math.cos(q * 1.257) * 3, y - 1 + Math.sin(q * 1.257) * 3, 2.1); oval(c, '#fff3b8', x, y - 1, 1.5); }
});
const ICON: Record<PhoenixPlan, string> = { sleeves: 'Hammer', friends: 'Handshake', home: 'Flag' };
const goal = (c: WinCtx, plan: PhoenixPlan, n: number): string => t('phx_g_' + plan, { n: c.fmt(n), r: PHOENIX_PAL_REL });
export function phoenixCard(c: WinCtx): string {
  const { s, esc, fmt } = c;
  const btn = (plan: PhoenixPlan): string => { const no = phoenixBlock(s, plan); return `<button ${no ? 'disabled' : `data-cmd="${esc(JSON.stringify({ t: 'phoenix', plan }))}"`}>${c.icon(ICON[plan])}<span>${esc(t('phx_' + plan))}<small>${esc(no ? t('phx_x_' + no) : t('phx_s', { goal: goal(c, plan, phoenixGoal(s, plan)), fx: fxText(PHOENIX_FX[plan]), heir: fxText(PHOENIX_HEIR[plan]) }))}</small></span></button>`; };
  return `<div class="offer dilemma waraim phoenix" role="dialog"><img class="topic" alt="" src="${pic()}"><b>${esc(t('phx_h'))}</b><p>${esc(t(s.countries[s.player].treasury < 0 ? 'phx_t0' : 'phx_t', { v: fmt(phoenixGift(s)), a: signed(PHOENIX_STAB), n: Math.round(PHOENIX_DAYS / 365) }))} ${esc(t('dl_until', { date: c.fdate(s.phoenix!.until!) }))}</p><div class="aims">${PHOENIX_PLANS.map(btn).join('')}</div></div>`;
}
/** Abschnitt unter Staat: Wie weit ist der Neuanfang, und was ist geblieben? */
export function phoenixHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.phoenix, heirs = x?.heirs?.length ? `<p class="hint good">${esc(t('phx_heirs', { list: x.heirs.map((h) => `${t('phx_' + h)} (${fxText(PHOENIX_HEIR[h])})`).join(', ') }))}</p>` : '';
  if (!x?.plan) return heirs ? `<section class="cold waraim"><h3>${esc(t('phx_name'))}</h3>${heirs}</section>` : '';
  const done = phoenixDone(s);
  return `<section class="cold waraim"><h3>${esc(t('phx_name'))}: ${esc(t('phx_' + x.plan))}</h3><p>${esc(goal(c, x.plan, x.goal!))} ${esc(t('phx_now', { a: fmt(done), b: fmt(x.goal!), date: c.fdate(x.due!) }))}</p>${bar(done / x.goal!, 'ok')}<p class="hint">${esc(t('phx_keep', { fx: fxText(PHOENIX_FX[x.plan]), heir: fxText(PHOENIX_HEIR[x.plan]), v: signed(PHOENIX_WON_STAB) }))}</p>${heirs}</section>`;
}
export function phoenixSituation(c: WinCtx): { cls: string; text: string; w: 'state'; pg: 'rule' }[] {
  const x = c.s.phoenix;
  return x?.plan ? [{ cls: 'good', text: t('sit_phx', { goal: goal(c, x.plan, x.goal!), a: c.fmt(phoenixDone(c.s)), b: c.fmt(x.goal!), date: c.fdate(x.due!) }), w: 'state', pg: 'rule' }] : [];
}
