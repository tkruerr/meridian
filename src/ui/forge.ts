// Konstruktionsbüro: Punkte verteilen, Namen wählen, Probelauf beurteilen. Der Entwurf auf dem Zeichentisch gehört zur
// Oberfläche; erst der Auftrag geht in den Spielstand.

import { FIX_DAYS, FORGE_DAYS, FORGE_FIELDS, FORGE_FX, FORGE_KINDS, FORGE_MAX, FORGE_NAMES, FORGE_POINTS, forgeBlock, forgeCost, forgeOdds, forgeValid, type ForgeKind } from '../sim';
import { blueprint } from './blueprint';
import { t, percent } from './i18n';
import { signed, type WinCtx } from './windows';

const desk = { kind: 0, name: 0, pts: [2, 1, 1, 1] };
/** Knöpfe am Zeichentisch: Gattung, Name, Punkt mehr (Feld) oder weniger (Feld + 10). */
export function forgeAct(a: string, v: number): void {
  if (a === 'forgeKind') { desk.kind = v; desk.name = 0; }
  else if (a === 'forgeName') desk.name = (desk.name + 1) % FORGE_NAMES;
  else if (v >= 10) { if (desk.pts[v - 10] > 0) desk.pts[v - 10]--; }
  else if (desk.pts[v] < FORGE_MAX && desk.pts.reduce((x, y) => x + y, 0) < FORGE_POINTS) desk.pts[v]++;
}
export const forgeName = (kind: ForgeKind, n: number): string => t(`fg_n_${kind}${n}`);
const value = (f: number, v: number): string => `${signed(Math.round(FORGE_FX[f] * v * 1000) / 10 * (f === 3 ? -1 : 1))}${percent()}`;
const effects = (c: WinCtx, pts: number[]): string => pts.map((v, f) => (v ? `<span class="${v > 0 ? 'good' : 'bad'}">${c.esc(t('fg_' + FORGE_FIELDS[f]))} ${value(f, v)}</span>` : '')).filter(Boolean).join(', ');

export function forgeHtml(c: WinCtx): string {
  const { s, esc } = c;
  if (!s.cities) return '';
  const own = FORGE_KINDS.filter((k) => s.designs?.[k]).map((k) => { const d = s.designs![k]!; return `<li>${blueprint(k, d.pts, forgeName(k, d.name))}<span class="grow"><b>${esc(forgeName(k, d.name))}</b> <span class="hint">${esc(t('u_' + k))}</span><small>${effects(c, d.pts)}</small></span></li>`; }).join('');
  const have = own ? `<ul class="rows">${own}</ul>` : '';
  if (s.forge) return `<h3>${esc(t('fg'))}</h3>${have}${blueprint(s.forge.kind, s.forge.pts, forgeName(s.forge.kind, s.forge.name))}<p>${esc(t(s.forge.test ? 'fg_wait' : s.forge.fixed ? 'fg_fixing' : 'fg_busy', { x: forgeName(s.forge.kind, s.forge.name), date: c.fdate(s.forge.until) }))}</p>`;
  const kind = FORGE_KINDS[desk.kind], left = FORGE_POINTS - desk.pts.reduce((a, b) => a + b, 0), why = forgeBlock(s, kind), odds = forgeOdds(desk.pts);
  const tabs = FORGE_KINDS.map((k, i) => `<button data-a="forgeKind" data-v="${i}" aria-pressed="${k === kind}">${esc(t('u_' + k))}</button>`).join('');
  const rows = FORGE_FIELDS.map((f, i) => `<li><span class="grow"><b>${esc(t('fg_' + f))}</b> <small>${value(i, desk.pts[i])}</small></span><span class="pips" aria-label="${desk.pts[i]} / ${FORGE_MAX}">${Array.from({ length: FORGE_MAX }, (_, k) => `<i class="${k < desk.pts[i] ? 'on' : ''}"></i>`).join('')}</span><button data-a="forgePt" data-v="${i + 10}" ${desk.pts[i] ? '' : 'disabled'} aria-label="${esc(t('fg_less', { x: t('fg_' + f) }))}">−</button><button data-a="forgePt" data-v="${i}" ${left && desk.pts[i] < FORGE_MAX ? '' : 'disabled'} aria-label="${esc(t('fg_more', { x: t('fg_' + f) }))}">+</button></li>`).join('');
  const tip = why === 'tech' ? t('fg_no_tech', { x: t('u_' + kind) }) : why === 'gold' ? t('pe_no_gold', { v: c.fmt(forgeCost(s)) }) : left ? t(left === 1 ? 'fg_left1' : 'fg_left', { n: left }) : '';
  return `<h3>${esc(t('fg'))}</h3>${have}<p class="hint">${esc(t('fg_hint', { n: FORGE_POINTS, d: FORGE_DAYS }))}</p><div class="row forgetabs">${tabs}</div>
    <div class="forge">${blueprint(kind, desk.pts, forgeName(kind, desk.name))}<div><button class="link" data-a="forgeName" title="${esc(t('fg_rename'))}"><b>${esc(forgeName(kind, desk.name))}</b> ${c.icon('RefreshCw')}</button><ul>${rows}</ul></div></div>
    <p class="hint">${esc(tip || t('fg_odds', { f: Math.round(odds.flaw * 100), g: Math.round(odds.gift * 100) }))}</p>
    <div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'forge', kind, pts: desk.pts, name: desk.name }))}" ${why || !forgeValid(desk.pts) ? 'disabled' : ''}>${c.icon('Factory')}<span>${esc(t('fg_go', { v: c.fmt(forgeCost(s)) }))}</span></button></div>`;
}
export function forgeCard(c: WinCtx): string {
  const { s, esc } = c, f = s.forge!, r = f.test!, x = forgeName(f.kind, f.name), bad = 'v' in r && r.v < 0, good = 'v' in r && r.v > 0, field = 'at' in r ? t('fg_' + FORGE_FIELDS[r.at]) : '';
  const v = c.fmt(forgeCost(s, true)), poor = s.countries[s.player].treasury < forgeCost(s, true), pts = f.pts.map((p, i) => p + ('at' in r && r.at === i ? r.v : 0));
  const btn = (act: string, ic: string, label: string, small: string, no = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'forgeTest', act }))}" ${no ? 'disabled' : ''}>${c.icon(ic)}<span>${esc(label)}<small>${small}</small></span></button>`;
  return `<div class="offer dilemma waraim cabinet" role="dialog">${blueprint(f.kind, pts, x)}<b>${esc(t('fg_test', { x }))}</b><p>${esc(t(bad ? `fg_bad${'at' in r ? r.at : 0}` : good ? 'fg_good' : 'fg_ok', { x, f: field }))}</p><div class="aims">${btn('take', 'Factory', t('fg_take'), effects(c, pts))}${bad ? btn('fix', 'RefreshCw', t('fg_fix'), poor ? esc(t('pe_no_gold', { v })) : `${esc(t('fg_fix_s', { d: FIX_DAYS, v }))} ${effects(c, f.pts)}`, poor) : ''}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'forgeTest', act: 'drop' }))}">${esc(t('fg_drop'))}</button></div>`;
}
