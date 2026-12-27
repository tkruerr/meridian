// Kaserne: Abschnitt im Militärfenster, Knopf an der gewählten Armee und Zeile in der Lage.

import { drowsy, enemiesOf, FILL_MODES, FILL_RICH, fillMode, fillShort, REST_FIGHT, REST_UPKEEP, restBlock, resting, restLure, rouseCost, WAKE_DAYS, type GameState } from '../sim';
import { artHtml } from './art';
import { t } from './i18n';
import type { WinCtx } from './windows';

type Army = GameState['armies'][number];
const cmd = (c: WinCtx, o: object) => `data-cmd="${c.esc(JSON.stringify(o))}"`;
const nums = () => ({ u: Math.round((1 - REST_UPKEEP) * 100), d: WAKE_DAYS, f: Math.round((1 - REST_FIGHT) * 100) });
/** Wie viele gerade ruhen: Armeen in der Kaserne, reine Flotten im Hafen. */
const nowText = (list: Army[], all: number): string => t(list.every((a) => a.kind === 'fleet') ? (list.length === 1 ? 'rs_port1' : 'rs_port') : list.length === 1 ? 'rs_now1' : 'rs_now', { n: list.length, all });
export function restHtml(c: WinCtx): string {
  const { s, esc } = c, own = s.armies.filter((a) => a.owner === s.player);
  if (!s.cities || !own.length) return '';
  const list = drowsy(s), sleep = list.filter(resting), can = own.filter((a) => restBlock(s, a) === ''), v = rouseCost(s), poor = s.countries[s.player].treasury < v;
  const waking = list.length - sleep.length, last = Math.max(0, ...list.map((a) => a.rest!));
  const now = [sleep.length ? nowText(sleep, own.length) : '', waking ? t(waking === 1 ? 'rs_wake1' : 'rs_wake', { n: waking, date: c.fdate(last) }) : ''].filter(Boolean).join(' ');
  if (!list.length && !can.length) return '';
  const lure = restLure(s);
  const btns = [
    can.length ? `<button ${cmd(c, { t: 'rest', on: true })} title="${esc(t('rs_all_s', nums()))}">${c.icon('Tent')}<span>${esc(t('rs_all'))}</span></button>` : '',
    sleep.length ? `<button ${cmd(c, { t: 'rest', on: false })} title="${esc(t('rs_up_s', nums()))}">${c.icon('Flag')}<span>${esc(t('rs_up'))}</span></button>` : '',
    list.length ? `<button ${cmd(c, { t: 'rouse' })} ${poor ? 'disabled' : ''} title="${esc(poor ? t('pe_no_gold', { v: c.fmt(v) }) : t('rs_rouse_s'))}">${c.icon('Coins')}<span>${esc(t('rs_rouse', { v: c.fmt(v) }))}</span></button>` : '',
  ].join('');
  return `<h3>${esc(t('rs'))}</h3><ul class="rows"><li>${artHtml('camp')}<span class="grow">${now ? `<b>${esc(now)}</b>` : ''}<small>${esc(t('rs_hint', nums()))}</small></span></li></ul>${lure >= 0 ? `<p class="hint bad">${esc(t('rs_lure', { c: c.name(lure) }))}</p>` : ''}<div class="row">${btns}</div>`;
}
/** Auffüllen: Wie viel Gold darf im Frieden in geschwächte Armeen fließen? */
export function fillHtml(c: WinCtx): string {
  const { s, esc } = c, short = fillShort(s).length, now = fillMode(s);
  if (!s.cities || (!short && now === 'half')) return '';
  const text = `${short ? t(short === 1 ? 'afl_short1' : 'afl_short', { n: short }) : t('afl_full')} ${s.fillPay ? t('afl_pay', { v: c.fmt(s.fillPay) }) : ''}`;
  return `<h3>${esc(t('afl'))}</h3><p class="hint">${esc(text)}</p><div class="row seg">${FILL_MODES.map((m) => `<button ${cmd(c, { t: 'refill', mode: m })} aria-pressed="${m === now}">${esc(t('afl_' + m))}</button>`).join('')}</div><p class="hint">${esc(t(`afl_${now}_s`, { n: FILL_RICH }))} ${now === 'half' ? esc(t('afl_war')) : ''}</p>`;
}
/** Knopf für die gewählten Armeen. */
export function restButton(c: WinCtx, list: Army[]): string {
  const { s, esc } = c;
  if (!s.cities || !list.length || list.some((a) => a.owner !== s.player)) return '';
  const ids = list.map((a) => a.id), asleep = list.every((a) => a.rest);
  if (asleep) {
    const late = Math.max(...list.map((a) => a.rest!));
    return list.some(resting) ? `<button aria-pressed="true" ${cmd(c, { t: 'rest', on: false, ids })} title="${esc(t('rs_hint', nums()))}">${c.icon('Tent')}${esc(t('rs_sleeps'))}</button>` : `<button disabled>${c.icon('Tent')}${esc(t('rs_until', { date: c.fdate(late) }))}</button>`;
  }
  const why = list.map((a) => restBlock(s, a)), no = !why.includes('') ? why[0] : '';
  return no === 'war' ? '' : `<button aria-pressed="false" ${no ? 'disabled' : ''} ${cmd(c, { t: 'rest', on: true, ids })} title="${esc(no ? t('rs_no_' + no) : t('rs_hint', nums()))}">${c.icon('Tent')}${esc(t('rs'))}</button>`;
}
export function restSituation(c: WinCtx): { cls: string; text: string; w: 'military'; pg: 'forces' }[] {
  const { s } = c, list = drowsy(s);
  if (!list.length) return [];
  const war = enemiesOf(s, s.player).length > 0, last = Math.max(...list.map((a) => a.rest!));
  if (last > 0 || war) { const k = list.filter((a) => !resting(a)).length || list.length; return [{ cls: '', text: t(k === 1 ? 'rs_wake1' : 'rs_wake', { n: k, date: c.fdate(last > s.day ? last : s.day + WAKE_DAYS) }), w: 'military', pg: 'forces' }]; }
  const lure = restLure(s);
  return [{ cls: lure >= 0 ? 'bad' : 'idle', text: (lure >= 0 ? t('rs_lure', { c: c.name(lure) }) + ' ' : '') + nowText(list, s.armies.filter((a) => a.owner === s.player).length), w: 'military', pg: 'forces' }];
}
