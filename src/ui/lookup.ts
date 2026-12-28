// Suche auf der Karte: Länder und Städte nach Namen, ohne Rücksicht auf Akzente und Großschreibung
import type { GameState } from '../sim';
import { countryName } from './names';

export interface Hit { land: boolean; i: number; name: string }
const plain = (x: string): string => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ı/g, 'i');
/** 0: gleich, 1: Anfang des Namens, 2: Anfang eines Wortes, 3: mittendrin, 9: gar nicht */
const rank = (name: string, q: string): number => { const x = plain(name), at = x.indexOf(q); return at < 0 ? 9 : x === q ? 0 : !at ? 1 : new RegExp(`[^a-z0-9]${q.replace(/[^a-z0-9 ]/g, '\\$&')}`).test(x) ? 2 : 3; };

/** Die besten Treffer; bei gleicher Güte Länder vor Städten, große vor kleinen. */
export function lookup(s: GameState, lang: 'de' | 'en', text: string, most = 7): Hit[] {
  const q = plain(text.trim());
  if (!q) return [];
  const other = lang === 'de' ? 'en' : 'de', best = (here: string, there: string) => { const r = rank(here, q); return r < 9 || q.length < 4 ? r : rank(there, q) < 2 ? 5 : 9; }; // „India“ findet auch Indien
  const all: (Hit & { r: number; size: number })[] = [];
  for (const c of s.countries) if (c.alive) { const name = countryName(c, lang), r = best(name, countryName(c, other)); if (r < 9) all.push({ land: true, i: c.id, name, r, size: s.stats[c.id].pop }); }
  s.cities?.forEach((x, i) => { const r = best(x[lang], x[other]); if (r < 9) all.push({ land: false, i, name: x[lang], r, size: x.pop }); });
  return all.sort((a, b) => a.r - b.r || Number(b.land) - Number(a.land) || b.size - a.size).slice(0, most).map(({ land, i, name }) => ({ land, i, name }));
}
