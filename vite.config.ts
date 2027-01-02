import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { latestNews } from './tools/build-manifest.mjs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Kennung des Builds: Commit aus der Build-Umgebung (Cloudflare Pages, GitHub Actions) oder aus git.
function commit(): string {
  const env = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA;
  if (env) return env.slice(0, 7);
  try { return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'lokal'; }
}

const build = { version: pkg.version as string, build: commit(), builtAt: new Date().toISOString() };

// Legt version.json neben index.html. Das laufende Spiel fragt sie regelmäßig ab und
// zeigt einen Hinweis, sobald eine neuere Version online ist (siehe src/ui/update.ts).
const versionFile = (): Plugin => ({
  name: 'meridian-version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(build) + '\n' });
  },
});

// Der Launcher zeigt höchstens die jüngsten Neuigkeiten. Die ganze Liste mitzuliefern hieße, bei jedem Start mehrere hundert Kilobyte umsonst zu lesen.
const shortNews = (): Plugin => ({
  name: 'meridian-short-news',
  apply: 'build',
  enforce: 'pre',
  transform(code, id) {
    return /[\\/]src[\\/]launcher[\\/]news\.json$/.test(id) ? { code: JSON.stringify(latestNews(JSON.parse(code))), map: null } : null;
  },
});

export default defineConfig(({ mode }) => ({
  base: './',
  define: {
    __GAME_VERSION__: JSON.stringify(build.version),
    __BUILD_ID__: JSON.stringify(build.build),
    __BUILD_TIME__: JSON.stringify(build.builtAt),
  },
  plugins: [versionFile(), shortNews()],
  // Was sich selten ändert, liegt in eigenen Dateien: Nach einem Update lädt der Browser nur neu, was wirklich neu ist
  build: { rolldownOptions: { input: ['index.html', 'launcher.html'], output: { codeSplitting: { groups: [
    { name: 'grafik', test: /node_modules[\\/](pixi\.js|@pixi|pixi-viewport|earcut|colord|eventemitter3|tiny-lru)[\\/]/ },
    { name: 'sprache', test: /node_modules[\\/]i18next[\\/]/ },
    { name: 'texte', test: /src[\\/]ui[\\/]i18n-\w+\.ts$/ },
    { name: 'gewaesser', test: /src[\\/]data[\\/]/ },
  ] } } }, target: 'es2022', sourcemap: false, chunkSizeWarningLimit: 800 }, // PixiJS allein ist ~400 kB; offline ohnehin gecacht
  test: {
    testTimeout: 40000, // echte Weltkarte über Monate, manche Tests rechnen ein ganzes Jahr: auf langsamen Rechnern weit mehr als die üblichen 5 s
    environment: 'node',
    // `npm run balance` misst Kriegstempo und Weltentwicklung (dauert mehrere Minuten)
    include: mode === 'balance' ? ['tools/*.test.ts'] : ['tests/**/*.test.ts'],
  },
}));
