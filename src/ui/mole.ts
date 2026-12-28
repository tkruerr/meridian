// Der Maulwurf: Gegenüberstellung im Keller des Palasts (Bühne 1000 breit, das Handy zeigt nur etwa 311 bis 689) und dieselbe Frage als Karte.

import { MOLE_ASKS, MOLE_CLUES, MOLE_LEAK, MOLE_STAB, MOLE_SWAP, MOLE_WRONG, moleGold, moleHas, moleLeft, moleSays, type GameState, type MoleClue, type MoleRole } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const MOLE_FILM = 12; // Platz in FILMS (main.ts)
export const MOLE_ICON: Record<MoleClue, string> = { hat: 'Shield', glass: 'Eye', brolly: 'Bell' };
export interface Lineup { roles: readonly MoleRole[]; looks: readonly number[]; left: readonly number[]; pick?: number; good?: boolean }
const INK = '#101a2e', IVORY = '#f4ead2', GOLD = '#e6b93f', RED = '#d9483a', FLOOR = 398, XS = [360, 453, 547, 640];
/** Fläche einer Person im Bild, zum Antippen. */
export const personSpot = (i: number): [number, number, number, number] => [XS[i] - 45, 130, 90, 300];
/** Jacke, Hose, Haare, Haut je Dienst. */
const DRESS: Record<MoleRole, [string, string, string, string]> = {
  car: ['#2f3f63', '#1f2a45', '#3a2a22', '#e8b98c'], cook: ['#eef0ee', '#5c6675', '#b5622c', '#f0c9a4'], word: ['#7c4a78', '#3a2c48', '#1c1a22', '#b97f56'],
  garden: ['#5f8a4a', '#6b4a2e', '#d9d5cc', '#e2ad84'], files: ['#b07a3c', '#4a4038', '#7a4a2a', '#f0c9a4'], coat: ['#a03a3a', '#22242e', '#15161c', '#8a5a3c'],
  band: ['#3f6f8a', '#22303e', '#e0b060', '#f0c9a4'], pane: ['#e0a83c', '#4a6a8a', '#2a2028', '#8a5a3c'], mail: ['#3f8a7a', '#2c3a44', '#c0603a', '#f0c9a4'], comb: ['#f2ecf4', '#6a4a7a', '#4a2f22', '#d8a078'],
};
function extra(c: Ctx, r: MoleRole): void {
  if (r === 'car') for (const y of [-150, -132, -114]) for (const x of [-9, 9]) oval(c, GOLD, x, y, 3);
  else if (r === 'cook') { box(c, '#c9d3da', -20, -128, 40, 62, 5); line(c, '#c9d3da', 4, -14, -128, -10, -168); line(c, '#c9d3da', 4, 14, -128, 10, -168); line(c, '#7e8b98', 3, 4, -112, 14, -100); }
  else if (r === 'word') { line(c, IVORY, 3, -10, -172, 0, -152, 10, -172); oval(c, GOLD, 0, -146, 5); }
  else if (r === 'garden') { box(c, '#6b4a2e', -20, -136, 40, 64, 6); line(c, '#6b4a2e', 6, -14, -134, -14, -168); line(c, '#6b4a2e', 6, 14, -134, 14, -168); line(c, '#4f8f3f', 4, 4, -116, 4, -140); oval(c, '#e58fb0', 4, -144, 7); oval(c, GOLD, 4, -144, 3); }
  else if (r === 'files') { c.save(); c.translate(-8, -112); c.rotate(-0.12); box(c, '#e8cf8e', -22, -20, 44, 34, 2); box(c, '#f8f2e2', -18, -24, 34, 8, 1); c.restore(); }
  else if (r === 'band') { for (const y of [-152, -136, -120]) line(c, GOLD, 3.4, -20, y, 20, y); line(c, GOLD, 5, -12, -92, 10, -100); c.fillStyle = GOLD; c.beginPath(); c.moveTo(8, -104); c.lineTo(24, -114); c.lineTo(24, -88); c.lineTo(8, -96); c.fill(); }
  else if (r === 'pane') { box(c, '#5c8ab0', -19, -124, 38, 56, 5); box(c, '#4a7398', -11, -112, 22, 20, 3); line(c, '#8a5a35', 4, 3, -104, 7, -132); box(c, '#2c3440', -8, -140, 30, 8, 3); for (const [x, y, q] of [[-12, -146, 5], [-4, -154, 3.4], [-17, -156, 2.6]]) oval(c, 'rgba(220,240,255,.85)', x, y, q); }
  else if (r === 'mail') { line(c, '#7a4a2a', 6, -20, -166, 20, -100); box(c, '#9a6238', 2, -108, 26, 26, 4); box(c, '#fff8e4', 5, -120, 20, 15, 2); line(c, '#c8a878', 2, 5, -119, 15, -111, 25, -119); oval(c, RED, 15, -107, 3.4); }
  else if (r === 'comb') { for (const y of [-150, -132, -114]) oval(c, '#a888b8', 0, y, 2.8); box(c, '#d8cce0', -22, -140, 15, 17, 2); for (let i = 0; i < 3; i++) line(c, '#5a4a6a', 2, -19 + i * 4, -140, -19 + i * 4, -150); box(c, '#5a4a6a', -21, -154, 12, 5, 1); line(c, '#8a94a4', 3, 10, -104, 20, -128); line(c, '#8a94a4', 3, 20, -104, 10, -128); for (const x of [9, 21]) oval(c, RED, x, -101, 4); }
  else { box(c, '#f4ead2', -9, -172, 18, 44, 2); c.fillStyle = INK; c.beginPath(); c.moveTo(-12, -172); c.lineTo(12, -160); c.lineTo(12, -172); c.lineTo(-12, -160); c.fill(); }
}
function hair(c: Ctx, r: MoleRole, f: string): void {
  c.fillStyle = f;
  if (r === 'word' || r === 'mail') { c.beginPath(); c.ellipse(0, -204, 29, 32, 0, 0, 7); c.fill(); box(c, f, -29, -206, 58, 44, 12); }
  else if (r === 'cook') oval(c, f, 0, -238, 13);
  else if (r === 'comb') { oval(c, f, 4, -232, 25, 15); oval(c, f, 14, -240, 13, 9); }
  else if (r === 'coat') for (let i = 0; i < 9; i++) oval(c, f, 27 * Math.cos(Math.PI + i * Math.PI / 8), -208 + 27 * Math.sin(Math.PI + i * Math.PI / 8), 10);
}
function person(c: Ctx, r: MoleRole, look: number, time: number, i: number, mood: '' | 'caught' | 'innocent'): void {
  const [coat, legs, hairs, skin] = DRESS[r], sway = Math.sin(time * 1.1 + i * 1.9) * 1.6, blink = (time + i * 0.9) % 3.6 < 0.13, peek = Math.sin(time * 0.7 + i * 2.3) > 0.3 ? 2.6 : -2.6;
  oval(c, 'rgba(0,0,0,.35)', 0, 1, 40, 8); box(c, legs, -19, -76, 16, 72, 5); box(c, legs, 3, -76, 16, 72, 5); oval(c, INK, -13, -3, 14, 6); oval(c, INK, 13, -3, 14, 6);
  c.save(); c.translate(sway, 0);
  line(c, coat, 15, -25, -154, -33, -118, -29, -88); oval(c, skin, -29, -82, 8);
  if (moleHas(look, 'brolly')) line(c, coat, 15, 25, -154, 36, -124, 38, -104); else { line(c, coat, 15, 25, -154, 33, -118, 29, -88); oval(c, skin, 29, -82, 8); }
  c.fillStyle = coat; c.beginPath(); c.moveTo(-31, -160); c.quadraticCurveTo(-28, -174, -10, -175); c.lineTo(10, -175); c.quadraticCurveTo(28, -174, 31, -160); c.lineTo(25, -68); c.lineTo(-25, -68); c.fill();
  extra(c, r); hair(c, r, hairs); box(c, skin, -7, -186, 14, 16, 4); oval(c, skin, 0, -202, 23, 27);
  for (const d of [-1, 1]) oval(c, skin, d * 23, -200, 5, 7);
  c.fillStyle = hairs; if (r !== 'coat') { c.beginPath(); c.ellipse(0, -210, 24, 21, 0, Math.PI, 7 - 0.72); c.quadraticCurveTo(r === 'car' ? 0 : 6, -226, -24, -210); c.fill(); }
  if (r === 'garden') oval(c, hairs, 0, -187, 14, 5);
  if (moleHas(look, 'glass')) { line(c, INK, 4, -23, -204, 23, -204); for (const d of [-1, 1]) { oval(c, INK, d * 10, -202, 9.5, 8.5); line(c, 'rgba(180,220,255,.8)', 2, d * 10 - 4, -204, d * 10, -207); } }
  else for (const d of [-1, 1]) { oval(c, '#fff', d * 9, -203, 5.4, blink ? 0.8 : 6); if (!blink) oval(c, INK, d * 9 + peek, -202, 2.8); }
  c.strokeStyle = '#7a3a2a'; c.lineWidth = 2.6; c.beginPath(); if (mood === 'caught') c.arc(0, -180, 7, Math.PI + 0.3, -0.3); else if (mood === 'innocent') c.ellipse(0, -186, 4, 5, 0, 0, 7); else { c.moveTo(-6, -187); c.lineTo(6, -187); } c.stroke();
  if (mood) for (let k = 0; k < 3; k++) { const q = (time * 0.6 + k / 3) % 1; oval(c, `rgba(150,215,255,${1 - q})`, (k - 1) * 28, -226 + 34 * q, 3, 5); }
  if (moleHas(look, 'hat')) { oval(c, '#3a3128', 0, -221, 38, 8); c.fillStyle = '#4a3f33'; c.beginPath(); c.moveTo(-24, -222); c.quadraticCurveTo(-24, -254, -8, -251); c.quadraticCurveTo(0, -246, 8, -251); c.quadraticCurveTo(24, -254, 24, -222); c.fill(); box(c, GOLD, -24, -231, 48, 7, 1); }
  if (moleHas(look, 'brolly')) { c.fillStyle = RED; c.beginPath(); c.moveTo(32, -88); c.lineTo(48, -88); c.lineTo(42, -12); c.lineTo(38, -12); c.fill(); line(c, '#8a1d16', 2, 40, -88, 40, -14); line(c, '#c9d2da', 4, 40, -12, 40, -2); c.strokeStyle = '#8a5a35'; c.lineWidth = 5; c.beginPath(); c.moveTo(40, -88); c.lineTo(40, -112); c.arc(47, -112, 7, Math.PI, 0); c.stroke(); oval(c, skin, 39, -98, 8); }
  c.restore();
}
/** Die Gegenüberstellung: Wer nach den Aussagen ausscheidet, steht im Dunkeln; auf die Beschuldigte oder den Beschuldigten fällt das Licht. */
export function drawLineup(c: Ctx, s: Lineup, time: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, '#39424f'); g.addColorStop(1, '#7d8792'); c.fillStyle = g; c.fillRect(-60, -60, 1120, FLOOR + 60);
  for (let i = 0; i < 6; i++) { const y = 118 + i * 48; line(c, i % 2 ? 'rgba(16,26,46,.3)' : 'rgba(16,26,46,.6)', i % 2 ? 2 : 4, -60, y, 1060, y); }
  c.fillStyle = '#2a2622'; c.fillRect(-60, FLOOR - 8, 1120, 240); c.fillStyle = '#453b30'; c.fillRect(-60, FLOOR - 8, 1120, 7);
  for (const x of XS) { c.fillStyle = 'rgba(255,240,200,.09)'; c.beginPath(); c.moveTo(x - 14, 40); c.lineTo(x + 14, 40); c.lineTo(x + 58, FLOOR); c.lineTo(x - 58, FLOOR); c.fill(); }
  for (const x of XS) { line(c, INK, 4, x, -40, x, 30); c.fillStyle = '#1c2430'; c.beginPath(); c.moveTo(x - 20, 44); c.lineTo(x - 8, 26); c.lineTo(x + 8, 26); c.lineTo(x + 20, 44); c.fill(); oval(c, '#fff2c8', x, 45, 13, 5); }
  s.roles.forEach((r, i) => {
    const x = XS[i], hit = s.pick === i, off = s.pick === undefined ? !s.left.includes(i) : !hit, q = off ? ease(b, 0.2, 0.9) : 0;
    c.save(); c.translate(x, FLOOR + (hit ? 14 * ease(b, 0.1, 0.6) : 0)); if (hit) { const l = c.createRadialGradient(0, -140, 0, 0, -140, 170); l.addColorStop(0, 'rgba(255,236,170,.75)'); l.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = l; c.fillRect(-170, -310, 340, 340); }
    person(c, r, s.looks[i], time, i, hit ? (s.good ? 'caught' : 'innocent') : '');
    box(c, IVORY, -13, 8, 26, 25, 4); c.fillStyle = INK; c.font = '700 20px Georgia, serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 0, 28); c.restore();
    if (q > 0) { c.globalAlpha = 0.66 * q; c.fillStyle = '#0b1019'; c.fillRect(x - 47, 48, 94, FLOOR + 40 - 48); c.globalAlpha = q; if (s.pick === undefined) { line(c, RED, 9, x - 24, 208, x + 24, 256); line(c, RED, 9, x + 24, 208, x - 24, 256); } c.globalAlpha = 1; }
  });
  c.restore();
}
export const lineupOf = (s: GameState): Lineup => ({ roles: [...s.mole!.roles], looks: [...s.mole!.looks], left: moleLeft(s) });
const traits = (look: number): string => { const x = MOLE_CLUES.filter((y) => moleHas(look, y)).map((y) => t('mol_x_' + y)); return x.length ? x.join(', ') : t('mol_x_none'); };
export const suspectText = (s: GameState, i: number): string => traits(s.mole!.looks[i]);
export const suspectName = (s: GameState, i: number): string => t('mol_nr', { n: i + 1, r: t('mol_r_' + s.mole!.roles[i]) });
export const moleSaid = (s: GameState, x: MoleClue): string => t(`mol_a_${x}_${moleSays(s, x) ? 1 : 0}${s.mole!.until % 2 ? 'b' : ''}`);
export const moleStakes = (o: { s: () => GameState; fmt: (v: number) => string }): string => t('mol_stakes', { a: MOLE_STAB, v: o.fmt(moleGold(o.s(), MOLE_SWAP)), b: MOLE_WRONG, w: o.fmt(moleGold(o.s(), MOLE_LEAK)) });

