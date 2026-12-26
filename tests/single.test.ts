// Einzahl nach der Eins: „1 Tagen“ liest niemand gern.
import { expect, it } from 'vitest';
import { single } from '../src/ui/i18n';

it('Nach der Eins steht die Einzahl', () => {
  for (const [a, b] of [['In etwa 1 Tagen reicht das Gold.', 'In etwa 1 Tag reicht das Gold.'], ['1 Jahre Waffenruhe', '1 Jahr Waffenruhe'], ['+1 Städte, 1 Felder', '+1 Stadt, 1 Feld'], ['1 Wochen', '1 Woche'], ['Du hast noch 1 Züge.', 'Du hast noch 1 Zug.'], ['1 Armeen, 1 armies', '1 Armee, 1 army'], ['1 days, 1 cities', '1 day, 1 city']]) expect(single(a)).toBe(b);
  for (const a of ['11 Tage', '2,1 Tage', '2.1 days', '1 Tagesmarsch', '1 Stadt', '1 Monat', '1:1 Punkte', '1 Tag']) expect(single(a)).toBe(a);
});
