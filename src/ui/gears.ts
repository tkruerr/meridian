// Die Weltmaschine: Karte mit drei Hebeln, Abschnitt im Weltrat und die Zeile unter „Lage“. Je Regel ein gemaltes Schild, dazu die Maschine selbst.

import { GEAR_FX, GEAR_IDS, GEAR_TOP, leverCost, gearFit, gearNow, gearRank, gearsOpen, type GearId } from '../sim';
import { person } from '../render/scenes';
import { make } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { bar, fxText, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
const W = 132, H = 72, INK = '#14203a', PAPER = '#fff3dc', GOLD = '#ffd75e', RED = '#e0523a', BLUE = '#3f9ad6', GREEN = '#58a860';
const SKY: Record<GearId, [string, string, string]> = {
  wind: ['#bfe6f2', '#5fa9cf', '#4a8a56'], gold: ['#6a5aa8', '#e8a24a', '#7a4a1e'], mud: ['#a9b0b4', '#77736a', '#5e4226'], brain: ['#8fd0ee', '#4a7fc4', '#22386e'], glass: ['#ffd0a0', '#e0644a', '#5c2438'], small: ['#ffe9a8', '#f2a65a', '#6b8f45'],
  dig: ['#a8dcf0', '#e9d49a', '#a8763c'], spy: ['#2c2f5e', '#141a38', '#0c1024'], dove: ['#33427e', '#8a78b8', '#3a4a6e'], blind: ['#f7c6b0', '#c97aa0', '#54335e'], drum: ['#ffe0a0', '#e08a4a', '#5a7a3e'],
};
const folk = (c: Ctx, x: number, y: number, k: number, f = INK, flip = false): void => { c.save(); c.translate(x, y); c.scale(flip ? -k : k, k); person(c, f, 1); c.restore(); };
const tri = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const arc = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a: number, b: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const cog = (c: Ctx, f: string, x: number, y: number, r: number, n: number, a = 0): void => { for (let i = 0; i < n; i++) { c.save(); c.translate(x, y); c.rotate(a + (i / n) * Math.PI * 2); box(c, f, r - 2, -r * 0.16, r * 0.28 + 2, r * 0.32, 1); c.restore(); } oval(c, f, x, y, r); };
const DRAW: Record<GearId, (c: Ctx) => void> = {
  wind(c) { for (const [y, w] of [[14, 60], [26, 84], [38, 50]]) { line(c, 'rgba(255,255,255,.85)', 3, 6, y, w, y); arc(c, 'rgba(255,255,255,.85)', 3, w, y - 6, 6, -Math.PI, Math.PI / 2); } for (let i = 0; i < 3; i++) { folk(c, 72 + i * 20, 66, 0.66, [INK, '#5a2a1e', '#243f2c'][i]); line(c, [RED, GOLD, BLUE][i], 4, 70 + i * 20, 44, 57 + i * 20, 41, 50 + i * 20, 45); } },
  gold(c) { for (let i = 0; i < 17; i++) { const x = 8 + ((i * 41) % 118), y = 5 + ((i * 23) % 44); oval(c, '#a86f14', x, y + 1, 5, 5); oval(c, GOLD, x, y, 5, 5); oval(c, '#e6b030', x, y, 2.6); } for (const [x, f] of [[34, RED], [94, BLUE]] as const) { folk(c, x, 67, 0.7); line(c, INK, 2, x, 50, x, 34); c.fillStyle = f; c.beginPath(); c.moveTo(x - 17, 28); c.quadraticCurveTo(x, 58, x + 17, 28); c.fill(); for (let q = -1; q < 2; q++) oval(c, GOLD, x + q * 7, 29, 4.5); } },
  mud(c) { oval(c, '#7a5630', 66, 62, 62, 10); for (let i = 0; i < 9; i++) line(c, 'rgba(220,232,240,.55)', 1.4, 8 + i * 15, 4 + (i % 3) * 6, 4 + i * 15, 16 + (i % 3) * 6); c.save(); c.translate(64, 52); c.rotate(-0.13); box(c, '#56703c', -30, -15, 58, 15, 4); box(c, '#6c8a4a', -15, -26, 28, 13, 5); line(c, '#6c8a4a', 5, 12, -20, 42, -27); c.restore(); oval(c, '#5e4226', 64, 60, 42, 8); for (const [x, y] of [[26, 46], [100, 44], [110, 54], [18, 56]]) oval(c, '#7a5630', x, y, 3.6); },
  brain(c) { for (let i = 0; i < 3; i++) { const x = 28 + i * 38, y = i === 1 ? 24 : 32; glow(c, 'rgba(255,240,150,.75)', x, y, 24); oval(c, '#fff0a0', x, y, 10); box(c, '#8a93a8', x - 5, y + 9, 10, 7, 2); line(c, '#e8913a', 1.6, x - 4, y + 8, x - 3, y, x, y + 4, x + 3, y, x + 4, y + 8); folk(c, x, 68, 0.5); } line(c, GOLD, 3, 60, 2, 54, 9, 61, 9, 55, 16); },
  glass(c) { for (const q of [0, 1]) { c.save(); c.translate(q ? 97 : 35, 0); c.scale(q ? -1 : 1, 1); c.save(); c.translate(0, 50); c.rotate(-0.3); box(c, 'rgba(210,240,255,.8)', -16, -8, 42, 15, 6); box(c, 'rgba(255,255,255,.9)', -10, -5, 30, 3, 2); box(c, 'rgba(160,215,245,.9)', 22, -10, 6, 19, 2); c.restore(); oval(c, '#8a5a30', -4, 58, 9); oval(c, '#c98a4a', -4, 58, 4); c.restore(); } glow(c, 'rgba(255,240,170,.95)', 66, 30, 24); for (let i = 0; i < 8; i++) { const a = i * 0.785; tri(c, i % 2 ? '#e8f8ff' : GOLD, 66 + Math.cos(a) * 7, 30 + Math.sin(a) * 7, 66 + Math.cos(a - 0.17) * 19, 30 + Math.sin(a - 0.17) * 19, 66 + Math.cos(a + 0.1) * 24, 30 + Math.sin(a + 0.1) * 24); } },
  small(c) { folk(c, 98, 72, 1.5, '#4a2f55'); line(c, '#c8e0f0', 1.6, 92, 20, 88, 27); line(c, '#c8e0f0', 1.6, 105, 20, 109, 27); for (let i = 0; i < 4; i++) { folk(c, 14 + i * 15, 67, 0.48, [INK, '#7a2a20', '#1f4a3a', '#5a3a1a'][i]); } line(c, '#7a5230', 1.6, 36, 52, 36, 16); tri(c, RED, 37, 16, 62, 23, 37, 30); oval(c, GOLD, 46, 23, 3.4); },
  dig(c) { box(c, '#a8763c', 0, 56, W, 16, 0); tri(c, '#c9935a', 86, 60, 106, 36, 128, 60); box(c, GOLD, 18, 34, 32, 18, 4); box(c, '#bfe6f2', 23, 37, 13, 9, 2); box(c, INK, 13, 52, 42, 9, 4); for (let i = 0; i < 4; i++) oval(c, '#8a93a8', 19 + i * 10, 56.5, 3); line(c, '#e0a92c', 5, 48, 40, 66, 18, 86, 30); tri(c, '#8a6a1e', 80, 28, 94, 30, 88, 42, 80, 38); oval(c, '#fff', 104, 14, 11, 6); },
  spy(c) { for (const [x, k, q] of [[32, 0.95, 0], [66, 1.12, 0], [100, 0.95, 1]] as const) { folk(c, x, 72, k, '#05070f', !!q); box(c, '#05070f', x - 13 * k, 72 - 49 * k, 26 * k, 4, 2); box(c, '#05070f', x - 7.5 * k, 72 - 59 * k, 15 * k, 11, 3); for (const e of [-3, 3]) oval(c, GOLD, x + e * k, 72 - 42 * k, 1.7); } arc(c, '#dfe9ff', 2.4, 110, 14, 7, 0, 7); line(c, '#dfe9ff', 3, 115, 19, 122, 27); },
  dove(c) { oval(c, '#fff3c4', 112, 14, 8); oval(c, SKY.dove[0], 116, 12, 7); for (const [x, f] of [[34, GREEN], [84, RED]] as const) { box(c, PAPER, x - 26, 44, 50, 9, 4); oval(c, '#f2c79a', x - 17, 41, 6.5); box(c, f, x - 10, 40, 36, 14, 6); c.fillStyle = INK; c.beginPath(); c.arc(x - 17, 39, 7, Math.PI, 0); c.fill(); } c.fillStyle = PAPER; c.textAlign = 'center'; for (const [x, y, z] of [[20, 30, 10], [30, 21, 13], [42, 12, 16], [72, 29, 10], [82, 20, 13]]) { c.font = `700 ${z}px sans-serif`; c.fillText('z', x, y); } },
  blind(c) { for (const [x, f] of [[24, '#4a2f55'], [66, INK], [108, '#5a2a1e']] as const) { oval(c, '#f2c79a', x, 34, 14, 15); box(c, f, x - 14, 48, 28, 24, 8); c.fillStyle = f; c.beginPath(); c.arc(x, 30, 15, Math.PI, 0); c.fill(); for (const q of [-1, 1]) { oval(c, '#e6b384', x + q * 6, 35, 6, 5); for (let k = 0; k < 3; k++) line(c, '#c98f62', 0.9, x + q * 6 - 3 + k * 3, 31.5, x + q * 6 - 3 + k * 3, 37); } arc(c, '#a8483a', 1.6, x, 42, 3.4, 0.3, 2.8); } },
  drum(c) { for (const [x, k] of [[30, 1], [102, 1]] as const) folk(c, x, 70, 0.72 * k, '#7a2a20', x > 60); box(c, RED, 46, 34, 40, 26, 3); for (let i = 0; i < 4; i++) line(c, GOLD, 1.8, 46 + i * 10, 36, 51 + i * 10, 58, 56 + i * 10, 36); oval(c, GOLD, 66, 60, 20, 4); oval(c, PAPER, 66, 34, 20, 6); line(c, '#7a4a1e', 3, 38, 16, 57, 32); line(c, '#7a4a1e', 3, 94, 16, 75, 32); oval(c, '#c98a4a', 57, 32, 3); oval(c, '#c98a4a', 75, 32, 3); for (const q of [-1, 1]) line(c, '#fff', 2, 66 + q * 9, 22, 66 + q * 12, 13); },
};
export const gearPic = (id: GearId): string => make('gear-' + id, W, H, 3, (c) => {
  const [a, b, d] = SKY[id], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round'; box(c, d, 0, 62, W, 10, 0); DRAW[id](c);
});
/** Die Maschine im Keller: Messing und Zahnräder, drei Hebel, und genau in der Mitte läuft der goldene Meridian hindurch */
const machinePic = (): string => make('gear-machine', 320, 96, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#1d2442'); g.addColorStop(1, '#3a2c3e'); c.fillStyle = g; c.fillRect(0, 0, 320, 96); c.lineJoin = c.lineCap = 'round';
  for (let r = 0; r < 6; r++) for (let k = 0; k < 11; k++) box(c, (r + k) % 3 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.06)', k * 32 - (r % 2) * 16, r * 15, 30, 13, 1);
  glow(c, 'rgba(255,200,110,.5)', 160, 40, 120); box(c, '#2a1a1e', 0, 84, 320, 12, 0);
  box(c, '#7a4a1e', 66, 26, 188, 60, 8); box(c, '#a86f2c', 70, 30, 180, 52, 6);
  cog(c, '#5c3a16', 96, 54, 21, 11); cog(c, '#e6b030', 96, 54, 17, 11, 0.2); oval(c, '#7a4a1e', 96, 54, 6); cog(c, '#5c3a16', 128, 36, 12, 9, 0.3); cog(c, '#ffd75e', 128, 36, 9, 9, 0.1); oval(c, '#7a4a1e', 128, 36, 3);
  oval(c, '#5c3a16', 160, 56, 23); oval(c, '#3f9ad6', 160, 56, 20); for (const [x, y, a, b] of [[153, 49, 7, 5], [166, 61, 6, 8], [150, 64, 4, 3]]) oval(c, '#6cc07a', x, y, a, b, 0.4); oval(c, 'rgba(255,255,255,.35)', 152, 47, 6, 3, -0.6);
  for (let i = 0; i < 3; i++) { const x = 198 + i * 19, r = [-0.35, 0.1, 0.4][i]; box(c, '#3a2412', x - 4, 56, 8, 22, 3); c.save(); c.translate(x, 68); c.rotate(r); line(c, '#dfe6f0', 4, 0, 0, 0, -38); oval(c, [RED, GOLD, GREEN][i], 0, -42, 6); oval(c, 'rgba(255,255,255,.5)', -2, -44, 2); c.restore(); }
  for (const [x, q] of [[78, 1], [240, 1]]) { box(c, '#8a5a30', x, 8, 9, 20, 2); oval(c, 'rgba(240,235,225,.4)', x + 6, 4, 8 * q, 5); } folk(c, 42, 88, 1.05, '#101a30'); folk(c, 282, 88, 1.05, '#4a1f3a', true);
  line(c, 'rgba(255,215,94,.9)', 1.6, 160, 0, 160, 33); line(c, 'rgba(255,215,94,.9)', 1.6, 160, 79, 160, 96);
});
export function gearText(id: GearId): string {
  const { all, few } = GEAR_FX[id], fx = fxText(all);
  return few ? t('ger_small_s', { a: fx, b: fxText(few), n: GEAR_TOP }) : id === 'dove' ? t('ger_dove_s', { fx }) : fx;
}
const tip = (c: WinCtx, id: GearId): string => { const v = gearFit(c.s, id); return v ? `<small class="${v > 0 ? 'good' : 'bad'}">${c.esc(t(`ger_${id}_${v > 0 ? 'y' : 'n'}`, { n: gearRank(c.s, c.s.player) }))}</small>` : ''; };
export function gearsCard(c: WinCtx): string {
  const { s, esc } = c, a = s.gears!.ask!, mine = a.by === s.player, v = leverCost(s), poor = s.countries[s.player].treasury < v;
  const lever = (id: GearId, i: number): string => {
    const free = mine || i === 0;
    return `<button class="trick lever" data-cmd="${esc(JSON.stringify({ t: 'gears', id }))}" ${free || !poor ? '' : 'disabled'}><img class="topic" alt="" src="${gearPic(id)}"><b>${esc(t('ger_' + id))}</b><small>${esc(gearText(id))}</small>${tip(c, id)}${mine ? '' : `<small class="${free ? '' : 'cost'}">${esc(free ? t('ger_let', { c: c.name(a.by) }) : t('ger_pay', { v: c.fmt(v) }))}</small>`}</button>`;
  };
  return `<div class="offer dilemma waraim gearcard" role="dialog"><img class="topic" alt="" src="${machinePic()}"><b>${esc(t('ger'))}</b><p>${esc(mine ? t(s.gears!.n ? 'ger_ask' : 'ger_first') : t('ger_theirs', { c: c.name(a.by), x: t('ger_' + a.ids[0]) }))}</p><div class="levers">${a.ids.map(lever).join('')}</div><p class="hint">${esc(t('ger_rule'))}</p></div>`;
}
/** Abschnitt im Weltrat: was gerade gilt und welche Regeln es gibt */
export function gearsHtml(c: WinCtx): string {
  const { s, esc } = c, g = s.gears, cur = g?.cur && s.day < g.cur.until ? g.cur : null, on = gearNow(s);
  if (!g || (!g.n && !g.ask)) return '';
  const now = cur ? `<div class="gearnow"><img alt="" src="${gearPic(cur.id)}"><span><b>${esc(t('ger_' + cur.id))}</b><small>${esc(gearText(cur.id))}</small>${tip(c, cur.id)}<small>${esc(on ? t('ger_until', { date: c.fdate(cur.until) }) : t('ger_from', { date: c.fdate(cur.from) }))}</small>${on ? bar(1 - (cur.until - s.day) / (cur.until - cur.from), 'ok') : ''}</span></div>` : `<p class="hint">${esc(t('ger_idle'))}</p>`;
  return `<h3>${esc(t('ger'))}</h3><p class="hint">${esc(t('ger_rule'))}</p>${now}<details><summary>${esc(t('ger_all'))}</summary><ul class="mixbook">${GEAR_IDS.map((id) => `<li class="${cur?.id === id ? 'on' : ''}"><img alt="" src="${gearPic(id)}"><span><b>${esc(t('ger_' + id))}</b><small>${esc(gearText(id))}</small></span></li>`).join('')}</ul></details>`;
}
export function gearsSituation(c: WinCtx): { cls: string; text: string; w: 'council'; pg: 'hall' }[] {
  const { s } = c, g = s.gears?.cur; if (!g || s.day >= g.until || gearsOpen(s)) return [];
  const v = gearFit(s, g.id), x = t('ger_' + g.id);
  return [{ cls: v > 0 ? 'good' : v < 0 ? 'bad' : '', text: gearNow(s) ? t('sit_ger', { x, fx: gearText(g.id), date: c.fdate(g.until) }) : t('sit_ger_soon', { x, fx: gearText(g.id), date: c.fdate(g.from) }), w: 'council', pg: 'hall' }];
}