export function moleCard(c: WinCtx): string {
  const { s, esc } = c, m = s.mole!, set = lineupOf(s), ask = m.asked.length < MOLE_ASKS;
  const btn = (cmd: object, icon: string, label: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'mole', ...cmd }))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${esc(label)}<small>${esc(sub)}</small></span></button>`;
  const img = make(`mole-${set.roles.join('')}-${set.looks.join('')}-${set.left.join('')}`, 460, 306, 2, (q) => { q.translate(-270, -132); drawLineup(q, set, 1, 9); }, true);
  return `<div class="offer dilemma waraim" role="dialog"><img class="topic mole" alt="" src="${img}"><b>${esc(t('mol_t'))}</b><p>${esc(m.asked.length ? m.asked.map((x) => moleSaid(s, x)).join(' ') : t('mol_in', { c: c.name(m.by) }))}</p>
    <p class="hint">${esc(ask ? t('mol_q', { n: MOLE_ASKS - m.asked.length }) : t('mol_who'))}</p>
    <div class="aims">${ask ? MOLE_CLUES.filter((x) => !m.asked.includes(x)).map((x) => btn({ act: 'ask', id: x }, MOLE_ICON[x], t('mol_w_' + x), t('mol_q_' + x))).join('') : set.roles.map((_, i) => btn({ act: 'blame', i }, 'Search', suspectName(s, i), suspectText(s, i), !set.left.includes(i))).join('')}</div>
    <button class="link" data-a="film" data-v="${MOLE_FILM}">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${esc(JSON.stringify({ t: 'mole', act: 'skip' }))}">${esc(t('mol_no'))}</button><small class="hint">${esc(moleStakes({ s: () => s, fmt: c.fmt }))} ${esc(t('mol_until', { date: c.fdate(m.until) }))}</small></div>`;
}
