// Wendepunkte als Kurzfilm in zwei Einstellungen: erst was man sieht, dann was es bedeutet. Hier steht nur, welches Ereignis
// welche Bilder und Texte bekommt; abgespielt wird es von shortFilm (films.ts).

import type { GameEvent } from '../sim';
import type { Beat } from './cinema';
import type { Shot } from './filmset';
import { t } from './i18n';

/** Bausteine aus films.ts: `ours` heißt eigene Großstadt; dazu Verhandlungstisch, Abreise, Weltkugel, Rednerpult. */
export interface Stage { p: number; name: (c: number) => string; city: (i: number) => string; ours: (i: number) => boolean; fmt: (v: number) => string; deal: (host: number, guest: number) => Shot; leave: (c: number) => Shot; globe: (from: number, to: number) => Shot; stand: (c: number) => Shot; /** Bild zum Augenblick (hourart.ts, turnart.ts) */ hour: (id: string, other?: number) => Shot; /** Großes Bild (grandart.ts) */ grand: (id: string, foe?: number) => Shot; /** Nachrichtenbild (posterart.ts) */ poster: (kind: string) => Shot; /** Erste Einstellung, passend zum Satz (openart.ts) */ open: (id: string, other?: number) => Shot; /** Extrablatt mit Schlagzeile und Foto */ extra: (head: string, of: Shot) => Shot }
/** Ab so vielen Soldaten ist ein Kessel einen Film wert. */
export const POCKET_FILM = 5000;

export function turnOf(o: Stage, e: GameEvent): { key: string; n?: Record<string, string>; one: Shot; two: Shot; sound: Beat['sound']; first?: Beat['sound'] } | null {
  const { p, name } = o;
  switch (e.type) {
    case 'allianceBroken': { if ((e.a !== p && e.b !== p) || e.by === p) return null; const c = e.a === p ? e.b : e.a; return { key: 'ally', n: { c: name(c) }, one: o.leave(c), two: o.globe(c, p), sound: 'loss' }; }
    case 'independence':
      if (e.overlord === p) return { key: 'gone', n: { c: name(e.vassal) }, one: o.open('urn', e.vassal), two: o.hour('gone', e.vassal), sound: 'loss' };
      return e.vassal === p ? { key: 'free', n: { c: name(e.overlord) }, one: o.open('coats'), two: o.hour('free'), sound: 'triumph', first: 'flash' } : null;
    case 'annexed': return e.overlord === p ? { key: 'annex', n: { c: name(e.vassal) }, one: o.deal(p, e.vassal), two: o.stand(p), sound: 'triumph', first: 'flash' } : null;
    case 'talks': return e.how === 'done' ? { key: 'talks', n: { a: name(e.a), b: name(e.b) }, one: o.deal(e.a, e.b), two: o.hour('truce', e.b), sound: 'cheer', first: 'flash' } : null;
    case 'wedge': {
      const n = { c: name(e.foe), h: name(e.lead) };
      return e.how === 'out' ? { key: 'wedge', n, one: o.open('quarrel', e.foe), two: o.hour('wedge', e.foe), sound: 'cheer', first: 'alarm' } : e.how === 'fail' && e.by === 'rumor' ? { key: 'wedgeFail', n, one: o.extra(t('tw_wedgeFail_t'), o.poster('split')), two: o.globe(e.foe, p), sound: 'loss', first: 'flash' } : null;
    }
    case 'convoy': {
      const n = { c: name(e.foe), g: o.fmt(e.gold ?? 0) };
      return e.how === 'lost' ? { key: 'cvLost', n, one: o.grand('lightsout'), two: o.hour('raft'), sound: 'loss', first: 'battle' } : e.how === 'fought' || e.how === 'trap' || e.how === 'caught' ? { key: { fought: 'cvFought', trap: 'cvTrap', caught: 'cvCaught' }[e.how], n, one: o.grand(e.how === 'trap' ? 'hollow' : 'ready', e.foe), two: e.how === 'trap' ? o.hour('trap') : o.hour('loot'), sound: 'triumph', first: 'battle' } : null;
    }
    case 'squeeze': return e.how === 'won' || e.how === 'fail' ? { key: e.how === 'won' ? 'sqWon' : 'sqFail', n: { c: name(e.foe) }, one: e.how === 'won' ? o.open('shelves', e.foe) : o.open('stock'), two: e.how === 'won' ? o.hour('yield') : o.poster('crash'), sound: e.how === 'won' ? 'cheer' : 'loss' } : null;
    case 'agent': return e.how === 'freed' || e.how === 'failed' ? { key: e.how === 'freed' ? 'agFree' : 'agFail', n: { n: e.name, c: name(e.by) }, one: e.how === 'freed' ? o.open('van') : o.open('key'), two: e.how === 'freed' ? o.hour('soup') : o.hour('bars'), sound: e.how === 'freed' ? 'cheer' : 'loss', first: 'alarm' } : null;
    case 'space':
      if (e.how === 'burst' || e.how === 'wreck') return { key: 'spBurst', one: o.grand('count'), two: o.hour('fizzle'), sound: 'loss', first: 'jet' };
      return e.how === 'foeFirst' && e.by !== undefined ? { key: 'spFoe', n: { c: name(e.by) }, one: o.open('star'), two: o.stand(e.by), sound: 'loss' } : null;
    case 'mate': return e.how === 'join' ? { key: 'mate', n: { h: name(e.c), c: name(e.foe) }, one: o.deal(p, e.c), two: o.hour('pals', e.c), sound: 'war', first: 'flash' } : null;
    case 'pocket': {
      if (e.by < 0 || e.men < POCKET_FILM) return null;
      const n = { v: o.fmt(e.men), c: name(e.by === p ? e.owner : e.by) };
      return e.by === p ? { key: 'pocket', n, one: o.grand('pocket1', e.owner), two: o.grand('pocket2', e.owner), sound: 'triumph', first: 'battle' } : e.owner === p ? { key: 'pocketUs', n, one: o.grand('cutoff'), two: o.hour('sealed'), sound: 'loss', first: 'battle' } : null;
    }
    case 'warAim': return e.how === 'won' ? { key: 'aim', n: { c: name(e.foe), w: t('was_' + e.id) }, one: o.open('needle'), two: o.hour('pin'), sound: 'triumph' } : null;
    case 'wonderLost': return e.country === p ? { key: 'wonder', n: { c: name(e.by), w: t('wo_' + e.wonder) }, one: o.extra(t('tw_wonder_t', { w: t('wo_' + e.wonder) }), o.stand(e.by)), two: o.stand(e.by), sound: 'loss', first: 'flash' } : null;
    case 'hearts': return e.how === 'join' ? { key: 'hearts', n: { c: name(e.foe), city: e.city < 0 ? t('tw_border') : o.city(e.city) }, one: o.open('count'), two: o.hour('choose'), sound: 'triumph', first: 'flash' } : null;
    case 'cityTaken': {
      if (!o.ours(e.city)) return null;
      const n = { city: o.city(e.city), c: name(e.from === p ? e.by : e.from) };
      return e.from === p ? { key: 'cityLost', n, one: o.open('trek'), two: o.hour('leave', e.by), sound: 'loss', first: 'battle' } : e.by === p ? { key: 'cityBack', n, one: o.open('shutters'), two: o.hour('home'), sound: 'triumph', first: 'cheer' } : null;
    }
    default: return null;
  }
}
