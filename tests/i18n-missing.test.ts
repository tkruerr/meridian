// Jeder Text, den die Oberfläche mit festem Namen abruft, muss auf Deutsch und Englisch vorhanden sein.
// Sonst stünde im Spiel der Schlüssel statt eines Satzes.
import fs from 'node:fs';
import i18next from 'i18next';
import { expect, it } from 'vitest';
import { initI18n } from '../src/ui/i18n';

const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${d}/${e.name}`) : [`${d}/${e.name}`]));

it('kein fest benannter Text fehlt in einer der beiden Sprachen', () => {
  initI18n();
  const missing = new Set<string>(); let seen = 0;
  for (const f of files('src').filter((x) => x.endsWith('.ts') && !x.startsWith('src/launcher/'))) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:^|[^\w.])t\('(\w+)'[,)]/gm)) {
      seen++;
      for (const lng of ['de', 'en']) if (!i18next.exists(m[1], { lng, fallbackLng: [] as unknown as string })) missing.add(`${lng} ${m[1]} (${f})`);
    }
  }
  expect(seen).toBeGreaterThan(3000);
  expect([...missing]).toEqual([]);
});
