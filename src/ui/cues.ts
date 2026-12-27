// Welcher Klang zu einem Befehl gehört: Bauen hämmert, Forschen blättert, Bezahlen klimpert,
// und beim Marschbefehl hört man, wer loszieht.
import type { Command } from '../sim/actions';
import type { UnitKind } from '../sim/types';
import type { Sfx } from './audio';

/** paid: Der Befehl hat Gold gekostet. */
export function cueFor(cmd: Pick<Command, 't'>, paid: boolean): Sfx {
  switch (cmd.t) {
    case 'city': case 'build': case 'wonder': return 'build';
    case 'research': return 'study';
    default: return paid ? 'coins' : 'click';
  }
}

/** Die häufigste Gattung gibt den Ton an; Infanterie, Gebirgsjäger und Geschütze marschieren. */
export function marchCue(kinds: (UnitKind | undefined)[]): Sfx {
  const n = (k: UnitKind) => kinds.filter((x) => x === k).length, tank = n('tank'), fleet = n('fleet'), foot = kinds.length - tank - fleet;
  return fleet > foot && fleet >= tank ? 'horn' : tank > foot ? 'engine' : 'march';
}
