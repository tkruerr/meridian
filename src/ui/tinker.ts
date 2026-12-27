// Professor Knalls Tüfteltisch: Seite im Forschungsfenster. Erst ein Ding antippen, dann das zweite. Alle Bilder sind selbst gezeichnet.

import { TNK_BRAIN, TNK_EVERY, TNK_GOLD, TNK_MAX, TNK_MEN, TNK_RECIPES, TNK_STAB, TNK_TIERS, tinkerHas, tinkerOpen, tinkerRiddles, tinkerTier, tinkerTried } from '../sim';
import { make } from './art';
import { castHtml } from './cast';
import { percent, t } from './i18n';
import { box, line, oval } from './slips';
import { fxText, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
const INK = '#131c2e', GOLD = '#f0b83a', WOOL = '#fbf7ec', STEEL = '#b9c6d6', RED = '#e2583c', BLUE = '#4fa3d9', TEAL = '#3f9a92', WOOD = '#9a6236';
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
/** Bei x, y mit Größe k zeichnen */
const at = (c: Ctx, x: number, y: number, k: number, f: () => void, r = 0): void => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); f(); c.restore(); };
function gear(c: Ctx, f = STEEL, r = 17): void { c.fillStyle = f; for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * Math.PI * 2); c.fillRect(-r * 0.2, -r * 1.3, r * 0.4, r * 0.6); c.restore(); } oval(c, f, 0, 0, r); oval(c, INK, 0, 0, r * 0.36); }
function flame(c: Ctx): void { for (const [f, k] of [[RED, 1], ['#f59a2e', 0.72], ['#ffe07a', 0.42]] as const) { c.fillStyle = f; c.save(); c.translate(0, 19); c.scale(k, k); c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(22, -18, 17, -4); c.quadraticCurveTo(12, 6, 0, 5); c.quadraticCurveTo(-18, 5, -16, -10); c.quadraticCurveTo(-14, -20, -7, -24); c.quadraticCurveTo(-3, -16, 0, -42); c.fill(); c.restore(); } }
function drop(c: Ctx, f = BLUE): void { c.fillStyle = f; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(20, 2, 14, 12); c.quadraticCurveTo(0, 28, -14, 12); c.quadraticCurveTo(-20, 2, 0, -24); c.fill(); oval(c, 'rgba(255,255,255,.55)', -6, 8, 3, 6, 0.4); }
function wind(c: Ctx, f = '#cfe6f2'): void { c.lineCap = 'round'; c.strokeStyle = f; c.lineWidth = 4.4; for (const [y, w, r] of [[-9, 12, 7], [1, 18, 6], [11, 6, 6]] as const) { c.beginPath(); c.moveTo(-22, y); c.lineTo(w - 6, y); c.arc(w - 6, y - r, r, Math.PI / 2, -Math.PI * 0.9, true); c.stroke(); } }
function sheep(c: Ctx, legs = true): void { if (legs) for (const x of [-9, -3, 6, 12]) line(c, INK, 3.4, x, 8, x, 20); for (const [x, y, r] of [[-12, 0, 8], [-4, -6, 9], [6, -6, 9], [13, 1, 8], [4, 5, 10], [-6, 5, 9]] as const) oval(c, WOOL, x, y, r); oval(c, INK, -17, -5, 6, 8, 0.3); oval(c, INK, -11, -9, 5, 2.4, 0.5); oval(c, '#fff', -19, -7, 1.9); oval(c, INK, -19.4, -7, 0.9); }
function cloud(c: Ctx, f = WOOL): void { for (const [x, y, r] of [[-13, 3, 9], [-4, -5, 11], [8, -4, 10], [15, 4, 8], [0, 5, 10]] as const) oval(c, f, x, y, r); }
function bolt(c: Ctx, f = GOLD): void { poly(c, f, 4, -22, -12, 4, -1, 4, -6, 22, 12, -6, 1, -6); }
function robot(c: Ctx, f = STEEL): void { line(c, INK, 2, 0, -18, 0, -24); oval(c, RED, 0, -25, 3); box(c, f, -13, -19, 26, 18, 5); box(c, INK, -9, -14, 18, 8, 4); oval(c, '#7fe0d8', -4, -10, 2.4); oval(c, '#7fe0d8', 4, -10, 2.4); box(c, '#8fa0b4', -10, 1, 20, 15, 4); oval(c, GOLD, 0, 8, 3); line(c, '#8fa0b4', 4, -10, 4, -18, 11); line(c, '#8fa0b4', 4, 10, 4, 18, 11); line(c, INK, 4, -5, 16, -5, 22); line(c, INK, 4, 5, 16, 5, 22); }
function rocket(c: Ctx): void { poly(c, '#f59a2e', -6, 14, 0, 27, 6, 14); poly(c, RED, -8, 2, -16, 16, -6, 13); poly(c, RED, 8, 2, 16, 16, 6, 13); c.fillStyle = '#eef2f6'; c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(14, -8, 8, 14); c.lineTo(-8, 14); c.quadraticCurveTo(-14, -8, 0, -26); c.fill(); oval(c, TEAL, 0, -5, 5); oval(c, '#bfeef0', -1, -6, 3); }
function boat(c: Ctx): void { line(c, WOOD, 3, 0, 6, 0, -22); poly(c, WOOL, 3, -21, 3, 3, 19, 3); poly(c, RED, -2, -17, -2, 3, -14, 3); c.fillStyle = WOOD; c.beginPath(); c.moveTo(-21, 7); c.lineTo(21, 7); c.lineTo(14, 18); c.lineTo(-14, 18); c.fill(); line(c, BLUE, 3.4, -24, 21, -16, 18, -8, 21, 0, 18, 8, 21, 16, 18, 24, 21); }
function prop(c: Ctx): void { for (let i = 0; i < 3; i++) at(c, 0, 0, 1, () => oval(c, i % 2 ? '#f59a2e' : RED, 0, -13, 5, 12), (i / 3) * Math.PI * 2); oval(c, INK, 0, 0, 5); oval(c, GOLD, 0, 0, 3); }
const stars = (c: Ctx): void => { for (const [x, y] of [[-22, -18], [20, -22], [23, 4], [-20, 16]]) oval(c, '#ffeeb0', x, y, 1.6); };
const DRAW: Record<string, (c: Ctx) => void> = {
  fire: flame, water: drop, wind, gear: (c) => gear(c), sheep: (c) => sheep(c),
  steam: (c) => { box(c, STEEL, -15, 2, 30, 18, 6); box(c, '#8fa0b4', -18, -1, 36, 6, 3); at(c, -7, -12, 0.42, () => cloud(c)); at(c, 7, -18, 0.5, () => cloud(c, '#dfe8ee')); },
  storm: (c) => { at(c, 0, -8, 1, () => cloud(c, '#7f8ea6')); at(c, 0, 12, 0.6, () => bolt(c)); for (const x of [-14, 14]) line(c, BLUE, 3, x, 8, x - 3, 17); },
  robot: (c) => robot(c),
  socks: (c) => { for (const [x, f] of [[-11, RED], [7, TEAL]] as const) at(c, x, 0, 1, () => { box(c, f, -6, -19, 13, 26, 3); c.fillStyle = f; c.beginPath(); c.roundRect(-6, 1, 20, 13, 6); c.fill(); box(c, WOOL, -7, -21, 15, 7, 3); line(c, 'rgba(255,255,255,.6)', 2.4, -5, -8, 6, -8); }); },
  cloud: (c) => { cloud(c); oval(c, INK, -17, 1, 6, 7, 0.3); oval(c, '#fff', -19, -1, 1.8); oval(c, INK, -19, -1, 0.8); wind2(c); },
  boat,
  rocket: (c) => at(c, 0, 0, 1, () => rocket(c), 0.5),
  prop,
  mower: (c) => { at(c, -1, -5, 0.9, () => sheep(c, false)); for (const x of [-12, 12]) at(c, x, 12, 0.42, () => gear(c, GOLD)); for (let x = -22; x < 24; x += 5) line(c, '#6fbf5a', 2.6, x, 23, x + 1, x < -8 ? 13 : 19); },
  train: (c) => { box(c, RED, -4, -12, 20, 22, 3); box(c, '#bfe4f2', 1, -8, 10, 8, 2); box(c, TEAL, -21, -3, 20, 13, 5); box(c, INK, -17, -14, 6, 12, 1); at(c, -12, -20, 0.36, () => cloud(c)); for (const x of [-14, -3, 10]) { oval(c, INK, x, 13, 6); oval(c, GOLD, x, 13, 2.4); } line(c, WOOD, 3, -24, 21, 24, 21); },
  spark: (c) => { box(c, STEEL, -5, -23, 10, 6, 2); box(c, TEAL, -13, -18, 26, 38, 5); box(c, '#2f7a74', -13, 8, 26, 12, 5); at(c, 0, 0, 0.62, () => bolt(c)); },
  tub: (c) => { for (const [x, y, r] of [[-9, -6, 6], [0, -9, 7], [9, -5, 6], [-2, -18, 3], [12, -17, 2.4]] as const) oval(c, '#dff2fb', x, y, r); box(c, WOOL, -20, -3, 40, 6, 3); c.fillStyle = WOOL; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-15, 17, -6, 17); c.lineTo(6, 17); c.quadraticCurveTo(15, 17, 18, 0); c.fill(); line(c, GOLD, 3.4, -11, 16, -14, 22); line(c, GOLD, 3.4, 11, 16, 14, 22); oval(c, GOLD, -12, -8, 5, 4); poly(c, '#f59a2e', -17, -8, -22, -7, -17, -5); },
  herder: (c) => { at(c, -9, -3, 0.82, () => robot(c)); at(c, 13, 10, 0.5, () => sheep(c)); line(c, WOOD, 2.6, -24, 20, -24, -14, -20, -19, -17, -14); },
  cook: (c) => { at(c, 0, 4, 0.86, () => robot(c)); for (const [x, r] of [[-7, 6], [0, 7], [7, 6]]) oval(c, '#fff', x, -20, r); box(c, '#fff', -9, -19, 18, 8, 2); at(c, 19, 14, 0.4, () => flame(c)); },
  astro: (c) => { stars(c); at(c, 1, 1, 0.85, () => sheep(c)); c.strokeStyle = 'rgba(190,230,250,.95)'; c.lineWidth = 2.6; c.fillStyle = 'rgba(160,215,245,.28)'; c.beginPath(); c.arc(-13, -4, 11, 0, 7); c.fill(); c.stroke(); box(c, STEEL, 12, -10, 9, 13, 3); },
  ship: (c) => { oval(c, WOOL, 0, -7, 23, 12); for (const x of [-9, 0, 9]) line(c, 'rgba(60,80,110,.3)', 2, x, -18 + Math.abs(x) * 0.12, x, 4); box(c, WOOD, -9, 7, 18, 9, 4); at(c, 23, -7, 0.44, () => prop(c)); for (const x of [-4, 3]) box(c, '#ffe9a8', x - 1.6, 9.6, 4, 3.4, 1); },
  sub: (c) => { box(c, GOLD, -4, -17, 11, 10, 3); line(c, GOLD, 3, 3, -16, 3, -23, 10, -23); oval(c, GOLD, 0, 3, 22, 12); for (const x of [-10, 0, 10]) { oval(c, INK, x, 2, 4); oval(c, '#9fe0f0', x, 2, 2.6); } poly(c, '#c98f24', 19, 3, 26, -5, 26, 11); for (const [x, y] of [[-20, -14], [-15, -20]]) oval(c, 'rgba(190,230,250,.8)', x, y, 2.4); },
  disco: (c) => { for (const [f, a] of [[RED, -0.7], [TEAL, 0], [GOLD, 0.7]] as const) at(c, 0, -22, 1, () => { c.globalAlpha = 0.4; poly(c, f, -2, 4, 2, 4, 11, 46, -11, 46); c.globalAlpha = 1; }, a); at(c, 0, 5, 0.78, () => robot(c, '#c98fd9')); oval(c, STEEL, 0, -20, 6); for (const [x, y] of [[-2, -22], [2, -19], [-1, -17]]) box(c, '#fff', x - 1, y - 1, 2, 2, 0); },
  rain: (c) => { at(c, 0, -9, 0.95, () => cloud(c)); for (const [x, y] of [[-13, 9], [-4, 14], [5, 9], [14, 14]]) at(c, x, y, 0.26, () => drop(c)); line(c, '#6fbf5a', 3, -20, 23, 20, 23); at(c, 0, 19, 0.2, () => { oval(c, '#6fbf5a', -9, 0, 12, 6, 0.5); oval(c, '#6fbf5a', 9, 0, 12, 6, -0.5); }); },
  moon: (c) => { stars(c); oval(c, '#e9e2c4', 0, 24, 30, 15); oval(c, '#d3caa4', -10, 19, 5, 2.4); oval(c, '#d3caa4', 13, 21, 4, 2); at(c, -9, 2, 0.6, () => sheep(c)); at(c, 11, 2, 0.6, () => sheep(c), -0.3); line(c, STEEL, 1.4, 0, -28, 0, -20); oval(c, '#c98fd9', 0, -15, 6); for (const [x, y] of [[-2, -17], [2, -14]]) box(c, '#fff', x - 1, y - 1, 2.4, 2.4, 0); },
};
function wind2(c: Ctx): void { c.lineCap = 'round'; line(c, '#cfe6f2', 3, -10, 19, 8, 19); line(c, '#cfe6f2', 3, -2, 25, 18, 25); }
const pic = (id: string): string => `<img alt="" src="${make('tnk-' + id, 64, 64, 2.5, (c) => { c.save(); c.translate(32, 32); c.lineCap = c.lineJoin = 'round'; DRAW[id](c); c.restore(); })}">`;

