// Einführung zum Mitmachen: Ein Berater nennt immer nur einen Handgriff, die passende Stelle leuchtet, und wer ihn ausführt, kommt weiter.

import { artHtml } from './art';
import { castHtml, type CastId } from './cast';
import { t } from './i18n';

/** Reihenfolge der Schritte. Ab „pause“ steht die Zeit, damit beim Lernen nichts dazwischenkommt. */
export const COACH_STEPS = ['army', 'move', 'play', 'pause', 'research', 'city', 'land', 'end'] as const;
export type CoachStep = (typeof COACH_STEPS)[number];
/** Was der Spieler gerade tut: gewählte eigene Armeen, Tempo, fremdes Land gewählt, zuletzt gelungene Befehle. */
export interface CoachView { armies: number; speed: number; foreign: boolean; did: ReadonlySet<string>; /** Kleinststaat: kein Platz für einen Marsch */ tiny?: boolean; /** Land ohne Armee */ bare?: boolean }

const DONE: Record<CoachStep, (v: CoachView) => boolean> = {
  army: (v) => v.armies > 0, move: (v) => v.did.has('move'), play: (v) => v.speed > 0, pause: (v) => v.speed === 0,
  research: (v) => v.did.has('research'), city: (v) => v.did.has('city'), land: (v) => v.foreign, end: () => false,
};
/** Nächster offener Schritt ab `at`. Höchstens einer auf einmal, damit jeder Erfolg zu sehen ist.
 *  Ohne gewählte Armee lässt sich nichts befehlen: Wer sie wieder abwählt, wählt erst noch einmal.
 *  Wo es nichts zu befehlen gibt oder keinen Platz zum Marschieren, geht es gleich mit der Zeit weiter. */
export const coachNext = (at: number, v: CoachView): number => (COACH_STEPS[at] === 'army' && (v.bare || (v.tiny && v.armies > 0)) ? at + 2 : DONE[COACH_STEPS[at]]?.(v) ? at + 1 : COACH_STEPS[at] === 'move' && !v.armies ? at - 1 : at);
/** Wohin „Überspringen“ führt: ohne Armee kein Befehl, ohne Start gibt es nichts anzuhalten. */
export const coachSkip = (at: number): number => at + (COACH_STEPS[at] === 'army' || COACH_STEPS[at] === 'play' ? 2 : 1);

/** Wer die Zeit einfach laufen lässt, soll nicht ein Jahr lang vor demselben Schritt stehen, während alle Karten warten.
 *  Nach ein paar Tagen geht es vom Marschieren zum Anhalten weiter, später tritt der Berater ganz zurück (-1). */
export const coachDrift = (at: number, ran: number): number => (at < COACH_STEPS.indexOf('play') && ran >= 12 ? COACH_STEPS.indexOf('pause') : COACH_STEPS[at] !== 'end' && ran >= 45 ? -1 : at);

const WHO: Record<CoachStep, CastId> = { army: 'otto', move: 'otto', play: 'otto', pause: 'otto', research: 'mara', city: 'mara', land: 'emil', end: 'emil' };
/** Unter so vielen Kartenfeldern findet niemand „eine andere Stelle in deinem Land“. */
export const COACH_ROOM = 6;
/** Schritte, bei denen ein Knopf an die richtige Stelle führt: auf der Karte oder ins passende Fenster. */
const SHOW = new Set<CoachStep>(['army', 'move', 'research', 'city', 'land']);
/** Wege nach der Einführung: Bild und Thema der Spielhilfe. */
export const COACH_WAYS = [['factory', 'cities'], ['summit', 'friends'], ['tank', 'war']] as const;

export interface CoachCtx { at: number; fresh: boolean; done: boolean; lost?: boolean; /** „Zeig es mir“ war schon dran: jetzt bietet der Berater an, es selbst zu machen */ shown?: boolean; name: string; touch: boolean; esc(v: unknown): string; icon(n: string): string; topic(id: string): number }
export function coachHtml(c: CoachCtx): string {
  const { esc } = c, id = COACH_STEPS[c.at], n = COACH_STEPS.length - 1, end = id === 'end';
  const say = c.lost && id === 'move' ? 'co_lost' : c.touch && ['army', 'move', 'play', 'pause', 'research'].includes(id) ? `co_${id}T` : `co_${id}`;
  const dots = `<span class="dots" role="img" aria-label="${esc(t('co_of', { v: Math.min(c.at + 1, n), t: n }))}">${COACH_STEPS.slice(0, n).map((_, i) => `<i class="${i < c.at ? 'on' : i === c.at ? 'now' : ''}"></i>`).join('')}</span>`;
  const ways = end ? `<div class="ways3">${COACH_WAYS.map(([art, topic], i) => `<button data-a="help" data-v="${c.topic(topic)}">${artHtml(art)}<span>${esc(t('co_way' + i))}</span></button>`).join('')}</div>` : '';
  const row = end ? `<button data-a="coachEnd" aria-pressed="true">${c.icon('Play')}${esc(t('co_go'))}</button>`
    : `${SHOW.has(id) && c.shown ? `<button data-a="coachDo" aria-pressed="true">${c.icon('Hand')}${esc(t('co_do'))}</button>` : SHOW.has(id) ? `<button data-a="coachShow">${c.icon('MapPin')}${esc(t('co_show'))}</button>` : ''}<button class="link" data-a="coachSkip">${esc(t('co_skip'))}</button><button class="link" data-a="coachEnd">${esc(t('co_quit'))}</button>`;
  return `<section class="coach${c.fresh ? ' new' : ''}" role="note" aria-live="polite"><div class="say">${castHtml(WHO[id])}<div><small>${c.at && c.done ? `<em>${esc(t('co_ok'))}</em>` : esc(t('co_title'))}${dots}</small><h2>${esc(t(`co_${id}_h`, { name: c.name }))}</h2><p>${esc(t(say))}</p></div></div>${ways}<div class="row">${row}</div></section>`;
}
