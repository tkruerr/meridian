// Aufgaben abgeben (nur Spieler): Für vier Bereiche kann er seine Minister entscheiden lassen. Sie handeln vorsichtig, geben
// nie die letzte Reserve aus und schreiben auf, was sie getan haben. Forderungen der Kräfte und Kriege bleiben beim Spieler.

import { applyCommand, type Command } from './actions';
import { afterBlock, afterCost, afterOpen } from './aftermath';
import { answerGold, answerOpen, answersFor } from './answer';
import { bubbleOpen, guardCost } from './bubble';
import { affairOpen } from './cabinet';
import { captiveBlock, captiveOpen, payCost } from './captive';
import { captureOpen, mercyCost } from './capture';
import { promotion, talentChoices } from './career';
import { canChoose, dilemmaCost } from './dilemma';
import { campaignCost, campaignOn, lostOpen } from './election';
import { firmCost, firmOpen, markets } from './firm';
import { fallenBlock, fallenOpen, loreChoices, loreDue, raiseCost } from './legend';
import { openingDue, pushCost, raceRival } from './race';
import { launchRisk, spaceCost, spaceOpen } from './space';
import type { DeputyArea, GameState } from './types';
import { mottoOpen } from './year';

export const AREAS: readonly DeputyArea[] = ['eco', 'science', 'home', 'army'];
export const DEPUTY_LOG = 6, DEPUTY_RESERVE = 10, DEPUTY_RISK = 0.2;
type Pick = [act: string, cmd: Command | null];

