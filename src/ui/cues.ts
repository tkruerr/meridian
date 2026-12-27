// Welcher Klang zu einem Befehl gehört: Bauen hämmert, Forschen blättert, Bezahlen klimpert,
// und beim Marschbefehl hört man, wer loszieht.
import type { Command } from '../sim/actions';
import type { UnitKind } from '../sim/types';
import type { Sfx } from './audio';
import { touchUI } from './touchwords';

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

/** Wie das Handy dabei bebt (Millisekunden an, aus, an …). Nur bei Großem, sonst stumpft es ab. */
export const BUZZ: Partial<Record<Sfx, number[]>> = { war: [90, 60, 160], alarm: [70, 50, 70], loss: [60], triumph: [30, 40, 30, 40, 80], deny: [25] };
const BUZZ_GAP = 1500; // bei zehnfachem Tempo sonst Dauerbrummen
let buzzOn = (() => { try { return localStorage.getItem('meridian.buzz') !== '0'; } catch { return true; } })(), lastBuzz = -BUZZ_GAP;
export const canBuzz = (): boolean => typeof navigator !== 'undefined' && 'vibrate' in navigator && touchUI();
export const buzzes = (): boolean => buzzOn;
export function setBuzz(on: boolean): void { buzzOn = on; try { localStorage.setItem('meridian.buzz', on ? '1' : '0'); } catch { /* egal */ } if (on) buzz('deny', Infinity); }
/** true: Es hat gebebt. */
export function buzz(snd: Sfx, now = performance.now()): boolean {
  const p = BUZZ[snd];
  if (!p || !buzzOn || now - lastBuzz < BUZZ_GAP || !canBuzz()) return false;
  if (now !== Infinity) lastBuzz = now;
  navigator.vibrate(p);
  return true;
}
