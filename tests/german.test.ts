// Ländernamen mit Artikel in deutschen Texten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ARTICLE_NAMES, withArticles } from '../src/ui/german';
import { countryName } from '../src/ui/names';

it('setzt Artikel nach Fall und Geschlecht', () => {
  for (const [a, b] of [
    ['Nimm die Hauptstadt von Schweiz', 'Nimm die Hauptstadt der Schweiz'],
    ['Drücke das Heer von Iran unter 5 Mann', 'Drücke das Heer des Iran unter 5 Mann'],
    ['Cardiff wird von USA erobert', 'Cardiff wird von den USA erobert'],
    ['In Irak ist es unruhig', 'Im Irak ist es unruhig'],
    ['Du schickst Hilfe nach Türkei', 'Du schickst Hilfe in die Türkei'],
    ['Krieg gegen Sudan, Kredit an Niederlande', 'Krieg gegen den Sudan, Kredit an die Niederlande'],
    ['Soldaten aus <b>Ukraine</b>', 'Soldaten aus der <b>Ukraine</b>'],
    ['Iran schickt Fracht. Schweiz wartet', 'Der Iran schickt Fracht. Die Schweiz wartet'],
    ['Handel mit Nigeria, Reise in Republik Zypern', 'Handel mit Nigeria, Reise in der Republik Zypern'],
    ['Gipfel mit Südsudan', 'Gipfel mit dem Südsudan'],
    ['USA bietet dir Frieden an', 'Die USA bieten dir Frieden an'],
    ['<b>Niederlande</b> ist fast pleite und bietet dir Land an. Polen bietet mit', '<b>Die Niederlande</b> sind fast pleite und bieten dir Land an. Polen bietet mit'],
    ['Ringen mit Niederlande um Einfluss', 'Ringen mit den Niederlanden um Einfluss'],
    ['Schweiz', 'Schweiz'], ['Krieg gegen Polen', 'Krieg gegen Polen'],
  ]) expect(withArticles(a)).toBe(b);
});
it('jeder Name kommt im Spiel vor', () => {
  const all = new Set(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')).countries.map((c: { tag: string; de: string; en: string }) => countryName({ tag: c.tag, name: c }, 'de')));
  for (const n of ARTICLE_NAMES.keys()) expect(all.has(n), n).toBe(true);
});