const has = (s: GameState, cost: number): boolean => cost <= 0 || s.countries[s.player].treasury - cost >= DEPUTY_RESERVE * Math.max(0.05, s.stats[s.player].income);
/** Offene Fragen eines Bereichs mit den Antworten in der Reihenfolge, in der ein Minister sie versucht. */
function* asked(s: GameState, area: DeputyArea): Generator<[topic: string, picks: Pick[], what?: string]> {
  const when = (ok: boolean, act: string, cmd: Command): Pick[] => (ok ? [[act, cmd]] : []);
  if (area === 'eco') {
    if (firmOpen(s)) {
      const q = s.firmAsk!, f = s.firms?.[q.i], m = f ? markets(s, f) : [], go = (act: 'found' | 'skip' | 'home' | 'lab' | 'branch' | 'cash' | 'no' | 'bail' | 'merge' | 'cut', v?: number) => when(has(s, firmCost(s, act)), act, { t: 'firm', act, ...(v === undefined ? {} : { v }) });
      yield ['firm', q.how === 'found' ? [...go('found', 0), ...go('skip')] : q.how === 'bid' ? go('no') : q.how === 'slump' ? [...go('bail'), ...go('merge'), ...go('cut')]
        : [...(f!.edge < 2 ? go('lab') : []), ...(m.length ? go('branch', m[0]) : []), ...go('home'), ...go('cash')]];
    }
    if (bubbleOpen(s)) yield ['bubble', s.bubble!.parts > 0 ? [['sell', { t: 'bubble', act: 'sell' }]] : [...when(!s.bubble!.guard && has(s, guardCost(s)), 'guard', { t: 'bubble', act: 'guard' }), ['wait', { t: 'bubble', act: 'wait' }]]];
    if (answerOpen(s)) yield ['answer', answersFor(s).filter((a) => has(s, answerGold(s, a))).map((a): Pick => ['done', { t: 'answer', id: a.id }])];
  } else if (area === 'science') {
    if (spaceOpen(s)) {
      const x = s.space!, go = (act: 'go' | 'test' | 'launch' | 'mourn') => when(has(s, spaceCost(s, act)), act, { t: 'space', act });
      yield ['space', x.phase === 'wreck' ? go('mourn') : x.phase === 'pad' ? [...(launchRisk(s) > DEPUTY_RISK && x.tests < 3 ? go('test') : []), ['launch', { t: 'space', act: 'launch' }]] : [...go('go'), ...when(!x.shut, '', { t: 'space', act: 'shut' })]];
    }
    if (raceRival(s) >= 0) yield ['race', [...when(has(s, pushCost(s, s.player)), 'push', { t: 'race', act: 'push' }), ['none', { t: 'race', act: 'none' }]]];
    if (openingDue(s)) yield ['opening', [['people', { t: 'opening', id: 'people' }]]];
  } else if (area === 'home') {
    if (s.dilemma) yield ['dilemma', [...when(s.dilemma.kind !== 'incident' && canChoose(s, 0) && has(s, Math.max(0, dilemmaCost(s, s.dilemma))), 'done', { t: 'dilemma', opt: 0 }), ['done', { t: 'dilemma', opt: 1 }]], 'dl_' + s.dilemma.kind];
    if (campaignOn(s) && !s.vote!.shut) yield ['vote', [...(['tour', 'gifts'] as const).flatMap((act) => when(!s.vote!.used.includes(act) && has(s, campaignCost(s, act)), act, { t: 'campaign', act })), ['', { t: 'campaign', act: 'shut' }]]];
    if (lostOpen(s)) yield ['vote', [['coal', { t: 'lostVote', act: 'coal' }]]];
    if (affairOpen(s)) yield ['affair', [['back', { t: 'affair', act: 'back' }]]];
    if (mottoOpen(s)) { const low = (s.countries[s.player].stab ?? 60) < 55; yield ['motto', (low ? (['unity', 'work'] as const) : (['work', 'mind'] as const)).map((id): Pick => [id, { t: 'motto', id }])]; }
    if (afterOpen(s)) yield ['after', [...when(!afterBlock(s, 'memorial') && has(s, afterCost(s, 'memorial')), 'memorial', { t: 'aftermath', id: 'memorial' }), ['home', { t: 'aftermath', id: 'home' }]]];
  } else {
    const a = promotion(s), l = loreDue(s), c = captiveOpen(s);
    if (a) yield ['promote', talentChoices(a).slice(0, 1).map((pick): Pick => ['done', { t: 'promote', id: a.id, pick }])];
    if (l) yield ['lore', loreChoices(l).slice(0, 1).map((pick): Pick => ['done', { t: 'lore', id: l.id, pick }])];
    if (c) yield ['captive', (c === 'own' ? (['pay', 'raid', 'hero'] as const) : (['sell', 'quiz', 'free'] as const)).filter((act) => !captiveBlock(s, act) && (act !== 'pay' || has(s, payCost(s)))).map((act): Pick => [act, { t: 'captive', act }])];
    if (fallenOpen(s)) yield ['fallen', [...when(!fallenBlock(s, 'raise') && has(s, raiseCost(s)), 'raise', { t: 'fallen', act: 'raise' }), ['mourn', { t: 'fallen', act: 'mourn' }]]];
    if (captureOpen(s)) yield ['capture', [...when(has(s, mercyCost(s)), 'mercy', { t: 'capture', id: 'mercy' }), ['none', { t: 'capture', id: 'none' }]]];
  }
}
export const deputyOn = (s: GameState, a: DeputyArea): boolean => !!s.deputy?.on.includes(a);
export function setDeputy(s: GameState, area: DeputyArea, on: boolean): boolean {
  if (!AREAS.includes(area) || deputyOn(s, area) === on) return false;
  const d = (s.deputy ??= { on: [], log: [] });
  d.on = on ? [...d.on, area] : d.on.filter((x) => x !== area);
  return true;
}
export function deputyStep(s: GameState): void {
  const p = s.player, d = s.deputy;
  if (!d?.on.length || p < 0 || !s.countries[p]?.alive || s.exile) return;
  for (const area of d.on) for (const [topic, picks, what] of asked(s, area)) {
    const hit = picks.find(([, cmd]) => cmd && applyCommand(s, p, cmd));
    if (!hit?.[0]) continue;
    d.log = [{ day: s.day, area, topic, act: hit[0], ...(what ? { what } : {}) }, ...d.log].slice(0, DEPUTY_LOG);
    if (topic === 'dilemma') s.events = s.events.filter((e) => e.type !== 'dilemma'); // sonst hielte das Spiel für eine erledigte Frage an
    s.events.push({ type: 'deputy', area, topic, act: hit[0], what });
  }
}
