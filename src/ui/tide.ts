// Der Krieg kippt: Karte, solange ein Frieden noch billig ist. Otto sagt ehrlich, wie gut die Chancen beim Weiterkämpfen stehen.

import { enemiesOf, foeRatio, isGive, lostShare, SUE_STAB, TIDE_ACTS, TIDE_DAYS, TIDE_FX, TIDE_NO_STAB, TIDE_PUSH_STAB, tideArmies, tideBlock, tideOdds, tidePeace, type TideAct } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { clauseText } from './peace';
import { box, glow, line, oval } from './slips';
import { fxText, signed, type WinCtx } from './windows';

const INK = '#1a2238';
/** Die Flut kommt: Papierschiffchen mit roten Fähnchen schwimmen auf die Sandburg zu, ein Turm bröckelt schon, und Otto steht mit dem Eimer davor. */
const pic = (): string => make('tide', 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#5a86b8'); g.addColorStop(1, '#f4d8a4'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  glow(c, 'rgba(255,240,190,.7)', 62, 40, 46); oval(c, '#fff0be', 62, 40, 13);
  for (const [x, y, r] of [[128, 26, 9], [142, 22, 12], [158, 27, 9], [286, 34, 8], [298, 30, 10]]) oval(c, 'rgba(255,255,255,.75)', x, y, r * 1.5, r * 0.8);
  // Strand und Wellen
  c.fillStyle = '#e8c684'; c.beginPath(); c.moveTo(120, 140); c.quadraticCurveTo(170, 96, 330, 92); c.lineTo(330, 140); c.fill();
  const wave = (f: string, y: number, w: number): void => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 140); c.lineTo(0, y); for (let x = 0; x < w; x += 22) c.quadraticCurveTo(x + 11, y - 9, x + 22, y + (x / w) * 10); c.quadraticCurveTo(w + 14, y + 14, w - 6, 140); c.fill(); };
  wave('#3f7fa8', 80, 176); wave('#5a9cc0', 94, 188);
  // Papierschiffe
  for (const [x, y, k] of [[34, 78, 1], [88, 84, 1.15], [144, 96, 1]]) {
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 19 * k, y - 4); c.lineTo(x + 19 * k, y - 4); c.lineTo(x + 11 * k, y + 8 * k); c.lineTo(x - 11 * k, y + 8 * k); c.fill(); c.fillStyle = '#dfe6ee'; c.beginPath(); c.moveTo(x - 9 * k, y - 4); c.lineTo(x, y - 20 * k); c.lineTo(x + 9 * k, y - 4); c.fill();
    line(c, '#6b4a30', 1.6, x, y - 18 * k, x, y - 32 * k); c.fillStyle = '#d8453c'; c.beginPath(); c.moveTo(x, y - 32 * k); c.lineTo(x + 13 * k, y - 28 * k); c.lineTo(x, y - 23 * k); c.fill();
  }
  wave('rgba(126,190,216,.9)', 110, 200); for (const [x, y] of [[18, 112], [70, 118], [126, 116], [176, 126]]) line(c, '#fff', 2, x, y, x + 16, y + 1);
  // Sandburg, links bröckelt ein Turm
  const S = '#d9a95c', D = '#b98440';
  box(c, S, 246, 72, 62, 42, 3); for (const x of [248, 262, 276, 290]) box(c, S, x, 65, 9, 9, 1); box(c, D, 268, 90, 18, 24, 8);
  box(c, S, 296, 50, 24, 64, 3); for (const x of [295, 304, 313]) box(c, S, x, 43, 7, 9, 1); box(c, D, 304, 62, 7, 11, 3); line(c, '#6b4a30', 2, 308, 44, 308, 18); c.fillStyle = '#3f6fb8'; c.beginPath(); c.moveTo(308, 18); c.quadraticCurveTo(317, 15, 326, 20); c.lineTo(325, 31); c.quadraticCurveTo(316, 27, 308, 31); c.fill();
  c.save(); c.translate(240, 114); c.rotate(-0.09); box(c, S, -13, -46, 24, 46, 3); box(c, S, -13, -52, 7, 8, 1); line(c, D, 1.6, -4, -44, 1, -32); line(c, D, 1.6, 1, -32, -5, -22); c.restore(); for (const [x, y, r] of [[222, 114, 5], [214, 118, 3.4], [229, 119, 4]]) oval(c, S, x, y, r, r * 0.8);
  // Otto mit Eimer
  box(c, '#4f6b46', 186, 82, 25, 32, 9); for (const y of [90, 98]) oval(c, '#e6b93f', 198, y, 1.7); box(c, '#2f3d4a', 189, 110, 8, 12, 3); box(c, '#2f3d4a', 201, 110, 8, 12, 3);
  oval(c, '#f0c39c', 198, 71, 11.5, 11); for (const q of [-1, 1]) { oval(c, '#fff', 198 + q * 4.2, 69, 3); oval(c, INK, 197 + q * 4.2, 69.6, 1.5); line(c, '#8a8f98', 1.8, 195.5 + q * 4.2, 64.5 + (q > 0 ? 0 : 1), 200.5 + q * 4.2, 64.5 + (q > 0 ? 1 : 0)); }
  c.fillStyle = '#d8dbe0'; c.beginPath(); c.moveTo(198, 74); c.quadraticCurveTo(188, 72, 185, 79); c.quadraticCurveTo(193, 81, 198, 77); c.quadraticCurveTo(203, 81, 211, 79); c.quadraticCurveTo(208, 72, 198, 74); c.fill();
  c.fillStyle = '#3f5a3a'; c.beginPath(); c.arc(198, 65, 12.5, Math.PI, 0); c.fill(); box(c, '#2f4530', 183, 63, 30, 4, 2); oval(c, '#e6b93f', 198, 58, 2.6);
  line(c, '#4f6b46', 7, 190, 88, 178, 96); oval(c, '#f0c39c', 176, 97, 4); c.fillStyle = '#e8604c'; c.beginPath(); c.moveTo(163, 100); c.lineTo(185, 100); c.lineTo(181, 119); c.lineTo(167, 119); c.fill(); box(c, '#f28a6a', 161, 98, 26, 4, 2); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.arc(174, 99, 9, Math.PI, 0); c.stroke();
});
const ICON: Record<TideAct, string> = { peace: 'Handshake', push: 'Swords', no: 'Shield' };
export function tideCard(c: WinCtx): string {
  const { s, esc } = c, x = s.tide!, foe = x.foe!, p = s.player, deal = tidePeace(s, foe), many = enemiesOf(s, p).length > 1, r = foeRatio(s), n = tideArmies(s);
  const only = many ? '. ' + t('tde_only', { c: c.name(foe) }) : '';
  const small = (act: TideAct): string => {
    if (act === 'push') return t(n ? 'tde_s_push' : 'tde_s_push0', { n, d: TIDE_DAYS, fx: fxText(TIDE_FX), v: signed(TIDE_PUSH_STAB) });
    if (act === 'no') return t('tde_s_no', { v: signed(TIDE_NO_STAB) });
    if (!deal?.sue && !deal?.list.some(isGive)) return t(deal?.list.length ? 'tde_s_home' : 'tde_s_free') + only;
    const list = deal.list.map((q) => (deal.sue ? clauseText(c, foe, p, q) : clauseText(c, p, foe, q))).join(', ');
    return deal.sue ? t('tde_s_sue', { list, v: signed(SUE_STAB) }) + only : t('tde_s_deal', { list }) + only;
  };
  const btn = (act: TideAct): string => { const no = tideBlock(s, act); return `<button ${no ? 'disabled' : `data-cmd="${esc(JSON.stringify({ t: 'tide', act }))}"`}>${c.icon(ICON[act])}<span>${esc(t('tde_' + act))}<small>${esc(no ? t('tde_x_' + no) : small(act))}</small></span></button>`; };
  const v = (r >= 10 ? Math.round(r) : Math.round(r * 10) / 10).toLocaleString(c.lang);
  return `<div class="offer dilemma waraim tide" role="dialog"><img class="topic" alt="" src="${pic()}"><b>${esc(t('tde_h'))}</b><p>${esc(t(many ? 'tde_t2' : 'tde_t', { c: c.name(foe), n: Math.round(lostShare(s) * 100), r: v }))} ${esc(t('tde_o_' + tideOdds(s)))} ${esc(t('dl_until', { date: c.fdate(x.until!) }))}</p><div class="aims">${TIDE_ACTS.map(btn).join('')}</div></div>`;
}
