// Gegenbündnis: Abschnitt im Militärfenster und Zeile in der Lage.

import { ringAskBlock, ringBlock, ringGiant, ringOdds, ringOpen, ringPay, ringRisk, ringStrikeBlock, ringWant, RING_LEFT, RING_LOYAL, RING_MAX, RING_OPEN, RING_SURE, RING_TALK } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const cmd = (c: WinCtx, o: object): string => `data-cmd="${c.esc(JSON.stringify(o))}"`;
const pct = (v: number): number => Math.round(v * 100);
/** Kräftevergleich: Gold ist unsere Runde, die Mitte heißt gleich stark. */
const scale = (c: WinCtx): string => {
  const o = ringOdds(c.s), me = o / (1 + o);
  return `<div class="ringbar" role="img" aria-label="${c.esc(t('rg_odds', { v: pct(o) }))}"><i style="width:${Math.round(me * 100)}%"></i></div><div class="heatends"><span>${c.esc(t('rg_us', { n: c.s.ring!.members.length + 1 }))}</span><span>${c.esc(t('rg_odds', { v: pct(o) }))}</span><span>${c.esc(c.name(c.s.ring!.foe))}</span></div>`;
};
export function ringHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.ring;
  if (!s.cities) return '';
  if (!x) {
    const foe = c.sel >= 0 && c.sel !== s.player ? c.sel : ringGiant(s), why = foe < 0 ? 'none' : ringBlock(s, foe), n = { c: foe >= 0 ? c.name(foe) : '', d: RING_OPEN / 30, date: c.fdate(s.ringNext ?? 0), max: RING_MAX };
    if (why === 'none' || why === 'friend' || why === 'weak' || why === 'vassal' || why === 'truce') return '';
    if (why) return `<h3>${esc(t('rg', n))}</h3><p class="hint">${esc(t('rg_no_' + why, n))}</p>`;
    return `<section class="cold waraim">${topicHtml('ring')}<h3>${esc(t('rg', n))}</h3><p class="hint">${esc(t('rg_t', n))}</p><div class="aims"><button ${cmd(c, { t: 'ring', act: 'plan', id: foe })}>${flag(c, foe)}<span>${esc(t('rg_go', n))}<small>${esc(t('rg_go_s'))}</small></span></button></div></section>`;
  }
  const n = { c: c.name(x.foe), date: c.fdate(x.due ?? x.since + RING_OPEN), max: RING_MAX, r: pct(ringRisk(s)), d: RING_TALK, sure: pct(RING_SURE) };
  const team = x.members.map((m) => `<li>${flag(c, m)}<span class="grow">${esc(c.name(m))}</span></li>`).join('');
  const head = `${topicHtml('ring')}<h3>${esc(t('rg', n))}</h3>${scale(c)}`;
  if (x.hit !== undefined) return `<section class="cold waraim">${head}<p>${esc(t('rg_hit', { date: c.fdate(x.hit + RING_LOYAL), v: signed(RING_LEFT) }))}</p><ul class="rows">${team}</ul></section>`;
  const ask = x.due !== undefined || x.members.length >= RING_MAX ? '' : ringOpen(s).filter((m) => m !== x.talk?.with).sort((a, b) => +(ringAskBlock(s, a) !== '') - +(ringAskBlock(s, b) !== '')).map((m) => {
    const w = ringWant(s, m), why = ringAskBlock(s, m);
    return `<button ${cmd(c, { t: 'ring', act: 'ask', id: m })} ${why ? 'disabled' : ''}>${flag(c, m)}<span>${esc(c.name(m))}<small>${esc(t('rg_w_' + (w === 'sure' && ringOdds(s) >= RING_SURE ? 'ready' : w), { ...n, c: c.name(x.foe) }))} ${esc(t('cost', { v: c.fmt(ringPay(s, m)) }))}</small></span></button>`;
  }).join('');
  const why = ringStrikeBlock(s), now = x.due !== undefined ? 'rg_out' : x.talk ? 'rg_talk' : x.members.length >= RING_MAX ? 'rg_full' : ask ? 'rg_ask' : 'rg_nobody';
  return `<section class="cold waraim">${head}<p class="${x.due !== undefined ? 'bad' : ''}">${esc(t(now, { ...n, m: x.talk ? c.name(x.talk.with) : '', until: c.fdate(x.talk?.until ?? 0) }))}</p>${team ? `<ul class="rows">${team}</ul>` : ''}<div class="aims">${why === 'alone' || why === 'none' ? '' : `<button class="war" ${cmd(c, { t: 'ring', act: 'strike' })} ${why ? 'disabled' : ''}>${c.icon('Swords')}<span>${esc(t('rg_strike', n))}<small>${esc(t(why ? 'rg_strike_no' : 'rg_strike_s', { n: x.members.length }))}</small></span></button>`}${ask}<button ${cmd(c, { t: 'ring', act: 'drop' })}>${c.icon('X')}<span>${esc(t('rg_drop'))}<small>${esc(t(x.members.length ? 'rg_drop_s' : 'rg_drop_0', { v: signed(RING_LEFT / (x.due === undefined ? 3 : 1)) }))}</small></span></button></div></section>`;
}
export function ringSituation(c: WinCtx): { cls: string; text: string; w: 'military' }[] {
  const x = c.s.ring;
  if (!x) return [];
  const n = { c: c.name(x.foe), n: x.members.length, d: (x.due ?? 0) - c.s.day, v: pct(ringOdds(c.s)) };
  return [{ cls: x.due !== undefined ? 'bad' : x.hit === undefined && x.members.length && ringOdds(c.s) >= 1 ? 'good' : '', text: t(x.hit !== undefined ? 'sit_rg_hit' : x.due !== undefined ? 'sit_rg_out' : 'sit_rg', n), w: 'military' }];
}
