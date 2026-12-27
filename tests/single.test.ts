// Einzahl nach der Eins: „1 Tagen“ liest niemand gern.
import { expect, it } from 'vitest';
import { single } from '../src/ui/i18n';

it('Nach der Eins steht die Einzahl', () => {
  for (const [a, b] of [['Habe 1 Bündnisse', 'Habe 1 Bündnis'], ['In etwa 1 Tagen reicht das Gold.', 'In etwa 1 Tag reicht das Gold.'], ['1 Jahre Waffenruhe', '1 Jahr Waffenruhe'], ['+1 Städte, 1 Felder', '+1 Stadt, 1 Feld'], ['1 Wochen', '1 Woche'], ['noch 1 Verstecke', 'noch 1 Versteck'], ['Noch 1 Pralinen.', 'Noch 1 Praline.'], ['1 Feinde', '1 Feind'], ['1 heroes', '1 hero'], ['Du hast noch 1 Züge.', 'Du hast noch 1 Zug.'], ['1 Armeen, 1 armies', '1 Armee, 1 army'], ['1 days, 1 cities', '1 day, 1 city']]) expect(single(a)).toBe(b);
  for (const a of ['11 Tage', '2,1 Tage', '2.1 days', '1 Tagesmarsch', '1 Stadt', '1 Monat', '1:1 Punkte', '1 Tag']) expect(single(a)).toBe(a);
});

it('Auch Beiwörter und das Verb am Satzanfang passen zur Einzahl', () => {
  for (const [a, b] of [['1 Forschungspunkte am Tag', '1 Forschungspunkt am Tag'], ['1 research points per day', '1 research point per day'], ['und 1 weitere Länder', 'und 1 weiteres Land'], ['+1 neue Armeen', '+1 neue Armee'], ['1 more turns', '1 more turn'], ['1 armies are resting. 1 fleets have left.', '1 army is resting. 1 fleet has left.'], ['In 1 Tagen sind wir da.', 'In 1 Tag sind wir da.'], ['1 Armeen ruhen', '1 Armee ruht'], ['1 Städte und 1 Armeen', '1 Stadt und 1 Armee']]) expect(single(a)).toBe(b);
  for (const a of ['1 weitere Rede', '21 armies are here', '1 Gold', '1 sind']) expect(single(a)).toBe(a);
});
