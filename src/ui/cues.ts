// Welcher Klang zu einem Befehl gehört: Bauen hämmert, Forschen blättert, Bezahlen klimpert,
// und beim Marschbefehl hört man, wer loszieht.
import type { Command } from '../sim/actions';
import type { GameEvent, UnitKind } from '../sim/types';
import type { Sfx } from './audio';
import { touchUI } from './touchwords';

/** paid: Der Befehl hat Gold gekostet. */
export function cueFor(cmd: Pick<Command, 't'>, paid: boolean): Sfx {
  switch (cmd.t) {
    case 'city': case 'build': case 'wonder': case 'weapon': case 'forge': return 'build';
    case 'research': return 'study';
    case 'spy': case 'op': case 'scheme': case 'cabal': return 'whisper';
    case 'pact': case 'deal': case 'proposeAlliance': case 'guarantee': case 'league': case 'nap': return 'seal';
    case 'ultimatum': case 'demand': case 'motion': case 'mail': return 'paper';
    case 'muster': case 'rally': case 'draft': return 'recruit';
    case 'merge': case 'split': return 'march';
    case 'general': case 'promote': return 'sting';
    default: return paid ? 'coins' : 'click';
  }
}

/** Statt des immer gleichen Glöckchens klingt eine Nachricht nach ihrem Thema. */
const TOPIC: Partial<Record<GameEvent['type'], Sfx>> = {
  agent: 'whisper', scheme: 'whisper', captive: 'whisper', cabal: 'whisper', mole: 'whisper', cipher: 'whisper', proxy: 'whisper', plot: 'whisper', thief: 'whisper',
  mail: 'paper', gazette: 'paper', motion: 'paper', vote: 'paper', cabinet: 'paper', saga: 'paper', demand: 'paper',
  talks: 'seal', nap: 'seal', summit: 'seal', squeeze: 'seal', broker: 'seal', firm: 'seal',
  convoy: 'shipbell', ferry: 'shipbell', strait: 'shipbell', voyage: 'shipbell', pirate: 'shipbell', beach: 'shipbell',
  space: 'signal', meteor: 'signal', alien: 'signal', cold: 'signal', tech: 'signal',
  cityBuilt: 'build', mine: 'build', wall: 'build', found: 'build',
};
/** snd: was sonst erklänge. Manches blieb bisher stumm, obwohl eine Karte oder Meldung erscheint. */
export function topicCue(e: GameEvent, snd: Sfx | null, p: number): Sfx | null {
  if (snd === 'notify') return TOPIC[e.type] ?? snd;
  if (snd || p < 0) return snd;
  switch (e.type) {
    case 'dilemma': return 'paper';
    case 'year': return 'bells';
    case 'allianceBroken': return e.by !== p && (e.a === p || e.b === p) ? 'loss' : null;
    case 'allianceRejected': case 'peaceRejected': return e.from === p ? 'deny' : null;
    case 'league': return e.country === p || e.by === p ? (e.phase === 'leave' || e.phase === 'end' ? 'loss' : 'seal') : null;
    case 'rival': return e.to === p ? (e.on ? 'alarm' : 'peace') : null;
    case 'revoltQuelled': return e.from === p ? 'peace' : null;
    case 'reparations': return e.to === p ? 'coins' : null;
    default: return null;
  }
}

const kinds = (l: string) => new Set(l.split(' '));
/** Hier schaut niemand zu, also klatscht und buht auch niemand. */
const ALONE = kinds('cipher safe atlas lander lead suitcase glyph coin veil sneak flee zodiac scent lamp morse coon shred heist dud quest cogs outage marbles prank radio rat seek cave hunt photo lion fake floe boat angling climb salvo lanes junction capsule album dive caper cell plot drake tick');
const WATER = kinds('dive raft boat floe angling'), STOVE = kinds('pancake canteen feast cake loaf praline'), WHISTLE = kinds('kick race bike train junction snowball');
/** Klang einer Einstellung im Film: Zwischenerfolge bekommen eine kurze Tonfolge statt langem Jubel, und Wasser, Herd und Sportplatz klingen nach sich selbst. short: gleich geht es weiter. */
export function filmCue(kind: string, snd: Sfx, short: boolean): Sfx {
  if (snd === 'cheer') return short ? 'sting' : ALONE.has(kind) ? 'aha' : snd;
  if (snd === 'boo' && ALONE.has(kind)) return 'womp';
  if (snd === 'move') return WATER.has(kind) ? 'splash' : STOVE.has(kind) ? 'sizzle' : snd;
  if (snd === 'notify') return WHISTLE.has(kind) ? 'whistle' : snd;
  return snd;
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
