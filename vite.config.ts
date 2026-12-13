import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig(({ mode }) => ({
  base: './',
  define: { __GAME_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2022', sourcemap: false },
  test: {
    environment: 'node',
    // `npm run balance` misst Kriegstempo und Weltentwicklung (dauert mehrere Minuten)
    include: mode === 'balance' ? ['tools/balance-report.test.ts'] : ['tests/**/*.test.ts'],
  },
}));
