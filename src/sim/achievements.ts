// Erfolge: reine Abfragen auf den Spielstand; welche erreicht sind, merkt sich die Oberfläche über alle Spiele hinweg.

import { counter } from './counters';
import { alliesOf, vassalsOf } from './diplomacy';
import { straitsOf } from './strait';
import { pactsOf } from './trade';
import type { GameState } from './types';

const T = (id: string, icon: string, test: (s: GameState, p: number) => boolean) => ({ id, icon, test });
const n = (s: GameState, p: number) => s.countries[p];
export const ACHIEVEMENTS = [
  T('firstBlood', 'swords', (s) => counter(s, 'battles') >= 1),
  T('veteran', 'swords', (s) => counter(s, 'battles') >= 25),
  T('warlord', 'swords', (s) => counter(s, 'battles') >= 100),
  T('conqueror', 'flag', (s) => counter(s, 'cells') >= 100),
  T('empire', 'flag', (s) => counter(s, 'cells') >= 1000),
  T('pocket', 'swords', (s) => counter(s, 'pockets') >= 1),
  T('hannibal', 'swords', (s) => counter(s, 'pockets') >= 10),
  T('strategist', 'medal', (s) => counter(s, 'ops') >= 25),
  T('dictate', 'handshake', (s) => counter(s, 'treaties') >= 1),
  T('ultimatum', 'globe', (s) => counter(s, 'ultimata') >= 3),
  T('visionary', 'star', (s) => counter(s, 'ambitions') >= 1),
  T('legend', 'star', (s) => counter(s, 'ambitions') >= 4),
  T('cityTaker', 'building', (s) => counter(s, 'cities') >= 10),
  T('builder', 'building', (s) => counter(s, 'built') >= 5),
  T('architect', 'building', (s) => counter(s, 'built') >= 30),
  T('scholar', 'flask', (s, p) => (n(s, p).techs?.length ?? 0) >= 10),
  T('genius', 'flask', (s, p) => (n(s, p).techs?.length ?? 0) >= 20),
  T('allTech', 'flask', (s, p) => (n(s, p).techs?.length ?? 0) >= 32),
  T('wonder', 'star', (s, p) => (n(s, p).wonders?.length ?? 0) >= 1),
  T('wonders', 'star', (s, p) => (n(s, p).wonders?.length ?? 0) >= 3),
  T('moon', 'rocket', (s, p) => s.spaceWinner === p),
  T('trader', 'trade', (s, p) => pactsOf(s, p).length >= 3),
  T('merchant', 'trade', (s, p) => (s.stats[p].tradeIncome ?? 0) >= s.stats[p].income * 0.12 && s.day > 30),
  T('squeeze', 'trade', (s) => counter(s, 'squeezes') >= 1),
  T('tycoon', 'trade', (s) => counter(s, 'squeezes') >= 4),
  T('splitter', 'globe', (s) => counter(s, 'wedges') >= 3),
  T('engineer', 'gear', (s) => Object.keys(s.designs ?? {}).length >= 3),
  T('mogul', 'building', (s) => counter(s, 'firms') >= 1),
  T('rampart', 'medal', (s) => counter(s, 'wall') >= 30000),
  T('silkroad', 'trade', (s) => counter(s, 'roadLen') >= 5),
  T('beachhead', 'ship', (s) => counter(s, 'beaches') >= 1),
  T('founder', 'building', (s) => counter(s, 'founded') >= 1),
  T('frost', 'shield', (s) => counter(s, 'frost') >= 1),
  T('giant', 'swords', (s) => counter(s, 'ring') >= 1),
  T('southpole', 'flag', (s) => counter(s, 'polar') >= 1),
  T('thirdway', 'star', (s) => counter(s, 'thirds') >= 5),
  T('outposts', 'flag', (s) => (s.bases?.filter((b) => b.ready <= s.day).length ?? 0) >= 3),
  T('gatekeeper', 'globe', (s, p) => straitsOf(s, p).length >= 3),
  T('schemer', 'inf', (s) => counter(s, 'schemes') >= 1),
  T('pioneer', 'rocket', (s) => counter(s, 'firsts') >= 1),
  T('lander', 'rocket', (s) => s.space?.won[3] === 1),
  T('elected', 'star', (s) => counter(s, 'elections') >= 3),
  T('peacemaker', 'handshake', (s) => counter(s, 'mediated') >= 3),
  T('seawolf', 'anchor', (s) => counter(s, 'convoys') >= 3),
  T('rescuer', 'eye', (s) => counter(s, 'raids') >= 1),
  T('broker', 'trade', (s) => counter(s, 'bubbles') >= 1),
  T('saviour', 'building', (s) => counter(s, 'saved') >= 3),
  T('friend', 'handshake', (s, p) => alliesOf(s, p).length >= 3),
  T('overlord', 'crown', (s, p) => vassalsOf(s, p).length >= 1),
  T('emperor', 'crown', (s, p) => vassalsOf(s, p).length >= 5),
  T('beloved', 'heart', (s, p) => (n(s, p).stab ?? 60) >= 90),
  T('survivor', 'heart', (s, p) => s.day >= 3650 && n(s, p).alive),
  T('oldEmpire', 'heart', (s, p) => s.day >= 9125 && n(s, p).alive),
  T('admiral', 'ship', (s, p) => (s.stats[p].kinds?.fleet ?? 0) >= 5),
  T('tanks', 'tank', (s, p) => (s.stats[p].kinds?.tank ?? 0) >= 5),
  T('ace', 'plane', (s) => counter(s, 'air') >= 10),
  T('rocketeer', 'rocket', (s) => counter(s, 'missile') >= 5),
  T('spymaster', 'eye', (s) => counter(s, 'spy') >= 5),
  T('diplomat', 'globe', (s) => counter(s, 'votes') >= 3),
  T('general', 'medal', (s, p) => s.armies.some((a) => a.owner === p && a.gen && a.gen.xp >= 400)),
  T('missions', 'medal', (s) => (s.missionsDone ?? 0) >= 15),
  T('rich', 'coins', (s, p) => n(s, p).treasury >= s.stats[p].income * 365 && s.day > 365),
  T('pacifist', 'heart', (s) => s.day >= 3650 && counter(s, 'cells') === 0),
] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];
export function earned(s: GameState): string[] {
  const p = s.player;
  return p < 0 ? [] : ACHIEVEMENTS.filter((a) => a.test(s, p)).map((a) => a.id);
}
