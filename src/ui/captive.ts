// Karte „General in Gefangenschaft“: der eigene in Feindeshand oder ein fremder in unserer; Zeilen für die Liste der Generäle.

import { canSwap, captiveBlock, captiveOpen, FOE_ACTS, FREE_REL, FREE_THREAT, generalLevel, HERO_FAIL, HERO_STAB, OWN_ACTS, payCost, QUIZ_CP, QUIZ_REL, QUIZ_XP, raidOdds, sellGold, SNEAK_ACTS, SNEAK_STEPS, sneakNow, type CaptiveAct } from '../sim';
import { talents } from './career';
import { SNEAK_ICON } from './films';
import { t, percent } from './i18n';
import { portraitHtml } from './portrait';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { pay: 'Coins', raid: 'Eye', hero: 'Medal', sell: 'Coins', quiz: 'Target', free: 'HeartHandshake', swap: 'ArrowLeftRight' };
export function captiveCard(c: WinCtx): string {
  const { s, esc } = c, side = captiveOpen(s) as 'own' | 'foe', x = s.captives![side]!, g = x.gen, lvl = generalLevel(g.xp);
  const n = { name: g.name, c: c.name(x.land), v: c.fmt(side === 'own' ? payCost(s) : sellGold(s)), p: side === 'own' ? Math.round(raidOdds(s) * 100) : 0, h: signed(HERO_STAB), f: signed(HERO_FAIL), cp: signed(QUIZ_CP), x: Math.round(QUIZ_XP * 100), qr: signed(QUIZ_REL), r: signed(FREE_REL), th: signed(FREE_THREAT), other: s.captives?.[side === 'own' ? 'foe' : 'own']?.gen.name ?? '' };
  const acts: CaptiveAct[] = [...(canSwap(s) ? ['swap' as const] : []), ...(side === 'own' ? OWN_ACTS : FOE_ACTS)];
  const btns = acts.map((a) => {
    const no = captiveBlock(s, a);
    return `<button data-cmd="${esc(JSON.stringify({ t: 'captive', act: a === 'raid' ? 'sneak' : a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('gf_' + a, n))}<small>${esc(t(no === 'gold' ? 'pe_no_gold' : no === 'poor' ? 'gf_poor' : `gf_${a}_s`, n))}</small></span></button>`;
  }).join('');
  const spot = side === 'own' ? sneakNow(s) : null;
  if (spot) return `<div class="offer waraim career captive" role="dialog"><div class="genline">${portraitHtml(g.name, g.trait, lvl)}<span><b>${esc(t('snk_t', n))}</b><small>${esc(`${t('snk_step', { n: x.sneak!.at + 1, m: SNEAK_STEPS })}, ${t('snk_odds')} ${n.p}${percent()}`)}</small></span></div><p>${esc(t('snk_' + spot))}</p>
    <div class="aims">${SNEAK_ACTS.map((a) => `<button data-cmd="${esc(JSON.stringify({ t: 'sneak', act: a }))}">${c.icon(SNEAK_ICON[a])}<span>${esc(t(`snk_${spot}_${a}`))}<small>${esc(t('snk_' + a))}</small></span></button>`).join('')}</div><button class="link" data-a="film" data-v="6">${esc(t('fm_watch'))}</button></div>`;
  return `<div class="offer waraim career captive" role="dialog"><div class="genline">${portraitHtml(g.name, g.trait, lvl)}<span><b>${esc(t('gf_' + side, n))}</b><small>${esc(`${talents(g)}, ${t('genLevel', { n: lvl })}`)}</small></span></div><p>${esc(t(`gf_${side}_t`, n))}</p><button class="link" data-a="pick" data-v="${x.land}">${flag(c, x.land)}${esc(c.name(x.land))}</button><div class="aims">${btns}</div><button class="link" data-a="film" data-v="6">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${esc(JSON.stringify({ t: 'captive', act: 'wait' }))}">${esc(t('gf_wait'))}</button></div>`;
}
/** Gefangene in der Liste der Generäle; eine vertagte Entscheidung lässt sich dort wieder aufnehmen. */
export function captiveRows(c: WinCtx): string {
  const { s, esc } = c, h = s.captives;
  if (!h) return '';
  const row = (g: { name: string; trait: string; xp: number }, sub: string, btn: string) => `<li>${portraitHtml(g.name, g.trait as 'attack', generalLevel(g.xp))}<span class="grow"><b>${esc(g.name)}</b> <span class="hint">${esc(sub)}</span></span>${btn}</li>`;
  const ask = captiveOpen(s) ? '' : `<button data-cmd="${esc(JSON.stringify({ t: 'captive', act: 'ask' }))}">${esc(t('gf_ask'))}</button>`;
  return (h.own ? row(h.own.gen, t('gf_in', { c: c.name(h.own.land) }), ask) : '') + (h.foe ? row(h.foe.gen, t('gf_of', { c: c.name(h.foe.land) }), h.own ? '' : ask) : '') + (h.home ?? []).map((g) => row(g, t('gf_idle'), '')).join('');
}
