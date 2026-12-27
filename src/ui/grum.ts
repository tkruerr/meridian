// Grummel, der laufende Berg: Karte mit seinem Kummer, der Stand im Fenster „Aufträge“ und der Hinweis in der Lage.

import { GRUM_HERE, GRUM_HERO, GRUM_LURE_REL, GRUM_MAD, GRUM_NEEDS, GRUM_PAL, atWar, grumCost, grumDaily, grumEta, grumHere, grumLand, grumLoot, grumLureCost, grumLures, grumPal, grumPush, grumReady, grumSend, type GrumNeed } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, fxText, type WinCtx } from './windows';

const GRASS = '#6fa95a', DARK = '#4c7d49', ROCK = '#8f8a9c', INK = '#1a2238', SNOW = '#f7f4ff';
const ICON: Record<GrumNeed, string> = { brush: 'Brush', cake: 'Cake', scarf: 'Snowflake', song: 'Music' };
type Mood = 'wake' | 'mad' | 'soft' | 'pal';
/** Grummel über den Dächern: verschlafen, brummig, fast besänftigt oder zusammengerollt vor der Haustür */
const pic = (k: Mood): string => make('grum-' + k, 330, 140, 3, (c) => {
  const night = k === 'wake', g = c.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, night ? '#2a3566' : k === 'mad' ? '#d9765a' : '#6fb7e0'); g.addColorStop(1, night ? '#e39a7a' : '#ffe2b0'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineJoin = c.lineCap = 'round';
  glow(c, 'rgba(255,230,160,.6)', 270, 34, 60); oval(c, '#ffe9a8', 270, 34, 13);
  for (const [x, y, r] of [[40, 30, 16], [58, 34, 12], [300, 62, 14]]) oval(c, 'rgba(255,255,255,.55)', x, y, r, r * 0.55);
  c.fillStyle = '#7f94ad'; c.beginPath(); c.moveTo(0, 104); for (let i = 0; i <= 11; i++) c.lineTo(i * 30, 92 + (i % 2) * 14); c.lineTo(330, 140); c.lineTo(0, 140); c.fill();
  const low = k === 'pal' ? 16 : 0;
  // Beine und Arme
  if (k !== 'pal') { for (const q of [-1, 1]) { box(c, ROCK, 160 + q * 28 - 14, 104, 28, 28, 9); oval(c, '#7a7488', 160 + q * 28 + q * 3, 131, 20, 7); } }
  c.fillStyle = ROCK; c.beginPath(); c.moveTo(86, 122); c.quadraticCurveTo(92, 62 + low, 132, 34 + low); c.quadraticCurveTo(160, 6 + low, 188, 34 + low); c.quadraticCurveTo(228, 62 + low, 234, 122); c.closePath(); c.fill();
  c.fillStyle = GRASS; c.beginPath(); c.moveTo(86, 122); c.quadraticCurveTo(90, 84 + low, 108, 60 + low); c.quadraticCurveTo(116, 74 + low, 128, 62 + low); c.quadraticCurveTo(122, 100, 134, 122); c.fill(); c.beginPath(); c.moveTo(234, 122); c.quadraticCurveTo(230, 84 + low, 212, 60 + low); c.quadraticCurveTo(204, 76 + low, 193, 64 + low); c.quadraticCurveTo(198, 100, 186, 122); c.fill();
  c.fillStyle = SNOW; c.beginPath(); c.moveTo(132, 34 + low); c.quadraticCurveTo(160, 4 + low, 188, 34 + low); c.quadraticCurveTo(180, 46 + low, 172, 36 + low); c.quadraticCurveTo(162, 52 + low, 152, 37 + low); c.quadraticCurveTo(142, 46 + low, 132, 34 + low); c.fill();
  for (const [x, y, r] of [[104, 82, 9], [116, 92, 7], [216, 82, 9], [207, 95, 7]]) { line(c, '#6a4526', 3, x, y + low / 2 + r, x, y + low / 2 + r + 6); oval(c, DARK, x, y + low / 2, r); }
  // Eine Hütte mit Licht wohnt auf seiner Schulter
  box(c, '#a5552f', 196, 45 + low, 16, 12, 1); c.fillStyle = '#5a2f1c'; c.beginPath(); c.moveTo(193, 46 + low); c.lineTo(204, 36 + low); c.lineTo(215, 46 + low); c.fill(); box(c, '#ffd75e', 201, 48 + low, 5, 5, 1);
  // Gesicht
  const y = 74 + low;
  if (k === 'pal') { for (const q of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(160 + q * 17, y - 2, 7, 0.2, 2.9); c.stroke(); } c.beginPath(); c.arc(160, y + 13, 10, 0.3, 2.84); c.stroke(); c.fillStyle = INK; c.font = '700 17px sans-serif'; c.fillText('Z', 236, 52); c.font = '700 13px sans-serif'; c.fillText('z', 252, 40); }
  else {
    for (const q of [-1, 1]) { oval(c, '#fff', 160 + q * 17, y, 11, k === 'wake' ? 7 : 12); oval(c, INK, 160 + q * 15, y + (k === 'wake' ? 1 : 2), 5); oval(c, '#fff', 158 + q * 15, y - 1, 1.7); }
    if (k === 'mad') { line(c, INK, 5, 136, y - 17, 153, y - 10); line(c, INK, 5, 184, y - 17, 167, y - 10); } else if (k === 'wake') for (const q of [-1, 1]) { c.fillStyle = ROCK; c.fillRect(160 + q * 17 - 12, y - 9, 24, 7); line(c, INK, 2.5, 160 + q * 17 - 11, y - 2, 160 + q * 17 + 11, y - 2); }
    c.strokeStyle = INK; c.lineWidth = 3.4; if (k === 'wake') oval(c, INK, 160, y + 24, 8, 11); else { c.beginPath(); k === 'mad' ? c.arc(160, y + 32, 11, 3.6, 5.82) : c.arc(160, y + 17, 9, 0.3, 2.84); c.stroke(); }
    for (const q of [-1, 1]) oval(c, 'rgba(232,120,110,.5)', 160 + q * 30, y + 14, 7, 4);
  }
  // Das Städtchen zu seinen Füßen
  [[14, 22, '#f3dcc0', '#c9523a'], [40, 28, '#e9c9a4', '#7a4a86'], [64, 18, '#f3dcc0', '#3f7ea6'], [250, 24, '#e9c9a4', '#c9523a'], [276, 30, '#f3dcc0', '#3f7ea6'], [302, 20, '#e9c9a4', '#7a4a86']].forEach(([x, h, w, r]) => { const X = x as number, H = h as number; box(c, w as string, X, 134 - H, 18, H + 6, 1); c.fillStyle = r as string; c.beginPath(); c.moveTo(X - 3, 135 - H); c.lineTo(X + 9, 123 - H); c.lineTo(X + 21, 135 - H); c.fill(); box(c, '#ffd75e', X + 6, 140 - H, 5, 6, 1); });
});
const btn = (c: WinCtx, cmd: object | null, icon: string, title: string, sub: string, cls = ''): string => `<button class="${cls}" ${cmd ? `data-cmd="${c.esc(JSON.stringify(cmd))}"` : 'disabled'}>${icon}<span>${c.esc(title)}<small>${c.esc(sub)}</small></span></button>`;
/** Laune, Ort und Ziel */
function state(c: WinCtx): string {
  const { s, esc } = c, g = s.grum!, w = grumLand(s), to = s.owner[s.cities![g.to!].cell], town = s.cities![g.to!], city = document.documentElement.lang === 'en' ? town.en : town.de, mad = Math.max(1, Math.round(g.mad!)), push = grumDaily(s);
  const way = g.rest !== undefined ? t('gru_sits', { city, n: Math.max(1, g.rest - s.day) }) : t(to === s.player ? 'gru_way_me' : 'gru_way', { city, c: to >= 0 ? c.name(to) : '', n: grumEta(s) });
  return `<div class="grumstate"><div><em>${esc(t('gru_mad'))}</em><i><b style="width:${(100 * mad) / GRUM_MAD}%"></b></i><strong>${mad}</strong></div><p>${w >= 0 ? flag(c, w) : ''}<span>${esc(way)}${w >= 0 ? ` <small>${esc(t(w === s.player ? 'gru_here_me' : 'gru_here', { c: c.name(w), fx: fxText(GRUM_HERE) }))}</small>` : ''}${push > 0 ? ` <small>${esc(t('gru_push', { v: Math.max(1, Math.round(push)), n: grumPush(s).length }))}</small>` : ''}</span></p></div>`;
}
function moves(c: WinCtx): string {
  const { s, esc, fmt } = c, g = s.grum!, gold = s.countries[s.player].treasury, ready = grumReady(s), cost = grumCost(s), lc = grumLureCost(s), send = grumSend(s), pushes = grumPush(s).length > 0;
  const needs = GRUM_NEEDS.map((x) => `<button ${ready && gold >= cost && g.off !== x ? `data-cmd="${esc(JSON.stringify({ t: 'grum', act: x }))}"` : 'disabled'}>${c.icon(ICON[x])}<span>${esc(t('gru_' + x))}</span></button>`).join('');
  const lures = grumLures(s).map((l) => btn(c, ready && gold >= lc ? { t: 'grum', act: 'lure', to: l.c } : null, flag(c, l.c), t('gru_lure', { c: c.name(l.c) }), atWar(s, s.player, l.c) ? t('gru_lure_war', { v: fmt(lc) }) : t('gru_lure_s', { v: fmt(lc), n: GRUM_LURE_REL }))).join('');
  const army = pushes ? '' : btn(c, send.length ? { t: 'grum', act: 'army' } : null, c.icon('Shield'), t('gru_army'), send.length ? t('gru_army_s', { v: fmt(grumLoot(s)), n: GRUM_HERO, d: Math.max(1, Math.round(grumDaily(s, send))) }) : t('gru_army_no'));
  return `<h4>${esc(t('gru_help', { v: fmt(cost) }))}</h4><div class="grumneeds">${needs}</div><h4>${esc(t('gru_other'))}</h4>${lures}${army}`;
}
const says = (s: WinCtx['s']): string => `<blockquote class="grumsay">${t(`gru_${s.grum!.want}_${(s.grum!.hint ?? 0) + 1}`)}</blockquote>`;
export function grumCard(c: WinCtx): string {
  const { s, esc } = c, g = s.grum!, wake = g.card === 'wake';
  return `<div class="offer dilemma waraim grum" role="dialog"><img class="topic" alt="" src="${pic(wake ? 'wake' : g.mad! > 45 ? 'mad' : 'soft')}"><b>${esc(t(wake ? 'gru_wake_h' : 'gru_ask_h'))}</b>${wake ? `<p>${esc(t('gru_wake'))}</p>` : ''}${says(s)}${g.off ? `<p class="hint">${esc(t('gru_not', { x: t('gru_' + g.off) }))}</p>` : ''}${state(c)}<div class="aims">${moves(c)}${btn(c, { t: 'grum', act: 'skip' }, c.icon('Hourglass'), t('gru_skip'), t('gru_skip_s'))}</div>${wake ? `<p class="hint">${esc(t('gru_prize', { fx: fxText(GRUM_PAL) }))}</p>` : ''}</div>`;
}
export function grumHtml(c: WinCtx): string {
  const { s, esc } = c, g = s.grum; if (!g) return '';
  if (grumHere(s)) return `<h3>${esc(t('gru'))}</h3><div class="grumbox waraim"><img alt="" src="${pic(g.mad! > 45 ? 'mad' : 'soft')}">${says(s)}${state(c)}<button data-a="goCell" data-v="${g.cell}">${c.icon('MapPin')}${esc(t('gru_show'))}</button>${grumReady(s) ? '' : `<p class="hint">${esc(t('gru_soon', { n: g.act! - s.day }))}</p>`}<div class="aims">${moves(c)}</div><p class="hint">${esc(t('gru_prize', { fx: fxText(GRUM_PAL) }))}</p></div>`;
  return grumPal(s) ? `<h3>${esc(t('gru'))}</h3><div class="grumbox"><img alt="" src="${pic('pal')}"><p>${esc(t('gru_pal', { date: c.fdate(g.pal!), fx: fxText(GRUM_PAL) }))}</p></div>` : '';
}
export function grumSituation(c: WinCtx): { cls: string; text: string; w: 'missions'; pg: 'aims' }[] {
  const { s } = c; if (!grumHere(s) || s.grum!.card) return [];
  const g = s.grum!, w = grumLand(s), to = s.cities![g.to!], city = document.documentElement.lang === 'en' ? to.en : to.de, mine = s.owner[to.cell] === s.player;
  return [{ cls: mine || w === s.player ? 'bad' : '', text: g.rest !== undefined ? t('sit_gru_sits', { city, n: Math.max(1, g.rest - s.day) }) : t('sit_gru', { city, n: grumEta(s) }), w: 'missions', pg: 'aims' }];
}
