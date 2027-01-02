// Ländernamen mit Artikel in deutschen Texten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ARTICLE_NAMES, pluralVerb, withArticles } from '../src/ui/german';
import { countryName } from '../src/ui/names';

const NO_VERB = new Set(['caught']);

it('setzt Artikel nach Fall und Geschlecht', () => {
  for (const [a, b] of [
    ['Nimm die Hauptstadt von Schweiz', 'Nimm die Hauptstadt der Schweiz'],
    ['Drücke das Heer von Iran unter 5 Mann', 'Drücke das Heer des Iran unter 5 Mann'],
    ['Cardiff wird von USA erobert', 'Cardiff wird von den USA erobert'],
    ['In Irak ist es unruhig', 'Im Irak ist es unruhig'],
    ['Eine Kapelle aus St. Vincent und die Grenadinen spielt', 'Eine Kapelle aus St. Vincent und den Grenadinen spielt'],
    ['Krieg gegen St. Vincent und die Grenadinen', 'Krieg gegen St. Vincent und die Grenadinen'],
    ['Du schickst Hilfe nach Türkei', 'Du schickst Hilfe in die Türkei'],
    ['Krieg gegen Sudan, Kredit an Niederlande', 'Krieg gegen den Sudan, Kredit an die Niederlande'],
    ['Soldaten aus <b>Ukraine</b>', 'Soldaten aus der <b>Ukraine</b>'],
    ['Iran schickt Fracht. Schweiz wartet', 'Der Iran schickt Fracht. Die Schweiz wartet'],
    ['Handel mit Nigeria, Reise in Republik Zypern', 'Handel mit Nigeria, Reise in der Republik Zypern'],
    ['Du hast Slowakei den Krieg erklärt.', 'Du hast der Slowakei den Krieg erklärt.'],
    ['Polen erklärt Niederlande den Krieg', 'Polen erklärt den Niederlanden den Krieg'],
    ['USA erklärt <b>Iran</b> den Krieg', 'Die USA erklären dem <b>Iran</b> den Krieg'],
    ['Gipfel mit Südsudan', 'Gipfel mit dem Südsudan'],
    ['Du und Türkei seid jetzt Verbündete', 'Du und die Türkei seid jetzt Verbündete'],
    ['Du und Iran kämpfen gemeinsam', 'Du und der Iran kämpfen gemeinsam'],
    ['Frieden mit Republik China, Handel mit Volksrepublik China', 'Frieden mit der Republik China, Handel mit Volksrepublik China'],
    ['USA bietet dir Frieden an', 'Die USA bieten dir Frieden an'],
    ['USA hat dir den Krieg erklärt.', 'Die USA haben dir den Krieg erklärt.'],
    ['USA erklärt dir den Krieg: Es hält dich für leichte Beute', 'Die USA erklären dir den Krieg: Sie halten dich für leichte Beute'],
    ['<b>Niederlande</b> ist gekränkt und zieht sein Angebot zurück. Iran ist dabei', '<b>Die Niederlande</b> sind gekränkt und ziehen ihr Angebot zurück. Der Iran ist dabei'],
    ['Philippinen liefert Öl und will Gold', 'Die Philippinen liefern Öl und wollen Gold'],
    ['Niederlande wollte die Spiele ausrichten und kann nicht mehr', 'Die Niederlande wollten die Spiele ausrichten und können nicht mehr'],
    ['Partner: USA und Iran', 'Partner: USA und Iran'],
    ['<b>Niederlande</b> ist fast pleite und bietet dir Land an. Polen bietet mit', '<b>Die Niederlande</b> sind fast pleite und bieten dir Land an. Polen bietet mit'],
    ['Ringen mit Niederlande um Einfluss', 'Ringen mit den Niederlanden um Einfluss'],
    ['Du hilfst Schweiz aus der Not. Polen zahlt USA 5 Gold', 'Du hilfst der Schweiz aus der Not. Polen zahlt den USA 5 Gold'],
    ['Eine Armee ergibt sich Niederlande (5 Mann)', 'Eine Armee ergibt sich den Niederlanden (5 Mann)'],
    ['Unsere Rakete trifft Iran: 5 Tote. Schweden beliefert USA', 'Unsere Rakete trifft den Iran: 5 Tote. Schweden beliefert die USA'],
    ['USA rüstet jetzt gegen dich und wartet', 'Die USA rüsten jetzt gegen dich und warten'],
    ['Algerien und Schweiz schließen ein Bündnis', 'Algerien und die Schweiz schließen ein Bündnis'],
    ['USA und Iran schließen ein Bündnis', 'Die USA und der Iran schließen ein Bündnis'],
    ['<b>Schweiz</b> und <b>Niederlande</b> führen Krieg', '<b>Die Schweiz</b> und die <b>Niederlande</b> führen Krieg'],
    ['Bündnis zwischen Polen und Niederlande aufgelöst', 'Bündnis zwischen Polen und den Niederlanden aufgelöst'],
    ['Frieden zwischen Iran und USA', 'Frieden zwischen dem Iran und den USA'],
    ['Auch Iran hat einen Drachen. Auch USA hat einen', 'Auch der Iran hat einen Drachen. Auch die USA haben einen'],
    ['Nur Schweiz ziert sich. Besiege Iran. Blip gehört jetzt USA', 'Nur die Schweiz ziert sich. Besiege den Iran. Blip gehört jetzt den USA'],
    ['Du stehst vor Iran', 'Du stehst vor dem Iran'],
    ['Schweiz', 'Schweiz'], ['Krieg gegen Polen', 'Krieg gegen Polen'],
  ]) expect(withArticles(a)).toBe(b);
});
it('jeder Name kommt im Spiel vor', () => {
  const all = new Set(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')).countries.map((c: { tag: string; de: string; en: string }) => countryName({ tag: c.tag, name: c }, 'de')));
  for (const n of ARTICLE_NAMES.keys()) expect(all.has(n), n).toBe(true);
});
it('kennt die Mehrzahl aller Verben hinter Ländernamen', () => {
  const missing = new Set<string>();
  for (const f of fs.readdirSync('src/ui').filter((x) => /^i18n.*\.ts$/.test(x))) {
    const de = fs.readFileSync(`src/ui/${f}`, 'utf8');
    for (const m of de.matchAll(/(?:'|[.!?:] )\{\{(?:c|a|by|from|foe|country|ally)\}\}(?:<[^>]+>)* (\p{Ll}+(?:t|ß|te|war|will|kann|muss|mag))(?!\p{L})/gu)) if (!pluralVerb(m[1]) && !NO_VERB.has(m[1])) missing.add(m[1]);
  }
  expect([...missing]).toEqual([]);
});
