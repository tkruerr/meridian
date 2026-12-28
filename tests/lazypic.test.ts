import { describe, expect, it } from 'vitest';
import { holdPics, onSight } from '../src/ui/lazypic';

describe('Bilder erst beim Zeigen malen', () => {
  const log: string[] = [];
  const pic = (id: string) => `<img src="${onSight(() => { log.push(id); return `blob:${id}`; })}">`;
  it('malt außerhalb eines Fensters sofort', () => { expect(pic('a')).toBe('<img src="blob:a">'); expect(log.splice(0)).toEqual(['a']); });
  it('malt nur, was auf der gezeigten Seite steht', () => {
    const { made, show } = holdPics(() => ({ one: pic('a') + '100 % ' + pic('b'), two: pic('c') }));
    expect(log).toEqual([]);
    expect(show(made.one)).toBe('<img src="blob:a">100 % <img src="blob:b">');
    expect(log.splice(0)).toEqual(['a', 'b']);
  });
  it('malt nach einem Fehler beim Aufbau wieder sofort', () => {
    expect(() => holdPics(() => { throw new Error('x'); })).toThrow('x');
    expect(pic('d')).toBe('<img src="blob:d">');
  });
});
