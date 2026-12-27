// Oberfläche der Reichsziele und Krisen: Auswahlkarten, Fortschritt, dauerhafte Vorteile, Klimafonds.

import { omenSituation } from './year';
import { AID_SHARE, PERKS, aidCost, ambitionCounsel, ambitionDef, ambitionProgress, rivalOf, strideFor, type Command } from '../sim';
import { planHtml } from './art';
import { t } from './i18n';
import { strideHtml } from './stride';
import { fxText, type WinCtx } from './windows';

const bar = (v: number) => `<span class="bar ok"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></span>`;
const btn = (c: WinCtx, label: string, x: Command, tip = '', pressed?: boolean) => `<button data-cmd="${c.esc(JSON.stringify(x))}" ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} title="${c.esc(tip)}">${label}</button>`;

/** Ziel als Satz. Tage werden als Jahre gezeigt. */
export function goalText(c: WinCtx, id: string, goal: number, arg: number): string {
  return t('am_' + id, { n: id === 'haven' ? Math.round(goal / 365) : c.fmt(goal), c: arg >= 0 ? c.name(arg) : '' });
}

/** Abschnitt im Fenster „Aufträge“. */
export function ambitionHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player, a = s.ambition, k = s.countries[p];
  const out: string[] = [];
  if (a) {
    const { have, goal } = ambitionProgress(s);
    out.push(`<h3>${esc(t('ambition'))}</h3><ul class="rows"><li>${planHtml('an_' + a.id)}<span class="grow"><b>${esc(t('an_' + a.id))}</b><small>${esc(goalText(c, a.id, a.goal, a.arg ?? -1))} · ${esc(c.fmt(have))} / ${esc(c.fmt(goal))} · ${esc(t('until', { date: c.fdate(a.until) }))}</small>${bar(have / Math.max(1e-9, goal))}<small class="good">${esc(t('amPerk', { fx: fxText(PERKS[a.id]) }))}</small>${strideHtml(c, strideFor(s, a.id))}</span></li></ul>`);
  } else if (s.ambitionOffer?.length) {
    const tip = ambitionCounsel(s);
    const rows = s.ambitionOffer.map((id) => {
      const d = ambitionDef(id)!, arg = id === 'rival' ? rivalOf(s, p) : -1;
      return `<li>${planHtml('an_' + id)}<span class="grow"><b>${esc(t('an_' + id))}</b><small>${esc(goalText(c, id, d.goal(s, p, arg), arg))}, ${esc(t('amTime', { n: d.years }))}</small><small class="good">${esc(t('amPerk', { fx: fxText(PERKS[id]) }))}</small>${tip ? `<small class="${tip.grades[id] === 'hard' ? 'bad' : ''}">${esc(t('gv_' + tip.grades[id]))}</small>` : ''}${tip?.id === id ? `<em class="advised">${esc(t(tip.grades[id] === 'hard' ? 'gv_least' : 'gv_best'))}</em>` : ''}</span>${btn(c, esc(t('amPick')), { t: 'ambition', id })}</li>`;
    }).join('');
    out.push(`<h3>${esc(t('amChoose'))}</h3><p class="hint">${esc(t('amHint'))}</p><ul class="rows gallery three">${rows}</ul>`);
  } else if ((s.nextAmbition ?? 0) > s.day) out.push(`<h3>${esc(t('ambition'))}</h3><p class="hint">${esc(t('amNext', { date: c.fdate(s.nextAmbition) }))}</p>`);
  if (k?.perks?.length) out.push(`<p class="hint">${esc(t('amPerks'))}</p><ul class="rows">${k.perks.map((x) => `<li>${c.icon('Medal')}<span class="grow"><b>${esc(t('an_' + x))}</b><small>${esc(fxText(PERKS[x]))}</small></span></li>`).join('')}</ul>`);
  return crisisHtml(c) + out.join('');
}

function crisisHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.crisis, p = s.player;
  if (!x) return '';
  const head = `<h3>${esc(t('crisis'))}: ${esc(t('cr_' + x.kind))}</h3><p class="hint">${esc(t('crd_' + x.kind + (x.kind === 'hegemon' && x.arg === p ? 'Us' : ''), { c: x.arg !== undefined ? c.name(x.arg) : '', date: c.fdate(x.until) }))}</p>`;
  if (x.kind !== 'climate') return head;
  const part = (x.fund ?? 0) / Math.max(1e-9, x.goal ?? 1), time = (s.day - x.since) / (x.until - x.since);
  const lvl = s.countries[p].aid ?? 0;
  return `${head}<p class="${part >= time ? 'good' : 'bad'}">${esc(t('crFund', { n: Math.floor(part * 100), t: Math.floor(time * 100) }))}</p>${bar(part)}<div class="row">${AID_SHARE.map((v, i) => btn(c, esc(t('aid_' + i)), { t: 'aid', level: i }, t('aidCost', { n: Math.round(v * 100), v: c.fmt(aidCost(s, p, i)) }), lvl === i)).join('')}</div>`;
}

export function goalSituation(c: WinCtx): { cls: string; text: string; w?: 'missions'; k?: string }[] {
  const s = c.s;
  if (s.player < 0) return [];
  const out: { cls: string; text: string; w?: 'missions'; k?: string }[] = [];
  if (s.crisis) out.push({ cls: 'bad', text: `${t('crisis')}: ${t('cr_' + s.crisis.kind)}`, w: 'missions' });
  const tip = ambitionCounsel(s);
  if (tip) {
    const arg = tip.id === 'rival' ? rivalOf(s, s.player) : -1;
    out.push({ cls: 'good', text: t('gv_ambition', { a: t('an_' + tip.id), goal: goalText(c, tip.id, ambitionDef(tip.id)!.goal(s, s.player, arg), arg) }), w: 'missions', k: 'ambition' });
  }
  out.push(...omenSituation(c));
  return out;
}
