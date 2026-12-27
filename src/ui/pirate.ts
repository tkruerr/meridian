// Käpt’n Karamell: Karte mit dem Rätsel ihres Papageis, die Truhe nach dem Fang, der Stand im Fenster „Aufträge“ und der Hinweis in der Lage.

import { PIRATE_BACK_REL, PIRATE_BACK_STAB, PIRATE_FOUND, PIRATE_FOUND_REL, PIRATE_HULL, PIRATE_PAL, PIRATE_TRAP, atWar, pirateClose, pirateDaily, pirateFleets, pirateGuess, pirateHere, pirateHireCost, pirateMarks, piratePal, pirateTrapCost, pirateWon, portOwner } from '../sim';
import { make } from './art';
import { percent, t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, fxText, type WinCtx } from './windows';

const INK = '#1a2238', WOOD = '#9a5a2e', DARK = '#6d3b1c', CREAM = '#fff1d6', CARA = '#d98a3a';
type Mood = 'sea' | 'won' | 'pal';
/** Das Schiff mit Keksflagge und Karamellsegeln, am Bug der Papagei. Gefangen: Konfetti und offene Truhe. */
const pic = (k: Mood): string => make('pirate-' + k, 330, 140, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, k === 'sea' ? '#3a4f8a' : '#5fb4dc'); g.addColorStop(1, k === 'sea' ? '#f2a56a' : '#fdeac0'); c.fillStyle = g; c.fillRect(0, 0, 330, 140); c.lineJoin = c.lineCap = 'round';
  glow(c, 'rgba(255,236,170,.7)', 58, 74, 64); oval(c, '#ffe9a8', 58, 74, 20);
  for (const [x, y, r] of [[26, 26, 15], [46, 30, 11], [286, 30, 17], [308, 36, 12]]) oval(c, 'rgba(255,255,255,.6)', x, y, r, r * 0.5);
  // Insel mit Palme
  oval(c, '#e9c98a', 292, 102, 34, 9); line(c, DARK, 4, 296, 98, 302, 70); for (const [x, y] of [[-18, 4], [-12, -9], [6, -12], [18, -3], [17, 9]]) { c.strokeStyle = '#3f8f54'; c.lineWidth = 5; c.beginPath(); c.moveTo(302, 70); c.quadraticCurveTo(302 + x * 0.6, 62 + y, 302 + x, 74 + y); c.stroke(); }
  c.fillStyle = '#2f7fa8'; c.fillRect(0, 100, 330, 40);
  // Masten und Segel
  for (const [x, top] of [[128, 18], [176, 8]]) line(c, DARK, 4, x, 100, x, top);
  for (const [x, y, w, h] of [[128, 28, 40, 44], [176, 20, 50, 56]]) {
    c.save(); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.quadraticCurveTo(x + w / 2 + 13, y + h / 2, x + w / 2 - 3, y + h); c.lineTo(x - w / 2 - 3, y + h); c.quadraticCurveTo(x - w / 2 + 10, y + h / 2, x - w / 2, y); c.closePath(); c.fillStyle = CREAM; c.fill(); c.clip(); c.fillStyle = CARA; for (let i = 0; i < 6; i++) c.fillRect(x - w / 2 - 6 + i * 13, y, 6, h); c.restore();
  }
  // Keksflagge
  c.fillStyle = INK; c.beginPath(); c.moveTo(176, 4); c.quadraticCurveTo(192, -1, 206, 6); c.lineTo(205, 20); c.quadraticCurveTo(191, 14, 176, 19); c.fill(); oval(c, CARA, 190, 10, 5.4); for (const [x, y] of [[188, 8], [192, 9], [189, 12], [193, 13]]) oval(c, DARK, x, y, 1.1);
  // Rumpf
  c.fillStyle = WOOD; c.beginPath(); c.moveTo(88, 86); c.quadraticCurveTo(150, 98, 226, 74); c.quadraticCurveTo(222, 112, 196, 122); c.lineTo(114, 122); c.quadraticCurveTo(94, 112, 88, 86); c.fill(); c.strokeStyle = DARK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(94, 100); c.quadraticCurveTo(150, 110, 221, 92); c.stroke();
  for (const x of [122, 144, 166, 188]) { oval(c, INK, x, 107 - (x - 122) * 0.06, 4.6); oval(c, '#ffd75e', x, 107 - (x - 122) * 0.06, 2.6); }
  // Käpt’n Karamell mit Fernrohr oder winkend
  oval(c, '#b4502a', 150, 77, 10, 10); oval(c, '#f0c39c', 150, 77, 7.6); box(c, '#a3324a', 141, 84, 18, 12, 4); c.fillStyle = INK; c.beginPath(); c.moveTo(136, 72); c.quadraticCurveTo(150, 54, 164, 72); c.quadraticCurveTo(150, 67, 136, 72); c.fill(); oval(c, CREAM, 150, 66, 2.6);
  if (k === 'sea') { oval(c, INK, 147.4, 77, 1.3); line(c, '#e6b93f', 4, 154, 77, 168, 73); line(c, '#a3324a', 4, 158, 88, 165, 76); } else { for (const q of [-1, 1]) oval(c, INK, 150 + q * 2.8, 76, 1.2); c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.arc(150, 78.4, 3.2, 0.3, 2.84); c.stroke(); line(c, '#a3324a', 4, 158, 88, 167, 74); oval(c, '#f0c39c', 168, 72, 2.8); }
  // Papagei Krümel
  oval(c, '#e0523a', 216, 66, 6, 8); oval(c, '#3f8fd0', 219, 68, 3.4, 6); oval(c, '#e0523a', 214, 57, 5); oval(c, '#fff', 212.6, 56, 1.9); oval(c, INK, 212.3, 56, 0.9); c.fillStyle = '#f0b73f'; c.beginPath(); c.moveTo(209.6, 55); c.lineTo(204.6, 58); c.lineTo(210, 60); c.fill(); line(c, '#e0523a', 3, 219, 73, 224, 82);
  // Wellen
  for (let j = 0; j < 2; j++) { c.fillStyle = j ? '#3f98c4' : '#368bb6'; c.beginPath(); c.moveTo(0, 140); c.lineTo(0, 118 + j * 9); for (let i = 0; i < 12; i++) c.quadraticCurveTo(i * 30 + 15 - j * 8, 111 + j * 9, i * 30 + 30, 118 + j * 9); c.lineTo(330, 140); c.fill(); }
  if (k !== 'sea') { box(c, DARK, 244, 104, 44, 24, 4); box(c, '#e6b93f', 263, 104, 6, 24, 1); c.fillStyle = WOOD; c.beginPath(); c.moveTo(242, 96); c.quadraticCurveTo(266, 74, 290, 96); c.closePath(); c.fill(); for (const [x, y] of [[250, 101], [258, 97], [266, 100], [274, 96], [282, 101]]) { oval(c, '#e6b93f', x, y, 5.4); oval(c, '#ffe08a', x - 1, y - 1, 2.6); } }
  if (k === 'won') { const col = ['#e0523a', '#ffd75e', '#58cbb0', '#e88aa6', '#fff']; for (let i = 0; i < 34; i++) { c.save(); c.translate((i * 97) % 330, (i * 53) % 96); c.rotate(i); c.fillStyle = col[i % 5]; c.fillRect(-3, -1.6, 6, 3.2); c.restore(); } }
});
const cmd = (c: WinCtx, o: object | null): string => (o ? `data-cmd="${c.esc(JSON.stringify(o))}"` : 'disabled');
const btn = (c: WinCtx, o: object | null, icon: string, title: string, sub: string): string => `<button ${cmd(c, o)}>${icon}<span>${c.esc(title)}<small>${c.esc(sub)}</small></span></button>`;
const city = (c: WinCtx, i: number): string => { const x = c.s.cities![i]; return document.documentElement.lang === 'en' ? x.en : x.de; };
/** Schiff und Truhe */
function state(c: WinCtx): string {
  const { s, esc, fmt } = c, r = s.pirate!, hull = Math.max(1, Math.round(r.hull!)), v = pirateDaily(s);
  return `<div class="grumstate pirstate"><div><em>${esc(t('pir_hull'))}</em><i><b style="width:${(100 * hull) / PIRATE_HULL}%"></b></i><strong>${hull}</strong></div><p>${c.icon('Coins')}<span>${esc(t('pir_loot', { v: fmt(r.loot ?? 0) }))}${r.hunt ? `<small>${esc(v > 0 ? t('pir_close', { n: pirateClose(s).length, v: Math.max(1, Math.round(v)) }) : t('pir_chase'))}</small>` : ''}</span></p></div>`;
}
/** Das Rätsel und die Häfen, die in Frage kommen */
function ports(c: WinCtx): string {
  const { s, esc, fmt } = c, r = s.pirate!; if (!r.opts || r.sail) return '';
  const open = pirateGuess(s), cost = pirateTrapCost(s), poor = s.countries[s.player].treasury < cost;
  const rows = r.opts.map((i) => {
    const o = portOwner(s, i), x = s.cities![i];
    return `<li class="${r.trap === i ? 'me' : ''}">${o >= 0 ? flag(c, o) : ''}<span><b>${esc(city(c, i))}</b><small>${esc(t('pir_pop', { c: o >= 0 ? c.name(o) : '', v: fmt(x.pop * 1000) }))}</small></span><button class="pin" data-a="goCell" data-v="${x.cell}" aria-label="${esc(t('pir_show'))}">${c.icon('MapPin')}</button>${r.trap === i ? `<em>${esc(t('pir_set'))}</em>` : open ? `<button class="trap" ${cmd(c, poor ? null : { t: 'pirate', act: 'trap', to: i })}>${esc(t('pir_trap'))}</button>` : ''}</li>`;
  }).join('');
  return `<blockquote class="grumsay">${esc(t(r.hint ? 'pir_h_' + r.hint : 'pir_h_none'))}</blockquote><ul class="pirports">${rows}</ul>${open ? `<p class="hint">${esc(t(poor ? 'pir_poor' : 'pir_trap_s', { v: fmt(cost), n: PIRATE_TRAP, d: Math.max(1, r.step! - s.day) }))}</p>` : ''}`;
}
function fleet(c: WinCtx): string {
  const { s } = c, n = pirateFleets(s).length;
  if (s.pirate!.hire) return '';
  return s.pirate!.hunt ? btn(c, { t: 'pirate', act: 'halt' }, c.icon('X'), t('pir_halt'), t('pir_halt_s')) : btn(c, n ? { t: 'pirate', act: 'hunt' } : null, c.icon('Anchor'), t('pir_hunt'), n ? t('pir_hunt_s', { n }) : t('pir_hunt_no'));
}
export function pirateCard(c: WinCtx): string {
  const { s, esc } = c, come = s.pirate!.card === 'come';
  return `<div class="offer dilemma waraim pirate" role="dialog"><img class="topic" alt="" src="${pic('sea')}"><b>${esc(t(come ? 'pir_come_h' : 'pir_ask_h'))}</b>${come ? `<p>${esc(t('pir_come'))}</p>` : ''}${ports(c)}${state(c)}<div class="aims">${fleet(c)}${pirateMarks(s).length ? `<button data-a="win" data-v="8">${c.icon('BookOpen')}<span>${esc(t('pir_letter'))}<small>${esc(t('pir_letter_s'))}</small></span></button>` : ''}${btn(c, { t: 'pirate', act: 'skip' }, c.icon('Hourglass'), t('pir_skip'), t('pir_skip_s'))}</div></div>`;
}
export function pirateWonCard(c: WinCtx): string {
  const { s, esc, fmt } = c, r = s.pirate!, v = r.loot ?? 0, l = (r.hits ?? []).filter((x) => x[0] !== s.player && s.countries[x[0]].alive);
  return `<div class="offer dilemma waraim pirate" role="dialog"><img class="topic" alt="" src="${pic('won')}"><b>${esc(t('pir_won_h'))}</b><p>${esc(t('pir_won', { v: fmt(v) }))}</p>${l.length ? `<p class="pirhits">${l.map((x) => flag(c, x[0])).join('')}</p>` : ''}<div class="aims">${btn(c, { t: 'pirate', act: 'keep' }, c.icon('Coins'), t('pir_keep'), t('pir_keep_s', { v: fmt(v) }))}${btn(c, { t: 'pirate', act: 'back' }, c.icon('Heart'), t('pir_back'), t(l.length ? 'pir_back_s' : 'pir_back_0', { n: PIRATE_BACK_REL, m: PIRATE_BACK_STAB }))}${btn(c, { t: 'pirate', act: 'join' }, c.icon('Anchor'), t('pir_join'), t('pir_join_s', { v: fmt(v / 2), fx: fxText(PIRATE_PAL) }))}</div></div>`;
}
export function pirateHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, r = s.pirate; if (!r) return '';
  if (pirateHere(s) && !pirateWon(s)) {
    const cost = pirateHireCost(s), poor = s.countries[s.player].treasury < cost, marks = pirateMarks(s);
    const letters = marks.map((m) => btn(c, poor ? null : { t: 'pirate', act: 'hire', to: m }, flag(c, m), c.name(m), t(atWar(s, s.player, m) ? 'pir_hire_war' : 'pir_hire_s', { v: fmt(cost) }))).join('');
    return `<h3>${esc(t('pir'))}</h3><div class="grumbox waraim pirate"><img alt="" src="${pic('sea')}">${ports(c)}${r.hire ? `<p>${esc(t('pir_hired', { c: c.name(r.hire.c) }))}</p>` : r.sail ? `<p>${esc(t(r.trap === undefined ? 'pir_sail' : 'pir_sail_trap', { city: r.trap === undefined ? '' : city(c, r.trap) }))}</p>` : ''}${state(c)}<button data-a="goCell" data-v="${r.cell}">${c.icon('MapPin')}${esc(t('pir_show'))}</button><div class="aims">${fleet(c)}${letters ? `<h4>${esc(t('pir_letter'))}</h4><p class="hint">${esc(t('pir_letter_t', { n: Math.round(PIRATE_FOUND * 100) + percent(), r: PIRATE_FOUND_REL }))}</p>${letters}` : ''}</div></div>`;
  }
  return piratePal(s) ? `<h3>${esc(t('pir'))}</h3><div class="grumbox"><img alt="" src="${pic('pal')}"><p>${esc(t('pir_pal', { date: c.fdate(r.pal!), fx: fxText(PIRATE_PAL) }))}</p></div>` : '';
}
export function pirateSituation(c: WinCtx): { cls: string; text: string; w: 'missions'; pg: 'aims' }[] {
  const { s } = c; if (!pirateHere(s) || s.pirate!.card) return [];
  const r = s.pirate!;
  return [{ cls: '', text: t(r.hire ? 'sit_pir_hire' : r.hunt ? 'sit_pir_hunt' : pirateGuess(s) ? 'sit_pir_ask' : 'sit_pir', { v: c.fmt(r.loot ?? 0), c: r.hire ? c.name(r.hire.c) : '' }), w: 'missions', pg: 'aims' }];
}
