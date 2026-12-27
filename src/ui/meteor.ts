// Ein Stern fällt ins Meer: Karten zum Start, zum Treffen an der Fundstelle und für den geborgenen Stern, dazu der Stand im Fenster „Aufträge“ und in der Lage.

import { METEOR_BACK_REL, METEOR_BACK_STAB, METEOR_PUSH_DAYS, METEOR_PUSH_REL, METEOR_REL, METEOR_WORK, meteorBoatCost, meteorBoatDays, meteorFleet, meteorGold, meteorOn, meteorRace, meteorShare, meteorUse } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, fxText, type WinCtx } from './windows';

const INK = '#1a2238';
type Look = 'fall' | 'meet' | 'won';
function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, sad = false): void {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.55 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * 0.3; c.strokeStyle = '#ffd34d'; c.stroke(); c.fillStyle = '#ffd34d'; c.fill();
  for (const q of [-1, 1]) { oval(c, INK, x + q * r * 0.24, y - r * 0.02, r * 0.09, r * 0.14); oval(c, 'rgba(240,120,110,.55)', x + q * r * 0.44, y + r * 0.2, r * 0.12, r * 0.08); }
  c.strokeStyle = INK; c.lineWidth = r * 0.08; c.lineCap = 'round'; c.beginPath(); if (sad) c.arc(x, y + r * 0.22, r * 0.09, 0, 7); else c.arc(x, y + r * 0.12, r * 0.17, 0.3, 2.84); c.stroke();
}
function ship(c: CanvasRenderingContext2D, x: number, y: number, hull: string, m = 1): void {
  c.save(); c.translate(x, y); c.scale(m, 1); c.fillStyle = hull; c.beginPath(); c.moveTo(-34, 0); c.lineTo(36, -3); c.lineTo(26, 16); c.lineTo(-26, 16); c.closePath(); c.fill(); box(c, '#f4ead4', -20, -16, 30, 16, 3); for (const q of [-13, -5, 3]) oval(c, '#4a86b8', q, -8, 2.6); box(c, '#e0523a', -10, -28, 8, 12, 1); box(c, INK, -10, -30, 8, 4, 1); line(c, '#6a5a48', 2.4, 16, 0, 28, -22); line(c, '#6a5a48', 1.2, 28, -22, 34, -4); c.restore();
}
/** Nacht über dem Meer: Der Stern plumpst ins Wasser, zwei Schiffe treffen sich, oder er sitzt gerettet an Deck. */
const pic = (k: Look): string => make('meteor-' + k, 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 104); g.addColorStop(0, '#1b2350'); g.addColorStop(1, k === 'won' ? '#c77a8a' : '#4d5fa8'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineJoin = c.lineCap = 'round';
  for (let i = 0; i < 38; i++) oval(c, `rgba(255,246,214,${0.35 + (i % 4) * 0.18})`, (i * 83) % 330, (i * 37) % 88, i % 5 ? 1 : 1.8);
  oval(c, '#fff3cf', 292, 26, 14); oval(c, '#243066', 286, 22, 12);
  if (k === 'fall') { for (const [w, a] of [[26, 0.18], [15, 0.3], [6, 0.6]] as const) { c.strokeStyle = `rgba(255,214,110,${a})`; c.lineWidth = w; c.beginPath(); c.moveTo(30, 6); c.quadraticCurveTo(110, 18, 164, 62); c.stroke(); } glow(c, 'rgba(255,220,120,.8)', 170, 68, 58); star(c, 170, 68, 26, true); }
  c.fillStyle = '#25558a'; c.fillRect(0, 100, 330, 40);
  if (k === 'fall') { ship(c, 268, 100, '#3f8f74', -0.8); for (const [x, y] of [[132, 92], [146, 82], [196, 84], [210, 93]]) oval(c, '#bfe2f4', x, y, 4, 6); }
  if (k === 'meet') { glow(c, 'rgba(255,220,120,.9)', 165, 98, 60); star(c, 165, 90, 20); ship(c, 70, 98, '#3f6fa8'); ship(c, 262, 98, '#a34a4a', -1); }
  if (k === 'won') { c.fillStyle = '#8a5a34'; c.beginPath(); c.moveTo(40, 84); c.lineTo(296, 80); c.lineTo(268, 126); c.lineTo(72, 126); c.fill(); line(c, '#5f3b1e', 3, 52, 98, 286, 95); glow(c, 'rgba(255,224,130,.95)', 165, 56, 74); star(c, 165, 54, 32); box(c, '#f4ead4', 128, 78, 74, 10, 4); line(c, '#e88aa6', 5, 134, 80, 196, 80);
    for (const [x, s, h] of [[90, '#3f6fa8', '#5a3a26'], [238, '#c0504a', '#2a2430']] as const) { box(c, s, x - 9, 62, 18, 22, 6); oval(c, '#f0c39c', x, 54, 8.4); c.fillStyle = h; c.beginPath(); c.arc(x, 52, 8.8, Math.PI, 0); c.fill(); for (const q of [-1, 1]) { oval(c, INK, x + q * 3, 54, 1.1); line(c, s, 4, x + q * 8, 67, x + q * 15, 52); } c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.arc(x, 56, 3, 0.2, 2.9); c.stroke(); } }
  for (let j = 0; j < 2; j++) { c.fillStyle = j ? '#2f6ea6' : 'rgba(52,112,166,.85)'; c.beginPath(); c.moveTo(0, 140); c.lineTo(0, 118 + j * 10); for (let i = 0; i < 12; i++) c.quadraticCurveTo(i * 30 + 15 - j * 8, 111 + j * 10, i * 30 + 30, 118 + j * 10); c.lineTo(330, 140); c.fill(); }
});
const btn = (c: WinCtx, act: string, on: boolean, icon: string, title: string, sub: string): string => `<button ${on ? `data-cmd="${c.esc(JSON.stringify({ t: 'meteor', act }))}"` : 'disabled'}>${c.icon(icon)}<span>${c.esc(title)}<small>${c.esc(sub)}</small></span></button>`;
/** Das Rennen: wer unterwegs ist und wie weit der Stern schon aus dem Wasser ist */
function race(c: WinCtx): string {
  const { s, esc } = c, l = meteorRace(s); if (!l.length) return `<p class="hint">${esc(t('stf_nobody'))}</p>`;
  return `<ul class="starrace">${l.map((x) => `<li class="${x.c === s.player ? 'me' : ''}">${flag(c, x.c)}<span><b>${esc(x.c === s.player ? t('stf_you') : c.name(x.c))}</b><i><u style="width:${Math.min(100, (100 * x.done) / METEOR_WORK)}%"></u></i></span><em>${esc(x.days > 0 ? t('stf_days', { n: x.days }) : t('stf_there'))}</em></li>`).join('')}</ul>`;
}
function ways(c: WinCtx): string {
  const { s, fmt } = c, r = s.meteor!, f = meteorFleet(s), v = meteorBoatCost(s), out = f ? r.sent?.includes(f.a.id) : false;
  return (out ? '' : btn(c, 'fleet', !!f, 'Anchor', t('stf_fleet'), f ? t('stf_fleet_s', { n: f.days }) : t('stf_fleet_no'))) + (r.boat !== undefined ? '' : btn(c, 'boat', s.countries[s.player].treasury >= v, 'Ship', t('stf_boat'), t('stf_boat_s', { v: fmt(v), n: meteorBoatDays(s) })));
}
export function meteorCard(c: WinCtx): string {
  const { s, esc } = c;
  return `<div class="offer dilemma waraim meteor" role="dialog"><img class="topic" alt="" src="${pic('fall')}"><b>${esc(t('stf_h'))}</b><p>${esc(t('stf_t'))}</p>${race(c)}<div class="aims">${ways(c)}${btn(c, 'skip', true, 'X', t('stf_skip'), t('stf_skip_s'))}</div><button class="link" data-a="goCell" data-v="${s.meteor!.cell}">${c.icon('MapPin')}${esc(t('pir_show'))}</button></div>`;
}
export function meteorMeetCard(c: WinCtx): string {
  const { s, esc } = c, who = c.name(s.meteor!.foe!);
  return `<div class="offer dilemma waraim meteor" role="dialog"><img class="topic" alt="" src="${pic('meet')}"><b>${esc(t('stf_meet_h'))}</b><p>${esc(t('stf_meet', { c: who }))}</p>${race(c)}<div class="aims">${btn(c, 'share', meteorShare(s), 'Handshake', t('stf_share'), meteorShare(s) ? t('stf_share_s', { r: METEOR_REL }) : t('stf_share_no'))}${btn(c, 'push', true, 'Swords', t('stf_push'), t('stf_push_s', { n: METEOR_PUSH_DAYS, r: METEOR_PUSH_REL }))}${btn(c, 'race', true, 'Hourglass', t('stf_race'), t('stf_race_s'))}</div></div>`;
}
export function meteorWonCard(c: WinCtx): string {
  const { s, esc, fmt } = c, half = s.meteor!.pal === undefined ? undefined : true;
  return `<div class="offer dilemma waraim meteor" role="dialog"><img class="topic" alt="" src="${pic('won')}"><b>${esc(t('stf_won_h'))}</b><p>${esc(t(half ? 'stf_won_half' : 'stf_won', { c: half ? c.name(s.meteor!.pal!) : '' }))}</p><div class="aims">${btn(c, 'lab', true, 'FlaskConical', t('stf_lab'), t('stf_use', { fx: fxText(meteorUse('lab', half)) }))}${btn(c, 'lamp', true, 'Lightbulb', t('stf_lamp'), t('stf_use', { fx: fxText(meteorUse('lamp', half)) }))}${btn(c, 'sell', true, 'Coins', t('stf_sell'), t('pir_keep_s', { v: fmt(meteorGold(s) / (half ? 2 : 1)) }))}${btn(c, 'back', true, 'Heart', t('stf_back'), t('stf_back_s', { r: METEOR_BACK_REL, n: METEOR_BACK_STAB }))}</div></div>`;
}
/** Im Fenster „Aufträge“: das laufende Rennen oder der eigene Stern */
export function meteorHtml(c: WinCtx): string {
  const { s, esc } = c, r = s.meteor; if (!r) return '';
  if (meteorOn(s)) return `<h3>${esc(t('stf'))}</h3><div class="grumbox waraim meteor"><img alt="" src="${pic('fall')}"><p>${esc(t('stf_rule', { date: c.fdate(r.until!) }))}</p>${race(c)}<div class="aims">${ways(c)}</div><button data-a="goCell" data-v="${r.cell}">${c.icon('MapPin')}${esc(t('pir_show'))}</button></div>`;
  const own = r.own?.find((x) => x.c === s.player && x.until > s.day);
  return own ? `<h3>${esc(t('stf'))}</h3><div class="grumbox"><img alt="" src="${pic('won')}"><p>${esc(t('stf_own', { date: c.fdate(own.until), fx: fxText(meteorUse(own.kind, own.half)) }))}</p></div>` : '';
}
export function meteorSituation(c: WinCtx): { cls: string; text: string; w: 'missions'; pg: 'aims' }[] {
  const { s } = c; if (!meteorOn(s) || s.meteor!.card) return [];
  const l = meteorRace(s), me = l.find((x) => x.c === s.player), foe = l.find((x) => x.c !== s.player && x.c !== s.meteor!.pal), pc = (v: number): number => Math.min(99, Math.round((100 * v) / METEOR_WORK));
  return [{ cls: '', text: !me ? t('sit_stf') : me.days > 0 ? t('sit_stf_way', { n: me.days }) : foe && foe.done > 0 ? t('sit_stf_foe', { v: pc(me.done), c: c.name(foe.c), w: pc(foe.done) }) : t('sit_stf_me', { v: pc(me.done) }), w: 'missions', pg: 'aims' }];
}
