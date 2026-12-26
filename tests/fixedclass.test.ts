// Eine frei schwebende Klasse (position:fixed) darf keinen zweiten Einsatz haben: Sonst reißt sie fremde Zeilen aus ihrem Fenster,
// wie einst .why die Zeilen im Staatsfenster und .find das Suchfeld bei der Länderwahl.
import fs from 'node:fs';
import { expect, it } from 'vitest';

it('Schwebende Klassen werden nirgends sonst benutzt', () => {
  const css = fs.readFileSync('src/ui/style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const loose = new Set<string>();
  for (const m of css.matchAll(/([^{}]+)\{[^{}]*position:fixed/g)) for (const sel of m[1].split(',')) { const one = /^\s*\.([\w-]+)\s*$/.exec(sel); if (one) loose.add(one[1]); }
  expect(loose.has('whytip')).toBe(true);
  const code = ['src/main.ts', ...fs.readdirSync('src/ui').filter((f) => f.endsWith('.ts')).map((f) => `src/ui/${f}`)].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const twice = [...loose].filter((c) => (code.match(new RegExp(`class="${c}[" ]|className(?: =|:) ['"\`]${c}[ '"\`]`, 'g')) ?? []).length > 1);
  expect(twice).toEqual([]);
});
