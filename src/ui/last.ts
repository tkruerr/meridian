// Karte zum letzten Zug: Beschützer, Kampf aus den Bergen oder teurer Frieden.

import { homeShare, LAST_BACK, LAST_DEAL_STAB, LAST_FX, LAST_HILL_DAYS, LAST_HILL_LOSS, LAST_HILL_MEN, LAST_HILL_STAB, LAST_PAY, LAST_YEARS, lastBlock, lastFoe, lastShield, REPAR_SHARE, type LastAct } from '../sim';
import { make } from './art';
import { percent, t } from './i18n';
import { box, glow, line, oval } from './slips';
import { fxText, signed, type WinCtx } from './windows';

const INK = '#1a2238', pc = (v: number): string => Math.round(v * 100) + percent();
/** Eine kleine Berghütte im Abendrot: Licht im Fenster, die Fahne noch oben, unten im Tal viele fremde Lagerfeuer. */
const pic = (): string => make('last', 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#2a2350'); g.addColorStop(0.6, '#b8566a'); g.addColorStop(1, '#f0a868'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < 20; i++) oval(c, `rgba(255,246,214,${0.25 + (i % 4) * 0.15})`, (i * 83) % 330, (i * 17) % 40, i % 5 ? 0.9 : 1.6);
  const peak = (f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
  peak('#6a4a74', 0, 92, 52, 40, 96, 84, 150, 30, 214, 92, 266, 46, 330, 90, 330, 140, 0, 140); peak('#f4ead4', 136, 44, 150, 30, 166, 46, 156, 52, 148, 45, 142, 52); peak('#f4ead4', 256, 55, 266, 46, 277, 55, 268, 61);
  c.fillStyle = '#2c3a4c'; c.beginPath(); c.moveTo(60, 140); c.quadraticCurveTo(110, 78, 176, 72); c.quadraticCurveTo(238, 76, 262, 140); c.fill();
  c.fillStyle = '#22303f'; c.fillRect(0, 124, 330, 16);
  for (const [x, y] of [[14, 122], [36, 129], [52, 120], [274, 121], [292, 129], [314, 122]]) { glow(c, 'rgba(255,150,60,.75)', x, y - 3, 13); oval(c, '#ffb04a', x, y - 3, 2.6, 4.6); }
  glow(c, 'rgba(255,214,120,.55)', 168, 66, 46); box(c, '#7a4e30', 144, 52, 50, 30, 2); for (const y of [59, 66, 73]) line(c, '#5f3b22', 1.4, 145, y, 193, y); peak('#8f3f3a', 136, 54, 169, 30, 202, 54); box(c, '#ffe08a', 151, 58, 13, 12, 1.5); line(c, '#5f3b22', 1.5, 157.5, 58, 157.5, 70); line(c, '#5f3b22', 1.5, 151, 64, 164, 64); box(c, '#4a2d1a', 174, 60, 12, 22, 1.5); oval(c, '#e6b93f', 183, 72, 1.3);
  line(c, '#d8c7a0', 2.4, 212, 84, 212, 34); c.fillStyle = '#e6b93f'; c.beginPath(); c.moveTo(213, 34); c.quadraticCurveTo(226, 28, 242, 36); c.lineTo(240, 52); c.quadraticCurveTo(226, 45, 213, 51); c.fill();
  for (const [x, f] of [[118, '#3f6fa8'], [131, '#3f8f74']] as const) { box(c, f, x - 6, 78, 12, 15, 4); oval(c, '#f0c9a4', x, 72, 6); c.fillStyle = '#4c6342'; c.beginPath(); c.arc(x, 71, 7, Math.PI, 0); c.fill(); for (const q of [-1, 1]) oval(c, INK, x + q * 2.2, 73, 0.9); }
});
const ICON: Record<LastAct, string> = { shield: 'Handshake', hills: 'Mountain', deal: 'Scale' };
export function lastMoveCard(c: WinCtx): string {
  const { s, esc, fmt } = c, foe = c.name(lastFoe(s)), big = lastShield(s);
  const text: Record<LastAct, string> = {
    shield: big < 0 ? '' : t('lst_shield_s', { c: c.name(big) }),
    hills: t('lst_hills_s', { a: pc(LAST_HILL_LOSS), m: fmt(s.stats[s.player].manpowerCap * LAST_HILL_MEN), n: LAST_HILL_DAYS, fx: fxText(LAST_FX), v: signed(LAST_HILL_STAB) }),
    deal: t('lst_deal_s', { a: pc(LAST_BACK), b: pc(LAST_PAY), r: pc(REPAR_SHARE), n: LAST_YEARS, v: signed(LAST_DEAL_STAB) }),
  };
  const btn = (act: LastAct): string => { const no = lastBlock(s, act); return `<button ${no ? 'disabled' : `data-cmd="${esc(JSON.stringify({ t: 'last', act }))}"`}>${c.icon(ICON[act])}<span>${esc(t('lst_' + act))}<small>${esc(no ? t('lst_nobody') : text[act])}</small></span></button>`; };
  return `<div class="offer dilemma waraim last" role="dialog"><img class="topic" alt="" src="${pic()}"><b>${esc(t('lst_h'))}</b><p>${esc(t('lst_t', { c: foe, n: Math.round(homeShare(s) * 100) }))} ${esc(t('dl_until', { date: c.fdate(s.last!.until!) }))}</p><div class="aims">${btn('shield')}${btn('hills')}${btn('deal')}</div></div>`;
}
