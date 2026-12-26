// Nach der Niederlage nur noch zuschauen: Was dem Spieler gehörte oder auf ihn wartete, gibt es ohne ihn nicht mehr.

import type { GameState } from '../sim';

const OWN = ['road', 'beach', 'polar', 'frost', 'stray', 'hearts', 'feud', 'proxy', 'scheme', 'mate', 'deputy', 'firms', 'firmAsk', 'vote', 'talks', 'legend', 'need', 'plot',
  'finale', 'clash', 'summit', 'speech', 'guest', 'mole', 'finds', 'drill', 'chance', 'capture', 'peril', 'squeeze', 'bubble', 'captives', 'wedge', 'convoy', 'feast', 'band',
  'blaze', 'outage', 'kick', 'cipher', 'forge', 'pinch', 'opening', 'dilemma', 'exile', 'missions', 'woo', 'side', 'leagueAsk', 'yieldAsk', 'pleaAsk', 'ambition', 'ambitionOffer',
  'aftermath', 'waraims', 'showdown', 'space', 'ferry', 'ring', 'agent', 'bases', 'walls',
  'crane', 'train', 'balloon', 'photo', 'crest', 'lion', 'lander', 'rat', 'fake', 'museum', 'town', 'salvo', 'shred', 'coon', 'boat', 'cogs', 'dog', 'sock', 'lamp', 'quest', 'sweep'] as const satisfies readonly (keyof GameState)[];

// Was ein neuer Spieler nicht vom alten übernimmt: Regierung, Ruf, Kampagne, Zähler und Chronik
const PAST = ['keeps', 'tales', 'crests', 'cabinet', 'factions', 'nation', 'fame', 'year', 'designs', 'saga', 'counters', 'history', 'chronicle', 'holdDays', 'voteMark', 'mandate', 'delayed', 'coal', 'ban', 'loans', 'loanBan',
  'muster', 'standing', 'hush', 'missionsDone', 'lastMission', 'missionSwap', 'mail', 'guests', 'reels', 'needFx', 'proxyArms', 'feudGuard', 'drillAwe', 'cipherFx', 'saved', 'cleared', 'slump', 'pax',
  'guardUntil', 'squeezed', 'convoySide', 'exiles', 'transit', 'orders'] as const satisfies readonly (keyof GameState)[];

/** Macht aus der Partie eine Welt ohne Spieler. */
export function watchOnly(s: GameState): void {
  s.player = -1;
  for (const k of OWN) delete s[k];
}

/** Aus dem Zuschauen heraus ein Land übernehmen, wie es gerade dasteht. */
export function takeOver(s: GameState, c: number): boolean {
  if (s.player >= 0 || !s.countries[c]?.alive) return false;
  for (const k of [...OWN, ...PAST]) delete s[k];
  if (s.settings.victory.type === 'campaign') delete s.settings.asks; // die Kampagne hatte die Fragen abgestellt
  s.settings.victory = { type: 'endless' };
  s.result = null; s.prosperityDays = 0;
  s.player = c;
  s.history = [s.day, s.stats[c].cells, Math.round(s.stats[c].income * 100), Math.round(s.stats[c].armyStrength / 1000)];
  return true;
}
