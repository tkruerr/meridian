// Der Kessel: Karte für eine eingeschlossene eigene Armee und für eine fremde im eigenen Kessel.

import { KSL_AIR_DAYS, KSL_CAUGHT, KSL_FLAG_MEN, KSL_FLAG_REL, KSL_FLAG_STAB, KSL_GAP_REL, KSL_GAP_STAB, KSL_HERO_STAB, KSL_LOST, KSL_SONG_MORALE, kesselAirCost, kesselArmy, kesselBlock, kesselFoe, kesselFood, kesselLeft, kesselLoot, kesselNight, kesselRing, kesselSongCost, kesselSoup, POCKET_MORE, type KesselAct } from '../sim';
import { make } from './art';
import { percent, t } from './i18n';
import { box, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

const INK = '#1a2238';
const pc = (v: number): string => Math.round(v * 100) + percent();
/** Ein riesiger Suppentopf auf der Wiese: Über den Rand gucken Soldaten, ringsum brennen die Lagerfeuer der anderen. */
const pic = (own: boolean): string => make('kessel-' + (own ? 'in' : 'foe'), 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 104); g.addColorStop(0, own ? '#1d2549' : '#3a4a80'); g.addColorStop(1, own ? '#5a5a86' : '#e3a778'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < 26; i++) oval(c, `rgba(255,246,214,${0.25 + (i % 4) * 0.15})`, (i * 83) % 330, (i * 29) % 60, i % 5 ? 1 : 1.7);
  oval(c, '#fff3cf', 44, 26, 13); oval(c, own ? '#232c55' : '#46568c', 38, 22, 11.5);
  c.fillStyle = '#31594a'; c.beginPath(); c.moveTo(0, 104); c.quadraticCurveTo(80, 84, 170, 96); c.quadraticCurveTo(260, 106, 330, 86); c.lineTo(330, 140); c.lineTo(0, 140); c.fill(); c.fillStyle = '#274a3d'; c.beginPath(); c.moveTo(0, 126); c.quadraticCurveTo(165, 108, 330, 124); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  const tent = (x: number, y: number, m: number): void => { c.fillStyle = own ? '#a34a4a' : '#3f6fa8'; c.beginPath(); c.moveTo(x - 17 * m, y); c.lineTo(x, y - 21 * m); c.lineTo(x + 17 * m, y); c.fill(); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 5 * m, y); c.lineTo(x, y - 14 * m); c.lineTo(x + 5 * m, y); c.fill(); };
  const fire = (x: number, y: number): void => { glow(c, 'rgba(255,170,70,.7)', x, y - 4, 22); line(c, '#6a4326', 3, x - 7, y + 2, x + 7, y); line(c, '#6a4326', 3, x - 7, y, x + 7, y + 2); oval(c, '#ff9d3c', x, y - 6, 4.6, 8); oval(c, '#ffe08a', x, y - 4, 2.4, 4.6); };
  tent(34, 104, 1); tent(296, 100, 1); fire(66, 116); fire(268, 114);
  const men = [[116, 52], [148, 45], [182, 45], [214, 52]] as const, coat = own ? '#3f6fa8' : '#a34a4a';
  men.forEach(([x, y], i) => { box(c, coat, x - 10, y + 7, 20, 26, 6); oval(c, i % 2 ? '#e8b48c' : '#f0c9a4', x, y, 9.5); c.fillStyle = i % 2 ? '#56704a' : '#4c6342'; c.beginPath(); c.arc(x, y - 2, 11, Math.PI, 0); c.fill(); box(c, '#3d5136', x - 13, y - 3, 26, 3, 1.5); for (const q of [-1, 1]) oval(c, INK, x + q * 3.5, y + 2.4, 1.3); c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); if (own || i % 2) c.arc(x, y + 8, 2.6, 3.5, 5.9); else c.arc(x, y + 5.4, 1.4, 0, 7); c.stroke(); });
  if (own) { line(c, '#7a5a3a', 2.4, 165, 60, 165, 14); c.fillStyle = '#f4ead4'; c.beginPath(); c.moveTo(166, 14); c.quadraticCurveTo(180, 8, 196, 16); c.lineTo(195, 32); c.quadraticCurveTo(180, 25, 166, 31); c.fill(); c.fillStyle = INK; c.font = 'bold 13px sans-serif'; c.fillText('?', 177, 26); }
  else { line(c, '#7a5a3a', 3, 262, 104, 262, 62); c.fillStyle = '#e6b93f'; c.beginPath(); c.moveTo(262, 56); c.lineTo(238, 44); c.lineTo(238, 74); c.lineTo(262, 64); c.fill(); for (const [x, y] of [[228, 40], [230, 74], [238, 28]]) { oval(c, '#fff3cf', x, y, 3); line(c, '#fff3cf', 1.6, x + 2.6, y, x + 2.6, y - 10); } }
  c.fillStyle = '#59627a'; c.beginPath(); c.moveTo(92, 72); c.quadraticCurveTo(92, 128, 130, 130); c.lineTo(200, 130); c.quadraticCurveTo(238, 128, 238, 72); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(102, 78); c.quadraticCurveTo(104, 114, 130, 124); c.quadraticCurveTo(114, 104, 116, 78); c.fill(); box(c, '#7a849e', 84, 66, 162, 10, 5);
  for (const q of [-1, 1]) { c.strokeStyle = '#7a849e'; c.lineWidth = 5; c.beginPath(); c.arc(165 + q * 78, 90, 9, q < 0 ? Math.PI / 2 : -Math.PI / 2, q < 0 ? -Math.PI / 2 : Math.PI / 2); c.stroke(); }
});
export function kesselCard(c: WinCtx): string {
  const { s, esc, fmt } = c, a = kesselArmy(s)!, own = s.kessel!.card === 'in', foe = kesselFoe(s, a), gold = (v: number): string => t('pe_no_gold', { v: fmt(v) });
  const btn = (act: KesselAct, icon: string, sub: string): string => { const no = kesselBlock(s, act); return `<button ${no ? 'disabled' : `data-cmd="${esc(JSON.stringify({ t: 'kessel', act }))}"`}>${c.icon(icon)}<span>${esc(t('ksl_' + act))}<small>${esc(no === 'gold' ? gold(act === 'air' ? kesselAirCost(s) : kesselSongCost(s)) : no ? t('ksl_no_' + no) : sub)}</small></span></button>`; };
  const n = (v: number): string => (v > 0 ? '+' : '−') + Math.abs(v), food = kesselFood(a);
  const facts = `<ul class="kslfacts"><li>${c.icon('Users')}<b>${esc(fmt(a.strength))}</b><small>${esc(t('ksl_men'))}</small></li><li class="${food < 8 ? 'bad' : ''}">${c.icon('CookingPot')}<b>${food}</b><small>${esc(t(food === 1 ? 'ksl_food1' : 'ksl_food'))}</small></li><li>${c.icon('Hourglass')}<b>${kesselLeft(a)}</b><small>${esc(t(kesselLeft(a) === 1 ? 'ksl_left1' : 'ksl_left'))}</small></li></ul>`;
  const ways = own
    ? btn('night', 'Moon', t('ksl_night_s', { v: pc(kesselNight(s)), a: pc(KSL_LOST), b: pc(KSL_CAUGHT) })) + btn('hold', 'Shield', t('ksl_hold_s', { n: POCKET_MORE, v: n(KSL_HERO_STAB) })) + btn('air', 'Plane', t('ksl_air_s', { v: fmt(kesselAirCost(s)), n: KSL_AIR_DAYS })) + btn('flag', 'Flag', t('ksl_flag_s', { n: fmt(a.strength * KSL_FLAG_MEN), v: n(KSL_FLAG_STAB), r: n(KSL_FLAG_REL) }))
    : btn('soup', 'CookingPot', t('ksl_soup_s', { v: pc(kesselSoup(s)), g: fmt(kesselLoot(a)) })) + btn('song', 'Music', t('ksl_song_s', { v: fmt(kesselSongCost(s)), n: pc(KSL_SONG_MORALE) })) + btn('gap', 'Heart', t('ksl_gap_s', { r: n(KSL_GAP_REL), v: n(KSL_GAP_STAB) })) + btn('wait', 'Hourglass', t('ksl_wait_s'));
  return `<div class="offer dilemma waraim kessel" role="dialog"><img class="topic" alt="" src="${pic(own)}"><b>${esc(t(own ? 'ksl_in_h' : 'ksl_foe_h'))}</b><p>${esc(t(!own ? 'ksl_foe' : kesselRing(s, a) ? 'ksl_in' : 'ksl_alone', { c: c.name(own ? foe : a.owner) }))}</p>${facts}<div class="aims">${ways}</div><button class="link" data-a="goCell" data-v="${a.cell}">${c.icon('MapPin')}${esc(t('pir_show'))}</button></div>`;
}
