// Karte „Krieg nebenan“: Der Nachbar verliert, und der Spieler schaut über den Gartenzaun.

import { borderLand, NEXT_BACK, NEXT_HOME, NEXT_TAKE, doorBlock, nextChance, nextCost, nextLost, nextMen, nextThanks, canVassalize, type NextAct } from '../sim';
import { make } from './art';
import { percent, t } from './i18n';
import { box, line, oval } from './slips';
import { signed, type WinCtx } from './windows';

const INK = '#1a2238', pc = (v: number): string => Math.round(v * 100) + percent();
/** Links unser Garten mit Blumen und Gartenzwerg, in der Mitte der Zaun, rechts eine Prügelwolke mit Stiefeln und Helmen. */
const pic = (): string => make('nextdoor', 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 330, 0); g.addColorStop(0, '#9fd8ee'); g.addColorStop(0.45, '#cfe6e6'); g.addColorStop(1, '#e8b98a'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = '#7fb562'; c.fillRect(0, 98, 150, 42); c.fillStyle = '#b49a63'; c.fillRect(150, 98, 180, 42);
  box(c, '#f4e3c0', 10, 48, 62, 54, 3); c.fillStyle = '#c0553f'; c.beginPath(); c.moveTo(2, 50); c.lineTo(41, 20); c.lineTo(80, 50); c.fill(); box(c, '#7a4e30', 34, 74, 15, 28, 2); oval(c, '#e6b93f', 45, 89, 1.5); for (const x of [17, 54]) { box(c, '#8fd0ea', x, 60, 12, 12, 2); line(c, '#fff', 1.4, x + 6, 60, x + 6, 72); line(c, '#fff', 1.4, x, 66, x + 12, 66); }
  for (const [x, f] of [[12, '#e8604c'], [24, '#f2c53d'], [62, '#e58ac0'], [74, '#f4ead4']] as const) { line(c, '#4a7d3c', 1.8, x, 112, x, 103); for (let q = 0; q < 5; q++) oval(c, f, x + Math.cos(q * 1.257) * 3, 101 + Math.sin(q * 1.257) * 3, 2.1); oval(c, '#fff3b8', x, 101, 1.5); }
  // Der Gartenzwerg hält sich die Augen zu
  box(c, '#3f6fa8', 92, 106, 15, 17, 5); oval(c, '#f0c9a4', 99.5, 101, 7); c.fillStyle = '#fff'; c.beginPath(); c.arc(99.5, 104, 7, 0, Math.PI); c.fill(); c.fillStyle = '#d8452f'; c.beginPath(); c.moveTo(91, 98); c.lineTo(100, 78); c.lineTo(108, 98); c.fill(); for (const q of [-1, 1]) { line(c, '#3f6fa8', 3.4, 99.5 + q * 7, 111, 99.5 + q * 4, 103); oval(c, '#f0c9a4', 99.5 + q * 3.2, 100.5, 2.8); }
  // Prügelwolke
  for (const [x, y, r] of [[222, 84, 24], [250, 68, 26], [280, 82, 25], [252, 94, 28], [228, 104, 17], [282, 104, 18], [206, 96, 13], [303, 95, 13]]) oval(c, '#8d7a6a', x, y + 2, r + 1.6);
  for (const [x, y, r] of [[222, 84, 24], [250, 68, 26], [280, 82, 25], [252, 94, 28], [228, 104, 17], [282, 104, 18], [206, 96, 13], [303, 95, 13]]) oval(c, '#efe3d2', x, y, r);
  c.strokeStyle = '#cdbba6'; c.lineWidth = 2.4; for (const [x, y, r, a] of [[236, 78, 10, 3.6], [266, 90, 12, 0.4], [250, 104, 9, 2], [274, 72, 8, 5]]) { c.beginPath(); c.arc(x, y, r, a, a + 2.3); c.stroke(); }
  const star = (x: number, y: number, r: number, f: string): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
  star(210, 52, 9, '#f2c53d'); star(296, 46, 7, '#e8604c'); star(254, 32, 6, '#f2c53d'); star(316, 70, 5, '#f2c53d');
  const boot = (x: number, y: number, a: number): void => { c.save(); c.translate(x, y); c.rotate(a); box(c, '#3b4a66', -4, -12, 8, 12, 2); box(c, INK, -4.5, -2, 9, 11, 2); box(c, INK, -4.5, 4, 16, 6, 3); c.restore(); };
  boot(205, 80, -1.9); boot(306, 82, 1.7); boot(262, 124, 0.2);
  for (const [x, y, f, a] of [[226, 60, '#4c6342', -0.5], [286, 60, '#8a4a3a', 0.5]] as const) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = f; c.beginPath(); c.arc(0, 0, 10, Math.PI, 0); c.fill(); box(c, f, -12.5, -1.4, 25, 3.4, 1.7); c.restore(); }
  // Zaun mit einem Paar Augen dahinter
  oval(c, '#f0c9a4', 160, 72, 10); c.fillStyle = '#7a4e30'; c.beginPath(); c.arc(160, 70, 10.4, Math.PI, 0); c.fill(); for (const q of [-1, 1]) { oval(c, '#fff', 160 + q * 4, 72, 2.8); oval(c, INK, 159 + q * 4, 72, 1.4); }
  for (let x = 124; x < 190; x += 13) { c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(x, 122); c.lineTo(x, 82); c.lineTo(x + 5, 75); c.lineTo(x + 10, 82); c.lineTo(x + 10, 122); c.fill(); line(c, '#d8cdb8', 1, x + 10, 82, x + 10, 122); } box(c, '#f1e7d2', 120, 88, 72, 5, 1.5); box(c, '#f1e7d2', 120, 108, 72, 5, 1.5); for (const x of [150, 169]) box(c, '#f0c9a4', x, 77, 8, 5, 2.4);
});
const ICON: Record<NextAct, string> = { take: 'Flag', wing: 'Shield', home: 'House', no: 'X' };
export function nextCard(c: WinCtx): string {
  const { s, esc, fmt } = c, { v, foe, until } = s.nextdoor!, p = s.player, lost = Math.round(nextLost(s, v!) * 100);
  const text: Record<NextAct, string> = {
    take: t('nbw_take_s', { n: borderLand(s, p, v!).length, a: signed(NEXT_TAKE.victim), b: signed(NEXT_TAKE.foe), t: signed(NEXT_TAKE.threat), s: signed(NEXT_TAKE.stab) }),
    wing: t(canVassalize(s, p, v!) ? 'nbw_wing_s' : 'nbw_wing_g', { g: fmt(nextThanks(s, v!)), p: pc(nextChance(s)), b: pc(NEXT_BACK) }),
    home: t('nbw_home_s', { g: fmt(nextCost(s)), m: fmt(nextMen(s)), s: signed(NEXT_HOME.stab), r: signed(NEXT_HOME.rel) }), no: t('nbw_no_s'),
  };
  const btn = (act: NextAct): string => { const no = doorBlock(s, act); return `<button ${no ? 'disabled' : `data-cmd="${esc(JSON.stringify({ t: 'nextdoor', act }))}"`}>${c.icon(ICON[act])}<span>${esc(t('nbw_' + act))}<small>${esc(no ? t('nbw_x_' + no, { v: fmt(nextCost(s)) }) : text[act])}</small></span></button>`; };
  return `<div class="offer dilemma waraim nextdoor" role="dialog"><img class="topic" alt="" src="${pic()}"><b>${esc(t('nbw_h'))}</b><p>${esc(t(!s.stats[p].neighbors.includes(v!) ? (lost < 1 ? 'nbw_far0' : 'nbw_far') : lost < 1 ? 'nbw_t0' : 'nbw_t', { v: c.name(v!), c: c.name(foe!), n: lost }))} ${esc(t('dl_until', { date: c.fdate(until!) }))}</p><div class="aims">${(['take', 'wing', 'home', 'no'] as const).map(btn).join('')}</div></div>`;
}