let first = '';
/** Erstes Ding antippen, noch einmal legt es zurück */
export const tinkerPick = (i: number, has: readonly string[]): void => { first = first === has[i] ? '' : has[i] ?? ''; };
export function tinkerHtml(c: WinCtx): string {
  const { s, esc } = c;
  if (!tinkerOpen(s)) return '';
  const x = s.tinker!, has = tinkerHas(s), all = TNK_RECIPES.length, l = x.last, tier = TNK_TIERS[tinkerTier(s)];
  if (!has.includes(first) || x.got.length === all) first = '';
  const nm = (id: string): string => t('tnk_' + id), pct = (v: number): string => `${Math.round(v * 100)}${percent()}`;
  const gain = (id: string): string => { const g = TNK_RECIPES.find((r) => r.id === id)!.gain, k = s.countries[s.player]; return t('tnk_g_' + (g === 'brain' && !k.research ? 'gold' : g), { v: g === 'stab' ? TNK_STAB : g === 'men' ? pct(TNK_MEN) : g === 'brain' && k.research ? pct(TNK_BRAIN) : TNK_GOLD }); };
  const show = l ? `<div class="tnkout ${l.id ? 'yes' : 'no'}"><span>${pic(l.a)}<i>+</i>${pic(l.b)}<i>=</i>${l.id ? pic(l.id) : '<em>?</em>'}</span><p><b>${esc(l.id ? nm(l.id) : t('tnk_boom_h'))}</b>${esc(l.id ? `${t(`tnk_${l.id}_t`)} ${gain(l.id)}` : t('tnk_boom' + (x.tried.length % 6)))}</p></div>` : '';
  const tiles = has.map((id, i) => {
    const old = !!first && tinkerTried(s, first, id), me = first === id;
    const cmd = first ? `data-cmd="${esc(JSON.stringify({ t: 'tinker', a: first, b: id }))}"` : `data-a="tink" data-v="${i}"`;
    return `<button class="tnk ${me ? 'sel' : ''} ${old ? 'old' : ''}" ${cmd} ${first && (old || x.ideas < 1) ? 'disabled' : ''}>${pic(id)}<b>${esc(nm(id))}</b></button>`;
  }).join('');
  const drop = first ? `<button class="link" data-a="tink" data-v="${has.indexOf(first)}">${c.icon('ArrowLeft')}${esc(t('tnk_back', { x: nm(first) }))}</button>` : '';
  const say = x.got.length === all ? t('tnk_all') : x.ideas < 1 ? t('tnk_dry', { date: c.fdate(x.next) }) : first ? t('tnk_two', { x: nm(first) }) : t('tnk_one');
  const riddles = tinkerRiddles(s);
  return `<div class="tnkbox"><div class="whois">${castHtml('knall')}<b>${esc(t('tnk_h'))}</b><span class="tnkideas" title="${esc(t('tnk_ideas', { n: x.ideas }))}">${Array.from({ length: TNK_MAX }, (_, i) => `<i class="${i < x.ideas ? 'on' : ''}">${c.icon('Lightbulb')}</i>`).join('')}</span></div>${show}${riddles.length ? `<div class="tnkrid"><b>${esc(t('tnk_rid'))}</b><ul>${riddles.map((id) => `<li>${esc(t(`tnk_${id}_r`))}</li>`).join('')}</ul></div>` : ''}<p class="tnksay"><strong>${esc(say)}</strong> ${drop}</p><div class="tnkgrid">${tiles}</div><p class="hint">${esc(t('tnk_count', { n: x.got.length, m: all }))} ${esc(tier ? t('tnk_tier', { n: tier.from, fx: fxText(tier.fx) }) : '')} ${esc(t('tnk_more', { d: TNK_EVERY }))}</p></div>`;
}
