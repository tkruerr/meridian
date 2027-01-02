// Kleine Übersichtskarte: Farben je Punkt und der Rahmen des Ausschnitts
import { expect, it } from 'vitest';
import { NONE } from '../src/sim';
import { miniFrame, miniPixels } from '../src/ui/minimap';

it('Jeder Punkt trägt die Farbe des Besitzers, Wasser und Niemandsland ihre eigene', () => {
  const s = { W: 4, H: 2, terrain: Uint8Array.from([0, 1, 1, 1, 0, 1, 1, 0]), owner: Int16Array.from([NONE, 0, 1, NONE, NONE, 0, 1, NONE]) };
  const px = miniPixels(s as never, [[1, 2, 3], [4, 5, 6]], 4, 2), at = (i: number) => [...px.slice(i * 4, i * 4 + 4)];
  expect(at(1)).toEqual([1, 2, 3, 255]); expect(at(6)).toEqual([4, 5, 6, 255]);
  expect(at(0)).toEqual(at(7)); expect(at(3)).not.toEqual(at(0));
});
it('Der Rahmen bleibt auf der Karte, auch wenn der Ausschnitt über den Rand hinausragt', () => {
  expect(miniFrame({ left: 25, top: 10, w: 50, h: 20 }, 100, 40)).toEqual({ x: 0.25, y: 0.25, w: 0.5, h: 0.5 });
  expect(miniFrame({ left: -20, top: -5, w: 200, h: 90 }, 100, 40)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
});
