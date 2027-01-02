// Schreibt latest.json für den Launcher der Windows-App: Version, Prüfsummen, Neuigkeiten, Änderungen.
// Aufruf nach `tauri build`: node tools/build-manifest.mjs <Ordner mit Meridian-Setup.exe und Meridian.exe>
//
// Version, Build und Zeit kommen aus dist/version.json, also genau aus dem Build, der in den .exe steckt.
// Neuigkeiten stehen in src/launcher/news.json. Die Änderungen sind die Titel der letzten Pull Requests.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Merges aus `git log`: je Eintrag Datum, Betreff und Text, getrennt durch \x1f, beendet mit \x1e. */
export function parseChanges(log) {
  return log.split('\x1e').map((e) => e.trim().split('\x1f')).flatMap(([date, subject, body = '']) => {
    const pr = /^Merge pull request #(\d+)/.exec(subject ?? '') ?? /\(#(\d+)\)$/.exec(subject ?? '');
    if (!pr) return []; // von Hand gemischte Zweige sagen Spielern nichts
    const title = subject.startsWith('Merge') ? body.trim().split('\n')[0] : subject.replace(/\s*\(#\d+\)$/, '');
    return title ? [{ title, date: new Date(date).toISOString(), pr: Number(pr[1]) }] : [];
  });
}

/** Die neuesten Meldungen. Der Launcher zeigt 30 und mischt sie aus 60; alle Hunderte mitzuschicken macht jede Suche nach Updates zehnmal so groß. */
export function latestNews(list, keep = 60) {
  return [...list].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, keep);
}

function main(dir) {
  const git = execFileSync('git', ['log', '--first-parent', '-60', '--format=%cI%x1f%s%x1f%b%x1e'], { encoding: 'utf8' });
  const file = (name) => {
    const data = readFileSync(join(dir, name));
    return { name, size: data.length, sha256: createHash('sha256').update(data).digest('hex') };
  };
  const manifest = {
    ...JSON.parse(readFileSync('dist/version.json', 'utf8')),
    files: { setup: file('Meridian-Setup.exe'), portable: file('Meridian.exe') },
    news: latestNews(JSON.parse(readFileSync('src/launcher/news.json', 'utf8'))),
    changes: parseChanges(git).slice(0, 40),
  };
  writeFileSync(join(dir, 'latest.json'), JSON.stringify(manifest, null, 1) + '\n');
  console.log(`latest.json: ${manifest.version} (${manifest.build}), ${manifest.changes.length} Änderungen`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv[2] ?? 'out');
