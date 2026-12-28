import { expect, test } from 'vitest';
import { freeFirst, groupDeals } from '../src/ui/deals';

const b = (attrs: string, text: string) => `<button ${attrs}><svg></svg><span>${text}<small>1</small></span></button>`;
test('Knöpfe zu einem Land: jede Aktion landet in genau einer Gruppe, im Krieg steht Krieg zuerst', () => {
  const all = [b('class="war" data-a="war"', 'Krieg'), b('data-a="ally"', 'Bündnis'), b('data-a="tribute"', 'Tribut'), b('data-a="tradeWar"', 'Handelskrieg'), b('data-g="friend" data-a="tradeWar"', 'Route'), b('data-a="warPlan"', 'Plan'), b('data-cmd="{}"', 'Gipfel')];
  const g = groupDeals(all.join(''), false);
  expect(g.map((x) => x.id)).toEqual(['friend', 'press', 'war']);
  expect(g.map((x) => x.html.match(/<button/g)!.length)).toEqual([3, 2, 2]);
  expect(g.reduce((n, x) => n + x.html.length, 0)).toBe(all.join('').length);
  expect(groupDeals(all.join(''), true)[0].id).toBe('war');
  expect(groupDeals(b('data-a="ally"', 'Bündnis'), false).length).toBe(1);
});
test('stellt gesperrte Knöpfe nach hinten und lässt die übrige Reihenfolge stehen', () => {
  expect(freeFirst('<button data-a="a" disabled title="x > y">A</button><button title="disabled">B</button><p>C</p><button>D</button>')).toBe('<button title="disabled">B</button><p>C</p><button>D</button><button data-a="a" disabled title="x > y">A</button>');
});
