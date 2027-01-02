// Erfolge: reine Abfragen auf den Spielstand; welche erreicht sind, merkt sich die Oberfläche über alle Spiele hinweg.

import { counter } from './counters';
import { alliesOf, vassalsOf } from './diplomacy';
import { straitsOf } from './strait';
import { pactsOf } from './trade';
import type { GameState } from './types';

type Test<R> = (s: GameState, p: number) => R;
interface Achievement { id: string; icon: string; test: Test<boolean>; goal?: number; have?: Test<number> }
const T = (id: string, icon: string, test: Test<boolean>): Achievement => ({ id, icon, test });
/** Erfolg zum Zählen: Die Oberfläche zeigt, wie weit man schon ist. */
const C = (id: string, icon: string, goal: number, have: Test<number>): Achievement => ({ id, icon, goal, have, test: (s, p) => have(s, p) >= goal });
const n = (s: GameState, p: number) => s.countries[p];
export const ACHIEVEMENTS = [
  T('firstBlood', 'swords', (s) => counter(s, 'battles') >= 1),
  C('veteran', 'swords', 25, (s) => counter(s, 'battles')),
  C('warlord', 'swords', 100, (s) => counter(s, 'battles')),
  C('conqueror', 'flag', 100, (s) => counter(s, 'cells')),
  C('empire', 'flag', 1000, (s) => counter(s, 'cells')),
  T('pocket', 'swords', (s) => counter(s, 'pockets') >= 1),
  C('hannibal', 'swords', 10, (s) => counter(s, 'pockets')),
  C('strategist', 'medal', 25, (s) => counter(s, 'ops')),
  T('dictate', 'handshake', (s) => counter(s, 'treaties') >= 1),
  C('ultimatum', 'globe', 3, (s) => counter(s, 'ultimata')),
  T('visionary', 'star', (s) => counter(s, 'ambitions') >= 1),
  C('legend', 'star', 4, (s) => counter(s, 'ambitions')),
  C('cityTaker', 'building', 10, (s) => counter(s, 'cities')),
  C('builder', 'building', 5, (s) => counter(s, 'built')),
  C('architect', 'building', 30, (s) => counter(s, 'built')),
  C('scholar', 'flask', 10, (s, p) => (n(s, p).techs?.length ?? 0)),
  C('genius', 'flask', 20, (s, p) => (n(s, p).techs?.length ?? 0)),
  C('allTech', 'flask', 32, (s, p) => (n(s, p).techs?.length ?? 0)),
  T('wonder', 'star', (s, p) => (n(s, p).wonders?.length ?? 0) >= 1),
  C('wonders', 'star', 3, (s, p) => (n(s, p).wonders?.length ?? 0)),
  T('moon', 'rocket', (s, p) => s.spaceWinner === p),
  C('trader', 'trade', 3, (s, p) => pactsOf(s, p).length),
  T('merchant', 'trade', (s, p) => (s.stats[p].tradeIncome ?? 0) >= s.stats[p].income * 0.12 && s.day > 30),
  T('squeeze', 'trade', (s) => counter(s, 'squeezes') >= 1),
  C('tycoon', 'trade', 4, (s) => counter(s, 'squeezes')),
  C('splitter', 'globe', 3, (s) => counter(s, 'wedges')),
  C('engineer', 'gear', 3, (s) => Object.keys(s.designs ?? {}).length),
  T('mogul', 'building', (s) => counter(s, 'firms') >= 1),
  C('rampart', 'medal', 30000, (s) => counter(s, 'wall')),
  C('silkroad', 'trade', 5, (s) => counter(s, 'roadLen')),
  T('beachhead', 'ship', (s) => counter(s, 'beaches') >= 1),
  T('founder', 'building', (s) => counter(s, 'founded') >= 1),
  T('frost', 'shield', (s) => counter(s, 'frost') >= 1),
  T('giant', 'swords', (s) => counter(s, 'ring') >= 1),
  T('southpole', 'flag', (s) => counter(s, 'polar') >= 1),
  C('thirdway', 'star', 5, (s) => counter(s, 'thirds')),
  C('outposts', 'flag', 3, (s) => (s.bases?.filter((b) => b.ready <= s.day).length ?? 0)),
  C('gatekeeper', 'globe', 3, (s, p) => straitsOf(s, p).length),
  T('nightwatch', 'shield', (s) => counter(s, 'coups') >= 1),
  T('kingmaker', 'inf', (s) => counter(s, 'upsets') >= 1),
  T('schemer', 'inf', (s) => counter(s, 'schemes') >= 1),
  T('pioneer', 'rocket', (s) => counter(s, 'firsts') >= 1),
  T('lander', 'rocket', (s) => s.space?.won[3] === 1),
  C('elected', 'star', 3, (s) => counter(s, 'elections')),
  C('peacemaker', 'handshake', 3, (s) => counter(s, 'mediated')),
  C('seawolf', 'anchor', 3, (s) => counter(s, 'convoys')),
  T('rescuer', 'eye', (s) => counter(s, 'raids') >= 1),
  T('broker', 'trade', (s) => counter(s, 'bubbles') >= 1),
  C('saviour', 'building', 3, (s) => counter(s, 'saved')),
  C('friend', 'handshake', 3, (s, p) => alliesOf(s, p).length),
  T('overlord', 'crown', (s, p) => vassalsOf(s, p).length >= 1),
  C('emperor', 'crown', 5, (s, p) => vassalsOf(s, p).length),
  T('beloved', 'heart', (s, p) => (n(s, p).stab ?? 60) >= 90),
  C('survivor', 'heart', 10, (s, p) => (n(s, p).alive ? Math.floor(s.day / 365) : 0)),
  C('oldEmpire', 'heart', 25, (s, p) => (n(s, p).alive ? Math.floor(s.day / 365) : 0)),
  C('admiral', 'ship', 5, (s, p) => (s.stats[p].kinds?.fleet ?? 0)),
  C('tanks', 'tank', 5, (s, p) => (s.stats[p].kinds?.tank ?? 0)),
  C('ace', 'plane', 10, (s) => counter(s, 'air')),
  C('rocketeer', 'rocket', 5, (s) => counter(s, 'missile')),
  C('spymaster', 'eye', 5, (s) => counter(s, 'spy')),
  C('diplomat', 'globe', 3, (s) => counter(s, 'votes')),
  C('bazaar', 'star', 3, (s, p) => (s.bazaar?.arts ?? []).filter((a) => s.owner[a.cell] === p).length),
  C('artthief', 'star', 1, (s) => counter(s, 'bazaarLoot')),
  C('stormaid', 'star', 3, (s) => counter(s, 'stormAid')),
  C('turned', 'swords', 1, (s) => counter(s, 'turned')),
  C('gaveback', 'heart', 1, (s) => counter(s, 'gaveback')),
  C('regained', 'flag', 1, (s) => counter(s, 'regained')),
  C('tide', 'medal', 1, (s) => counter(s, 'tide')),
  C('nap', 'medal', 1, (s) => counter(s, 'nap')),
  C('phoenix', 'star', 1, (s) => counter(s, 'phoenix')),
  C('fence', 'shield', 1, (s) => counter(s, 'fence')),
  C('promises', 'heart', 3, (s) => counter(s, 'promises')),
  C('hills', 'shield', 1, (s) => counter(s, 'hills')),
  C('ambush', 'shield', 3, (s) => counter(s, 'ambush')),
  C('sneak', 'shield', 1, (s) => counter(s, 'sneak')),
  C('relief', 'shield', 1, (s) => counter(s, 'relief')),
  C('meteor', 'star', 1, (s) => counter(s, 'meteor')),
  C('pirate', 'star', 1, (s) => counter(s, 'pirateWon')),
  C('grummel', 'star', 1, (s) => counter(s, 'grumPal')),
  C('oracle', 'star', 2, (s) => counter(s, 'oracleCups')),
  C('machinist', 'star', 3, (s) => counter(s, 'gears')),
  C('mixer', 'star', 5, (s) => s.ideas?.found?.length ?? 0),
  T('general', 'medal', (s, p) => s.armies.some((a) => a.owner === p && a.gen && a.gen.xp >= 400)),
  C('missions', 'medal', 15, (s) => (s.missionsDone ?? 0)),
  T('rich', 'coins', (s, p) => n(s, p).treasury >= s.stats[p].income * 365 && s.day > 365),
  T('pacifist', 'heart', (s) => s.day >= 3650 && counter(s, 'cells') === 0),
];
export type AchievementId = string;
/** Im Exil gibt es keine Orden für Handel oder volle Kassen: Erst muss das Land zurück sein. */
export function earned(s: GameState): string[] {
  const p = s.player;
  if (p < 0 || !s.countries[p].alive) return [];
  const met = ACHIEVEMENTS.filter((a) => a.test(s, p)).map((a) => a.id);
  if (!s.given) return met;
  s.given = s.given.filter((id) => met.includes(id)); // einmal verloren und selbst zurückgeholt zählt wieder
  return met.filter((id) => !s.given!.includes(id));
}
/** Zu Beginn oder nach der Übernahme eines Landes: Was es schon hat, ist nicht dein Verdienst. */
export function markGiven(s: GameState): void {
  delete s.given;
  const met = earned(s);
  if (met.length) s.given = met;
}
