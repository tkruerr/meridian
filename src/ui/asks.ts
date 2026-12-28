// Fragen an den Spieler: Was eine Entscheidung ist, hält die Zeit an. Was nur Spaß macht, liegt als Einladung bereit.
// Und nichts läuft ab, bevor der Spieler es sehen konnte.

import type { GameState } from '../sim';

/** Kleine Abenteuer und Nebensachen: Sie schlagen sich nicht von selbst auf, wer mag, tippt sie an. */
export const INVITES: ReadonlySet<string> = new Set(('radio conga maze pong mosaic gridlock paddock orchard anagram roof golf rope canteen geese soapbox fireworks suitcase marbles atlas passes angling tug parcel tower shadow zodiac cake magic capsule dive movie incog prank pet dark barter loaf circus sheep bike morse seek dud snowball praline penpal heist pancake junction fair cave cargo soda gourd egg curl span still floe four quiz raft glyph veil coin sweep quest lamp sock dog cogs boat coon shred museum balloon lion tvduel guest rat fake band blaze outage feast kick cipher mole ' +
  'lander train crane photo town salvo crest luck worldgames bazaar bazaarBid oracle gears mix stars joust dragon alien broker clock baron judge gazette thief voyage fini ladder pirate pirateWon meteor meteorWon grum lore mate').split(' '));

/** Diese Karten begleiten etwas, das über Wochen läuft: Stünde die Zeit, ginge es nicht weiter. */
export const RUNNING = /^(campaign|finale|plot)$/;

/** Hat die Karte einen Knopf, der wirklich eine Antwort ist? Sonst hielte sie die Zeit ohne Ausweg an. */
export function answerable(html: string): boolean {
  for (const m of html.matchAll(/<button\b([^>]*)>/g)) if (!/\sdisabled\b/.test(m[1]) && (/\sdata-cmd=/.test(m[1]) || /\sdata-a="(?!help"|win"|pick"|goCell"|look")/.test(m[1]))) return true;
  return false;
}

type Limit = { until?: number };
/** Wo die Frist einer Karte im Spielstand steht. undefined: Sie hat keine oder sie lässt sich nicht verschieben. */
export function limitOf(s: GameState, id: string): Limit | undefined {
  const kind = id.split(':')[0], has = (x: unknown): Limit | undefined => (x && typeof (x as Limit).until === 'number' ? (x as Limit) : undefined);
  switch (kind) {
    case 'demand': return has(s.factions?.demand);
    case 'stormHelp': return has(s.storm?.need);
    case 'firm': return has(s.firmAsk);
    case 'mediate': return has(s.talks);
    case 'fallen': return has(s.legend?.lost);
    case 'lost': return has(s.vote?.lost);
    case 'splcut': return has(s.spoils?.cut);
    case 'ultimatum': return has(s.ultimata?.find((u) => u.to === s.player));
    // Hier hängt am Tag mehr als die Karte: ein Sturm zieht, ein Bündnis läuft, die Weltordnung entscheidet sich
    case 'storm': case 'meteor': case 'meteorMeet': case 'pirate': case 'bazaar': case 'bazaarBid': case 'finale': case 'feud': case 'jab': case 'coup': case 'coupNight': case 'space': case 'race': case 'clash': case 'peril': case 'dragon': case 'joust': case 'offer': return undefined;
    default: return has((s as unknown as Record<string, unknown>)[kind]);
  }
}

export const GRACE = 2; // so viele Tage bleiben einer Frage mindestens, die noch niemand sehen konnte
/** Schiebt die Frist hinaus, solange die Karte noch nicht zu sehen war. */
export function keepOpen(s: GameState, id: string): boolean {
  const x = limitOf(s, id);
  if (!x || x.until! >= s.day + GRACE) return false;
  x.until = s.day + GRACE;
  return true;
}

/** Ruhe nach einer Entscheidung in echter Zeit, je nach Wunsch selten, normal, oft: Bei hohem Tempo vergeht ein Monat in drei Sekunden. */
export const CALM_MS = [15_000, 8_000, 4_000] as const;
export const INVITE_MS = 30_000; // so lange liegt eine Einladung mindestens sichtbar da
