// Der vergessene Krieg: Karte, wenn an der Front seit Wochen alle schlafen.

import { NAP_ACTS, NAP_CARD, NAP_FX, NAP_RAID, napBlock, napChance, napPal, napPay, type NapAct } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { fxText, signed, type WinCtx } from './windows';

const INK = '#1a2238';
/** Mondnacht am Schlagbaum: Zwei Soldaten schlafen Rücken an Rücken, die Eule trägt eine Schlafmütze, und auf dem Helm sitzt eine Maus. */
const pic = (): string => make('nap', 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#16204a'); g.addColorStop(1, '#4a5a94'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  glow(c, 'rgba(255,244,200,.55)', 272, 34, 48); oval(c, '#fff3c8', 272, 34, 17); oval(c, '#2c386c', 279, 29, 14.5);
  for (const [x, y] of [[24, 18], [62, 38], [104, 16], [146, 30], [196, 14], [232, 48], [314, 62], [300, 14], [12, 58]]) oval(c, '#fff', x, y, 1.2);
  c.fillStyle = '#26345c'; c.beginPath(); c.moveTo(0, 92); c.quadraticCurveTo(70, 62, 140, 86); c.quadraticCurveTo(230, 58, 330, 88); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  c.fillStyle = '#3f6a4c'; c.beginPath(); c.moveTo(0, 108); c.quadraticCurveTo(165, 94, 330, 108); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  // Schlagbaum, von einer Spinne eingewebt
  box(c, '#c9ced8', 40, 66, 9, 50, 2); c.save(); c.translate(45, 74); c.rotate(-0.12); for (let i = 0; i < 6; i++) box(c, i % 2 ? '#fff' : '#d8453c', i * 13, -4, 13, 8, 0); c.restore(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.8; for (const r of [7, 13, 19]) { c.beginPath(); c.arc(49, 80, r, 0, 1.45); c.stroke(); } for (const a of [0.1, 0.7, 1.35]) line(c, 'rgba(255,255,255,.55)', 0.8, 49, 80, 49 + 21 * Math.cos(a), 80 + 21 * Math.sin(a)); oval(c, INK, 62, 92, 2.4);
  // Eule mit Schlafmütze auf dem Pfosten
  oval(c, '#8a6242', 45, 53, 11, 13); oval(c, '#d9b98c', 45, 57, 7, 8); for (const q of [-1, 1]) { oval(c, '#f2dfc0', 45 + q * 4.6, 48, 4.4); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(45 + q * 4.6, 47.4, 2.6, 0.2, 2.9); c.stroke(); } c.fillStyle = '#f2a53d'; c.beginPath(); c.moveTo(43, 51); c.lineTo(47, 51); c.lineTo(45, 55); c.fill();
  c.fillStyle = '#5b8fe0'; c.beginPath(); c.moveTo(35, 43); c.quadraticCurveTo(44, 20, 62, 36); c.quadraticCurveTo(54, 34, 55, 43); c.fill(); line(c, '#fff', 3.4, 35, 43, 55, 43); oval(c, '#fff', 63, 38, 3.4);
  // Lagerfeuerrest, darüber die Socken auf der Leine
  line(c, '#8a5a34', 3, 236, 116, 236, 68); line(c, '#8a5a34', 3, 306, 116, 306, 66); line(c, '#e9e2cf', 1.2, 236, 72, 271, 79, 306, 70); for (const [x, y, f] of [[250, 75, '#e8604c'], [268, 79, '#f2c53d'], [288, 75, '#7fc8a0']] as const) { box(c, f, x - 3, y, 6, 12, 2); box(c, f, x - 3, y + 9, 11, 5.5, 2.5); }
  // Zwei Schläfer Rücken an Rücken unter einer Decke
  for (const q of [-1, 1]) { const x = 165 + q * 17, f = q < 0 ? '#5f7f4a' : '#8a6aa8', d = q < 0 ? '#46613a' : '#694d86'; box(c, f, x - 14, 84, 28, 34, 11); line(c, f, 11, x + q * 4, 114, x + q * 34, 115); oval(c, '#3a2c26', x + q * 39, 112, 6, 7); oval(c, q < 0 ? '#f0c39c' : '#b98260', x + q * 2, 73, 11.5, 11); oval(c, 'rgba(232,96,76,.4)', x + q * 8, 77, 2.8, 2); c.strokeStyle = INK; c.lineWidth = 1.7; c.beginPath(); c.arc(x + q * 6, 71, 2.7, 0.2, 2.9); c.stroke(); oval(c, '#8a3c34', x + q * 7.5, 79.5, 2, 2.6); c.fillStyle = d; c.beginPath(); c.arc(x, 69, 13.5, Math.PI, 0); c.fill(); box(c, d, x - 16, 67, 32, 4, 2); }
  c.fillStyle = '#c9543f'; c.beginPath(); c.moveTo(130, 100); c.quadraticCurveTo(165, 92, 200, 100); c.lineTo(207, 118); c.quadraticCurveTo(165, 124, 123, 118); c.fill(); for (const x of [142, 158, 174, 190]) line(c, '#f2c98a', 2, x, 97, x + (x - 166) * 0.12, 120);
  // Maus auf dem Helm
  oval(c, '#c9c4cc', 148, 52, 7, 5); oval(c, '#c9c4cc', 142, 50, 4); oval(c, '#f0b8c0', 141, 46, 2.6); oval(c, '#f0b8c0', 145, 46, 2.6); line(c, INK, 1, 139.5, 50.5, 142, 50.5); line(c, '#f0b8c0', 1.4, 154, 53, 161, 50, 166, 53);
  c.fillStyle = '#fff'; for (const [x, y, z] of [[206, 62, 13], [216, 46, 17], [229, 26, 22]]) { c.font = `700 ${z}px Bitter, Georgia, serif`; c.fillText('Z', x, y); }
});
const ICON: Record<NapAct, string> = { card: 'Heart', gold: 'Coins', raid: 'Swords', no: 'Moon' };
export function napCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.nap!, foe = x.foe!, w = s.wars.find((q) => (q.a === foe && q.b === s.player) || (q.b === foe && q.a === s.player)), name = c.name(foe);
  const small = (act: NapAct): string => (act === 'card' ? t('nap_s_card', { a: signed(NAP_CARD.rel), b: signed(NAP_CARD.stab) }) : act === 'gold' ? t('nap_s_gold', { v: fmt(napPay(s, foe)), n: Math.round(napChance(s, foe) * 20) * 5 }) : act === 'raid' ? t('nap_s_raid', { fx: fxText(NAP_FX), n: NAP_RAID.days, m: Math.round((1 - NAP_RAID.morale) * 100) }) : t('nap_s_no'));
  const btn = (act: NapAct): string => { const no = napBlock(s, act), pal = no === 'pal' ? napPal(s, foe) : -1; return `<button ${no ? 'disabled' : `data-cmd="${esc(JSON.stringify({ t: 'nap', act }))}"`}>${c.icon(ICON[act])}<span>${esc(t('nap_' + act))}<small>${esc(no ? t('nap_x_' + no, { c: pal >= 0 ? c.name(pal) : '' }) : small(act))}</small></span></button>`; };
  return `<div class="offer dilemma waraim nap" role="dialog"><img class="topic" alt="" src="${pic()}"><b>${esc(t('nap_h'))}</b><p>${esc(t('nap_t', { c: name, n: s.day - (w?.hot ?? w?.start ?? s.day) }))} ${esc(t('dl_until', { date: c.fdate(x.until!) }))}</p><div class="aims">${NAP_ACTS.map(btn).join('')}</div></div>`;
}
