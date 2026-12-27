// Der fliegende Basar: Karte mit fallendem Preis und lauernden Mitbewerbern, dazu die Sammlung aller Wunderdinge im Fenster „Wunder“.

import { BAZAAR_DAYS, BAZAAR_FLOOR, BAZAAR_FUSS_DAYS, BAZAAR_FX, BAZAAR_IDS, atWar, bazaarFuss, bazaarMood, bazaarOpen, bazaarOwner, bazaarPrice, type BazaarId } from '../sim';
import { make } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, fxText, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
const GOLD = '#ffd75e', RED = '#e0523a', BLUE = '#3f9ad6', GREEN = '#58a860', INK = '#1a2238', CREAM = '#fff3dc', WOOD = '#8a5a30', PINK = '#e88aa6';
const shape = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const curve = (c: Ctx, f: string, w: number, a: number, b: number, x: number, y: number, d: number, e: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(x, y, d, e); c.stroke(); };
/** Die zehn Wunderdinge, jeweils um den Nullpunkt herum, etwa 48 breit und hoch */
const THING: Record<BazaarId, (c: Ctx) => void> = {
  boots: (c) => { for (const q of [-13, 9]) { box(c, '#b5542f', q - 6, -22, 13, 32, 3); box(c, '#b5542f', q - 6, 4, 24, 12, 6); box(c, INK, q - 6, 14, 25, 4, 1); box(c, GOLD, q - 7, -23, 15, 6, 2); shape(c, CREAM, q - 6, -6, q - 20, -14, q - 17, -5, q - 22, -2, q - 6, 2); } },
  spoon: (c) => { oval(c, '#4a5266', 0, 10, 25, 14); oval(c, '#5f6a84', 0, 0, 25, 9); oval(c, '#f0983a', 0, 0, 21, 7); oval(c, '#ffc46b', -6, -1, 5, 2); line(c, '#c9d2e4', 5, 5, -1, 20, -26); for (const x of [-12, 0]) curve(c, 'rgba(255,255,255,.75)', 3, x, -10, x + 7, -17, x, -25); },
  goose: (c) => { oval(c, '#fff', -2, 3, 20, 14); oval(c, '#fff', 13, -13, 6, 13, 0.25); oval(c, '#fff', 17, -22, 8, 7); shape(c, '#f0983a', 23, -25, 33, -21, 23, -18); oval(c, INK, 18, -23, 1.8); oval(c, '#e2dbea', -7, 1, 11, 7, 0.25); oval(c, GOLD, -14, 18, 8, 6); oval(c, GOLD, 2, 19, 8, 6); oval(c, '#fff3b0', -16, 16, 2.4, 1.6); },
  horn: (c) => { c.fillStyle = '#e9d8b4'; c.beginPath(); c.moveTo(-26, 15); c.quadraticCurveTo(-4, 26, 12, 2); c.lineTo(23, -21); c.quadraticCurveTo(4, -24, -2, -8); c.quadraticCurveTo(-10, 8, -26, 15); c.fill(); oval(c, '#7a4a26', 13, -21, 12, 5, 0.1); line(c, GOLD, 4, 2, -13, 14, 0); line(c, GOLD, 4, -12, 6, -6, 17); for (const r of [6, 12]) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(16, -27, r + 6, -2.4, -0.7); c.stroke(); } },
  specs: (c) => { for (const q of [-12, 12]) { oval(c, 'rgba(120,220,255,.75)', q, 0, 11); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(q, 0, 11, 0, 7); c.stroke(); line(c, '#fff', 2.5, q - 5, 2, q + 2, -6); } line(c, INK, 4, -3, -2, 3, -2); curve(c, INK, 4, -23, -2, -28, -8, -25, -13); curve(c, INK, 4, 23, -2, 28, -8, 25, -13); for (const [x, y] of [[-20, -20], [0, -24], [20, -20]]) line(c, GOLD, 3, x, y, x * 1.15, y - 6); },
  pillow: (c) => { shape(c, PINK, -26, -13, 0, -8, 26, -15, 21, 3, 26, 17, 0, 13, -26, 17, -21, 2); oval(c, '#f3b4c6', 0, 2, 17, 9); for (const [x, y] of [[-26, -13], [26, -15], [26, 17], [-26, 17]]) oval(c, GOLD, x, y, 4); c.fillStyle = CREAM; c.font = '700 14px sans-serif'; c.fillText('z', -9, 7); c.fillText('Z', 0, 4); },
  kettle: (c) => { oval(c, BLUE, 0, 8, 19, 14); shape(c, BLUE, 15, 6, 29, -6, 31, -1, 18, 15); c.strokeStyle = BLUE; c.lineWidth = 5; c.beginPath(); c.arc(-19, 6, 8, 1.2, 5); c.stroke(); box(c, GOLD, -9, -8, 18, 4, 2); oval(c, GOLD, 0, -10, 3.5); curve(c, 'rgba(190,150,255,.9)', 7, 30, -7, 22, -20, 8, -20); oval(c, '#b98cf0', 3, -22, 9); oval(c, INK, 0, -23, 1.6); oval(c, INK, 6, -23, 1.6); },
  drum: (c) => { box(c, RED, -20, -6, 40, 24, 3); oval(c, RED, 0, 18, 20, 7); oval(c, CREAM, 0, -7, 20, 7); for (let i = -2; i < 2; i++) line(c, GOLD, 3, i * 10, 0, i * 10 + 5, 20, i * 10 + 10, 0); line(c, WOOD, 4, -24, -24, -4, -9); line(c, WOOD, 4, 24, -24, 4, -9); oval(c, CREAM, -4, -9, 3.6); oval(c, CREAM, 4, -9, 3.6); },
  compass: (c) => { oval(c, '#b98a2a', 0, 2, 23); oval(c, CREAM, 0, 2, 18); box(c, '#b98a2a', -4, -29, 8, 9, 3); shape(c, RED, 11, -9, 4, 6, -4, -1); shape(c, INK, -11, 13, 4, 6, -4, -1); oval(c, GOLD, 0, 2, 3.4); for (let i = 0; i < 4; i++) oval(c, INK, Math.cos(i * 1.571) * 15, 2 + Math.sin(i * 1.571) * 15, 1.6); },
  hammer: (c) => { c.save(); c.rotate(0.5); box(c, WOOD, -3.5, -12, 7, 38, 2); box(c, '#9aa3b8', -17, -24, 34, 15, 3); box(c, '#c9d2e4', -17, -24, 34, 5, 2); c.restore(); for (const [x, y, r] of [[-20, -14, 0.4], [-24, 0, 0], [-19, 13, -0.4]]) { c.save(); c.translate(x, y); c.rotate(r); line(c, GOLD, 3, 0, 0, -8, 0); c.restore(); } },
};
const thing = (id: BazaarId): string => make('bazaar-t-' + id, 72, 64, 3, (c) => { c.lineJoin = c.lineCap = 'round'; glow(c, 'rgba(255,215,94,.5)', 36, 33, 34); c.translate(36, 34); THING[id](c); });
/** Der Zeppelin über den Dächern, sein Ladentisch hängt offen */
const stall = (id: BazaarId): string => make('bazaar-' + id, 320, 124, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 124); g.addColorStop(0, '#3b3f86'); g.addColorStop(0.6, '#d9798a'); g.addColorStop(1, '#ffc98a'); c.fillStyle = g; c.fillRect(0, 0, 320, 124); c.lineJoin = c.lineCap = 'round';
  for (let i = 0; i < 18; i++) oval(c, 'rgba(255,255,255,.6)', (i * 61) % 320, (i * 19) % 44, 0.8 + (i % 3) * 0.4);
  for (const [x, y, r] of [[30, 70, 18], [52, 76, 13], [292, 64, 17], [270, 72, 12]]) oval(c, 'rgba(255,255,255,.4)', x, y, r, r * 0.5);
  oval(c, '#7a3f8c', 160, 14, 118, 27); oval(c, '#9a58ac', 160, 8, 112, 20); for (const x of [-70, -35, 0, 35, 70]) { c.strokeStyle = 'rgba(255,215,94,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(160, 14, Math.abs(x) + 4, 27, 0, 0, Math.PI); c.stroke(); } shape(c, RED, 272, 4, 300, -14, 296, 14, 300, 38, 268, 24);
  for (const x of [98, 222]) line(c, WOOD, 3, x, 36, x, 58);
  box(c, '#5a3219', 84, 100, 152, 24, 3); box(c, WOOD, 78, 96, 164, 8, 2); box(c, '#3a2038', 92, 58, 136, 40, 0); glow(c, 'rgba(255,220,120,.85)', 160, 78, 48);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? CREAM : RED; c.beginPath(); c.moveTo(80 + i * 17.8, 48); c.lineTo(97.8 + i * 17.8, 48); c.lineTo(97.8 + i * 17.8, 60); c.arc(88.9 + i * 17.8, 60, 8.9, 0, Math.PI); c.fill(); }
  oval(c, '#7a2f5a', 160, 97, 34, 6); c.save(); c.translate(160, 78); c.scale(0.82, 0.82); THING[id](c); c.restore();
  for (const [x, f] of [[106, GREEN], [214, BLUE]] as [number, string][]) { oval(c, f, x, 89, 8, 7); box(c, GOLD, x - 3, 78, 6, 5, 1); }
});
const MOOD = { away: 'Laugh', cool: 'Moon', peek: 'Eye', purse: 'Coins' } as const;
function offer(c: WinCtx): string {
  const { s, esc, fmt } = c, l = s.bazaar!.lot!, price = bazaarPrice(s), gold = s.countries[s.player].treasury, left = Math.max(0, l.from + BAZAAR_DAYS - s.day), tomorrow = bazaarPrice(s, s.day + 1), fuss = bazaarFuss(s);
  const who = l.who.map((r, i) => { const m = bazaarMood(s, i); return `<li class="${m}">${flag(c, r.c)}<span><b>${esc(c.name(r.c))}</b><small>${c.icon(MOOD[m])}${esc(t('bza_m_' + m))}${atWar(s, s.player, r.c) ? ' · ' + esc(t('bza_foe')) : ''}</small></span>${r.off === undefined ? `<button ${gold >= fuss ? `data-cmd="${esc(JSON.stringify({ t: 'bazaarFuss', i }))}"` : 'disabled'} title="${esc(t('bza_fuss_s', { n: BAZAAR_FUSS_DAYS }))}">${esc(t('bza_fuss', { v: fmt(fuss) }))}</button>` : ''}</li>`; }).join('');
  return `<div class="bzprice"><strong>${c.icon('Coins')}${esc(fmt(price))}</strong><i><b style="width:${(100 * price) / l.top}%"></b><u style="left:${100 * BAZAAR_FLOOR}%"></u></i><small>${esc(tomorrow < price ? t('bza_fall', { v: fmt(tomorrow), n: left }) : t('bza_floor', { n: left }))}</small></div><button class="primary" ${gold >= price ? `data-cmd="${esc(JSON.stringify({ t: 'bazaar' }))}"` : 'disabled'}>${c.icon('Gift')}<span>${esc(t('bza_buy', { v: fmt(price) }))}${gold < price ? `<small>${esc(t('bza_poor', { v: fmt(gold) }))}</small>` : ''}</span></button>${who ? `<ul class="bzwho">${who}</ul>` : ''}`;
}
export function bazaarCard(c: WinCtx): string {
  const { s, esc } = c, l = s.bazaar!.lot!;
  return `<div class="offer dilemma waraim bazaar" role="dialog"><img class="topic" alt="" src="${stall(l.id)}"><b>${esc(t('bza_' + l.id))}</b><p>${esc(t('bza_' + l.id + '_t'))}</p><p><strong>${esc(t('bza_forever', { fx: fxText(BAZAAR_FX[l.id]) }))}</strong></p>${offer(c)}<p class="hint">${esc(t('bza_rules'))}</p></div>`;
}
export function bazaarHtml(c: WinCtx): string {
  const { s, esc } = c, b = s.bazaar; if (!b) return '';
  const town = (cell: number): string => { const x = s.cities!.find((q) => q.cell === cell); return x ? (document.documentElement.lang === 'en' ? x.en : x.de) : ''; };
  const rows = BAZAAR_IDS.map((id) => {
    const a = b.arts?.find((x) => x.id === id), o = a ? bazaarOwner(s, a.cell) : -1, mine = o === s.player, now = b.lot?.id === id;
    return `<li class="${mine ? 'mine' : a ? 'gone' : ''}"><img alt="" src="${thing(id)}">${o >= 0 ? flag(c, o) : ''}<span class="grow"><b>${esc(t('bza_' + id))}</b><small>${esc(fxText(BAZAAR_FX[id]))}</small><small>${esc(mine ? t('bza_mine', { city: town(a!.cell) }) : a ? t(o >= 0 && atWar(s, s.player, o) ? 'bza_take_war' : 'bza_take', { city: town(a.cell) }) : now ? t('bza_now') : t('bza_soon'))}</small></span>${a && !mine ? `<button data-a="goCell" data-v="${a.cell}" aria-label="${esc(t('gru_show'))}">${c.icon('MapPin')}</button>` : ''}</li>`;
  }).join('');
  return `<h3>${esc(t('bza'))}</h3>${b.lot ? `<div class="now bazaar">${`<b>${esc(t('bza_' + b.lot.id))}</b>`}${offer(c)}</div>` : ''}<p class="hint">${esc(t('bza_rules'))}</p><ul class="rows bzlist">${rows}</ul>`;
}
export function bazaarSituation(c: WinCtx): { cls: string; text: string; w: 'wonders' }[] {
  const { s } = c; if (!bazaarOpen(s)) return [];
  const l = s.bazaar!.lot!, hot = l.who.findIndex((_, i) => bazaarMood(s, i) === 'purse');
  return [{ cls: hot >= 0 ? 'bad' : 'good', text: hot >= 0 ? t('sit_bza_hot', { x: t('bza_' + l.id), v: c.fmt(bazaarPrice(s)), c: c.name(l.who[hot].c) }) : t('sit_bza', { x: t('bza_' + l.id), v: c.fmt(bazaarPrice(s)) }), w: 'wonders' }];
}
