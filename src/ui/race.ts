// Wettlauf ums Weltwunder und Einweihung: Karten mit der Wahl des Spielers.

import { DEAL_REL, dealCost, openingGold, OPENINGS, PUSH_DAYS, PUSH_STAB, pushCost, raceBlock, raceRival, SABOTAGE_DAYS, spyChance, spyCost, WONDER_DAYS, WONDERS, type OpeningId, type RaceAct } from '../sim';
import { wideArt } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { bar, flag, fxText, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { push: 'FastForward', deal: 'Handshake', sabotage: 'Eye', world: 'Handshake', people: 'Users', toll: 'Coins' };
const button = (c: WinCtx, cmd: object, icon: string, label: string, sub: string, off = false) => `<button data-cmd="${c.esc(JSON.stringify(cmd))}" ${off ? 'disabled' : ''}>${c.icon(icon)}<span>${c.esc(label)}<small>${c.esc(sub)}</small></span></button>`;

/** Zwei Balken: eigener Bau und der des Mitbewerbers. */
export function raceBars(c: WinCtx, rival: number): string {
  const { s, esc } = c, row = (x: number) => {
    const done = s.countries[x].wonder!.done;
    return `<div class="racer">${flag(c, x)}<b>${esc(c.name(x))}</b><small>${esc(t('wonderUntil', { date: c.fdate(done) }))}</small>${bar(Math.max(0, Math.min(1, 1 - (done - s.day) / WONDER_DAYS)))}</div>`;
  };
  return `<div class="race">${row(s.player)}${row(rival)}</div>`;
}
export function raceCard(c: WinCtx): string {
  const { s, esc, fmt } = c, p = s.player, r = raceRival(s), w = s.countries[p].wonder!, ahead = s.countries[r].wonder!.done <= w.done;
  const cost = (v: number) => t('awCost', { v: fmt(v) });
  const sub: Record<string, string> = {
    push: `${t('raPushSub', { n: PUSH_DAYS })} · ${signed(-PUSH_STAB)} ${t('awStab')} · ${cost(pushCost(s, p))}`,
    deal: `${t('raDealSub')} · ${cost(dealCost(s, r))}`,
    sabotage: `${t('raSabSub', { n: SABOTAGE_DAYS, v: Math.round(spyChance(s, p, r) * 100) })} · ${cost(spyCost(s, p))}`,
  };
  const btns = (['push', 'deal', 'sabotage'] as RaceAct[]).map((a) => { const b = raceBlock(s, r, a); return button(c, { t: 'race', act: a }, ICON[a], t('ra_' + a), b === 'relation' ? t('raNeedRel', { n: DEAL_REL }) : sub[a], b !== ''); }).join('');
  return `<div class="offer dilemma waraim" role="dialog">${wideArt(w.id)}<b>${esc(t('wo_' + w.id))}</b><p>${esc(t(ahead ? 'raAhead' : 'raClose', { c: c.name(r) }))}</p>${raceBars(c, r)}<div class="aims"><button data-a="film" data-v="${DEAL_FILM.race}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_race'))}</small></span></button>${btns}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'race', act: 'none' }))}">${esc(t('raNone'))}</button></div>`;
}
export function openingCard(c: WinCtx): string {
  const { s, esc } = c, id = s.opening!.id;
  const sub = (o: OpeningId) => (OPENINGS[o].rel ? `${signed(OPENINGS[o].rel!)} ${t('awRel')}` : OPENINGS[o].stab ? `${signed(OPENINGS[o].stab!)} ${t('awStab')}` : t('awGain', { v: c.fmt(openingGold(s)) }));
  return `<div class="offer dilemma waraim" role="dialog">${wideArt(id)}<b>${esc(t('opTitle', { w: t('wo_' + id) }))}</b><p>${esc(t('opText'))} <span class="good">${esc(fxText(WONDERS.find((x) => x.id === id)!.fx))}</span></p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.opening}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_opening'))}</small></span></button>${(['world', 'people', 'toll'] as OpeningId[]).map((o) => button(c, { t: 'opening', id: o }, ICON[o], t('op2_' + o), sub(o))).join('')}</div></div>`;
}
