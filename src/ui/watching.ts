// Nach der Niederlage nur noch zuschauen: Was dem Spieler gehörte oder auf ihn wartete, gibt es ohne ihn nicht mehr.

import type { GameState } from '../sim';

const OWN = ['road', 'beach', 'polar', 'frost', 'stray', 'hearts', 'feud', 'proxy', 'scheme', 'mate', 'deputy', 'firms', 'firmAsk', 'vote', 'talks', 'legend', 'need', 'plot',
  'finale', 'clash', 'summit', 'speech', 'guest', 'mole', 'finds', 'drill', 'chance', 'capture', 'peril', 'squeeze', 'bubble', 'captives', 'wedge', 'convoy', 'feast', 'band',
  'blaze', 'outage', 'kick', 'cipher', 'forge', 'pinch', 'opening', 'dilemma', 'exile', 'missions', 'woo', 'side', 'leagueAsk', 'yieldAsk', 'pleaAsk', 'ambition', 'ambitionOffer',
  'aftermath', 'waraims', 'showdown', 'space', 'ferry', 'ring', 'agent', 'bases', 'walls'] as const satisfies readonly (keyof GameState)[];

/** Macht aus der Partie eine Welt ohne Spieler. */
export function watchOnly(s: GameState): void {
  s.player = -1;
  for (const k of OWN) delete s[k];
}
