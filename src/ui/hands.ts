// Alle packen mit an: Karte und Abschnitt im Staatsfenster. Das zufriedene Volk hilft gern, wünscht sich aber etwas dafür.

import { HANDS_ACTS, HANDS_AT, HANDS_BROKEN, HANDS_BUILD, HANDS_DAYS, HANDS_KEPT, handsBlock, handsCost, handsFeast, handsGold, handsJobs, handsMen, handsWish, type HandsAct } from '../sim';
import { make } from './art';
import { percent, t } from './i18n';
import { box, line, oval } from './slips';
import { signed, type WinCtx } from './windows';

const INK = '#1a2238';
/** Der Marktplatz am Morgen: Leute mit Schaufel, Schubkarre und einem Sparschwein, das fast so groß ist wie sie. */
const pic = (): string => make('hands', 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, '#8fd0ea'); g.addColorStop(1, '#fdeec4'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  oval(c, '#fff3b8', 284, 26, 13); for (const [x, y] of [[60, 20], [196, 15]]) for (const [a, b, r] of [[0, 0, 9], [11, 2, 7], [-11, 3, 6]]) oval(c, 'rgba(255,255,255,.9)', x + a, y + b, r, r * 0.7);
  const house = (x: number, w: number, h: number, wall: string, roof: string): void => { box(c, wall, x, 102 - h, w, h, 2); c.fillStyle = roof; c.beginPath(); c.moveTo(x - 4, 103 - h); c.lineTo(x + w / 2, 84 - h); c.lineTo(x + w + 4, 103 - h); c.fill(); for (let q = 7; q < w - 8; q += 14) { box(c, '#fff6d8', x + q, 110 - h, 8, 9, 1.5); line(c, wall, 1.2, x + q + 4, 110 - h, x + q + 4, 119 - h); } };
  house(4, 40, 40, '#e8a06a', '#a8493c'); house(48, 34, 52, '#f1d08a', '#6d7f4a'); house(248, 36, 50, '#a9c7d8', '#4f6c92'); house(288, 40, 38, '#eab4a8', '#a8493c');
  box(c, '#d8b98a', 0, 100, 330, 40, 0); for (let i = 0; i < 26; i++) oval(c, 'rgba(140,104,66,.28)', (i * 47) % 330, 106 + (i * 11) % 32, 5, 1.6);
  const who = (x: number, y: number, shirt: string, hat: string, up = 0): void => {
    oval(c, 'rgba(80,56,32,.28)', x, y + 18, 11, 2.6); line(c, '#3b4a66', 5, x - 3.5, y + 8, x - 4, y + 16); line(c, '#3b4a66', 5, x + 3.5, y + 8, x + 4, y + 16); box(c, shirt, x - 8, y - 9, 16, 19, 6);
    line(c, shirt, 5, x - 7, y - 4, x - 13, y + (up ? -13 : 4)); line(c, shirt, 5, x + 7, y - 4, x + 13, y + (up > 1 ? -13 : 3)); oval(c, '#f0c9a4', x - 13, y + (up ? -15 : 5), 2.8); oval(c, '#f0c9a4', x + 13, y + (up > 1 ? -15 : 4), 2.8);
    oval(c, '#f0c9a4', x, y - 16, 8.4); c.fillStyle = hat; c.beginPath(); c.arc(x, y - 18, 8.8, Math.PI, 0); c.fill(); box(c, hat, x - 10.5, y - 19, 21, 2.8, 1.4); for (const q of [-1, 1]) { oval(c, INK, x + q * 3, y - 14.5, 1.1); oval(c, 'rgba(230,110,90,.4)', x + q * 5.4, y - 11.6, 1.8, 1.2); }
    c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y - 12.6, 2.8, 0.2, Math.PI - 0.2); c.stroke();
  };
  line(c, '#8a5a34', 2.6, 41, 122, 41, 74); c.fillStyle = '#8b97a6'; c.beginPath(); c.moveTo(35, 76); c.quadraticCurveTo(36, 60, 41, 58); c.quadraticCurveTo(46, 60, 47, 76); c.fill(); who(54, 104, '#c8553d', '#e6b93f', 1);
  c.fillStyle = '#4f8f6a'; c.beginPath(); c.moveTo(94, 98); c.lineTo(134, 98); c.lineTo(126, 116); c.lineTo(102, 116); c.fill(); line(c, '#8a5a34', 3, 128, 104, 150, 100); oval(c, INK, 101, 120, 6.5); oval(c, '#c9d2dc', 101, 120, 2.6); for (const [x, y] of [[101, 94], [112, 94], [123, 94], [107, 87], [118, 87]]) box(c, '#c86a48', x - 5, y - 3, 10, 6, 1); who(160, 103, '#3f6fa8', '#f4ead4');
  oval(c, 'rgba(80,56,32,.28)', 218, 128, 32, 4); for (const x of [200, 212, 226, 236]) box(c, '#e58a9c', x - 4, 112, 8, 15, 3); oval(c, '#f3a3b2', 218, 100, 30, 21); oval(c, '#f3a3b2', 192, 95, 12, 11); oval(c, '#e58a9c', 183, 97, 4.6, 5.8); oval(c, INK, 182, 95.5, 0.9); oval(c, INK, 182, 99, 0.9); oval(c, INK, 191, 91, 1.4); c.fillStyle = '#e58a9c'; c.beginPath(); c.moveTo(194, 86); c.lineTo(204, 77); c.lineTo(206, 89); c.fill(); box(c, '#a8495c', 211, 80, 16, 2.8, 1.4);
  c.strokeStyle = '#e58a9c'; c.lineWidth = 2.6; c.beginPath(); c.arc(251, 95, 4, 0.6, 5.4); c.stroke(); oval(c, '#f2c53d', 219, 70, 7.5); oval(c, '#d9a427', 219, 70, 4.6); who(272, 104, '#7a5aa8', '#4f8f6a', 2); who(306, 108, '#e6a13f', '#c8553d', 1);
});
const ICON: Record<HandsAct, string> = { build: 'Hammer', gold: 'Coins', men: 'Users' };
const cmd = (c: WinCtx, act: string): string => `data-cmd="${c.esc(JSON.stringify({ t: 'hands', act }))}"`;
function picks(c: WinCtx): string {
  const { s, esc, fmt } = c;
  return HANDS_ACTS.map((act) => { const no = handsBlock(s, act), n = act === 'gold' ? fmt(handsGold(s)) : act === 'men' ? fmt(handsMen(s)) : handsJobs(s).length;
    return `<button ${no ? 'disabled' : cmd(c, act)}>${c.icon(ICON[act])}<span>${esc(t('hnd_' + act))}<small>${esc(no ? t('hnd_jobs') : t(`hnd_${act}_s`, { v: n, p: Math.round(HANDS_BUILD * 100) + percent() }))}</small></span></button>`; }).join('');
}
const deal = (c: WinCtx): string => t('hnd_deal', { v: handsCost(c.s), w: t('hnd_w_' + handsWish(c.s)), n: HANDS_DAYS[handsWish(c.s)], a: signed(HANDS_KEPT), b: signed(HANDS_BROKEN) });
export function handsCard(c: WinCtx): string {
  const { s, esc } = c;
  return `<div class="offer dilemma waraim hands" role="dialog"><img class="topic" alt="" src="${pic()}"><b>${esc(t('hnd_h'))}</b><p>${esc(t('hnd_t'))} ${esc(deal(c))} ${esc(t('dl_until', { date: c.fdate(s.hands!.until!) }))}</p><div class="aims">${picks(c)}<button ${cmd(c, 'later')}>${c.icon('Hourglass')}<span>${esc(t('hnd_later'))}<small>${esc(t('hnd_later_s'))}</small></span></button></div></div>`;
}
const feastBtn = (c: WinCtx): string => (c.s.hands?.wish === 'feast' ? `<div class="aims"><button ${c.s.countries[c.s.player].treasury < handsFeast(c.s) ? 'disabled' : cmd(c, 'feast')}>${c.icon('Cake')}<span>${c.esc(t('hnd_feast'))}<small>${c.esc(t('hnd_feast_s', { v: c.fmt(handsFeast(c.s)) }))}</small></span></button></div>` : '');
/** Abschnitt unter Staat: bitten, warten oder den offenen Wunsch erfüllen. */
export function handsHtml(c: WinCtx): string {
  const { s, esc } = c, h = s.hands, why = handsBlock(s);
  if (why === 'none') return '';
  const body = why === 'wish' ? `<p>${esc(t('hnd_owe', { w: t('hnd_w_' + h!.wish), date: c.fdate(h!.due!), a: signed(HANDS_KEPT), b: signed(HANDS_BROKEN) }))}</p>${feastBtn(c)}`
    : why ? `<p class="hint">${esc(why === 'wait' ? t('hnd_wait', { date: c.fdate(h!.rest!) }) : t('hnd_low', { a: HANDS_AT, v: Math.floor(s.countries[s.player].stab ?? 60) }))}</p>`
    : `<p>${esc(deal(c))}</p><div class="aims">${picks(c)}</div>`;
  return `<section class="cold waraim"><h3>${esc(t('hnd_h'))}</h3>${body}</section>`;
}
/** Steht ein Versprechen offen, erinnert „Lage“ daran. */
export function handsSituation(c: WinCtx): { cls: string; text: string; w: 'state'; pg: 'rule' }[] {
  const h = c.s.hands;
  return h?.wish ? [{ cls: h.wish === 'peace' ? 'idle' : 'bad', text: t('sit_hnd', { w: t('hnd_w_' + h.wish), date: c.fdate(h.due!) }), w: 'state', pg: 'rule' }] : [];
}
