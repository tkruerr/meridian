import { expect, it } from 'vitest';
import { tapWords } from '../src/ui/touchwords';

it('Am Handy wird getippt statt geklickt, Sätze über Maustasten bleiben', () => {
  expect(tapWords('Schutz: Hier klicken und eine Armee aufstellen.')).toBe('Schutz: Hier tippen und eine Armee aufstellen.');
  expect(tapWords('Weiter mit Klick oder Leertaste')).toBe('Weiter mit Fingertipp oder Leertaste');
  expect(tapWords('Panzer: Klicke auf ein Ziel')).toBe('Panzer: Tippe auf ein Ziel');
  expect(tapWords('Click here to raise one army.')).toBe('Tap here to raise one army.');
  expect(tapWords('Right-click the map to send them there.')).toBe('Right-click the map to send them there.');
  expect(tapWords('Klick mit der rechten Maustaste')).toBe('Klick mit der rechten Maustaste');
  expect(tapWords('Tief im Gebirge')).toBe('Tief im Gebirge');
});
