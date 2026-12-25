// Probelauf der fertigen Windows-App in GitHub Actions (nur unter Windows, siehe desktop.yml):
//   node tools/launcher-windows.mjs <Ordner mit .exe-Dateien und latest.json> <Ordner für Bilder>
//
// 1. Installer ausführen, Launcher starten, "Play" klicken, Spiel muss sich öffnen
// 2. Neuere Version vortäuschen: Die installierte App muss sie laden, installieren und neu starten
// 3. Dasselbe mit der einzelnen Meridian.exe, die sich selbst ersetzt. Danach darf sie nicht
//    gleich noch einmal aktualisieren.
// Die App holt ihre Updates dabei von einem Server auf diesem Rechner (MERIDIAN_UPDATE_TEST_PORT).
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [out = 'out', pictures = 'bilder'] = process.argv.slice(2);
mkdirSync(pictures, { recursive: true });
const DEBUG_PORT = 9333;
const manifest = JSON.parse(readFileSync(join(out, 'latest.json'), 'utf8'));
let served = manifest;
const requests = [];

const server = createServer((req, res) => {
  const name = req.url.slice(1);
  requests.push(name);
  if (name === 'latest.json') res.end(JSON.stringify(served));
  else if (name === 'Meridian-Setup.exe' || name === 'Meridian.exe') res.end(readFileSync(join(out, name)));
  else res.writeHead(404).end();
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(what, fn, seconds = 60) {
  const end = Date.now() + seconds * 1000;
  let last;
  while (Date.now() < end) {
    try { const v = await fn(); if (v) { console.log(`ok: ${what}`); return v; } } catch (e) { last = e; }
    await sleep(400);
  }
  throw new Error(`Zeit abgelaufen: ${what}${last ? ` (${last.message})` : ''}\nAnfragen: ${requests.join(', ')}\nProzesse: ${JSON.stringify(processes())}`);
}

function processes() {
  const json = execFileSync('powershell', ['-NoProfile', '-Command', "ConvertTo-Json -Compress @(Get-CimInstance Win32_Process -Filter \"Name='meridian.exe'\" | Select-Object ProcessId,CommandLine)"], { encoding: 'utf8' }).trim();
  return json ? JSON.parse(json).map((p) => ({ pid: p.ProcessId, cmd: p.CommandLine ?? '' })) : [];
}
async function stop() {
  for (const p of processes()) try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* schon weg */ }
  await until('App beendet', () => processes().length === 0, 20);
  await sleep(1500); // WebView2 gibt seinen Datenordner erst kurz danach frei
}
const start = (exe) => spawn(exe, [], {
  detached: true, stdio: 'ignore',
  env: { ...process.env, MERIDIAN_UPDATE_TEST_PORT: String(server.address().port), WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${DEBUG_PORT}` },
}).pid;

// Fernsteuerung des WebViews über das DevTools-Protokoll
const pages = async () => (await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json()).filter((p) => p.type === 'page');
async function cdp(page, method, params = {}) {
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('DevTools nicht erreichbar')); });
  try {
    return await new Promise((ok, no) => {
      setTimeout(() => no(new Error(`${method} antwortet nicht`)), 15_000);
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) d.error ? no(new Error(d.error.message)) : ok(d.result); };
      ws.send(JSON.stringify({ id: 1, method, params }));
    });
  } finally { ws.close(); }
}
const evaluate = async (page, expression) => (await cdp(page, 'Runtime.evaluate', { expression, returnByValue: true })).result.value;
const picture = async (page, name) => writeFileSync(join(pictures, `${name}.png`), Buffer.from((await cdp(page, 'Page.captureScreenshot')).data, 'base64'));
const launcher = async () => (await pages()).find((p) => p.url.includes('launcher.html'));
const launcherShows = (pattern) => async () => { const p = await launcher(); return p && pattern.test(await evaluate(p, "document.getElementById('status').textContent")) && p; };

try {
  console.log('\n1. Installieren und spielen');
  execFileSync(join(out, 'Meridian-Setup.exe'), ['/S']);
  const exe = join(process.env.LOCALAPPDATA, 'Meridian', 'meridian.exe');
  await until('installiert', () => existsSync(exe));
  start(exe);
  const page = await until('Launcher meldet: aktuell', launcherShows(/up to date|ist aktuell/));
  await sleep(1500);
  await picture(page, '1-launcher');
  // Der Klick schließt das Fenster, eine Antwort kommt deshalb nicht immer
  await evaluate(page, "document.getElementById('primary').click()").catch(() => {});
  const game = await until('Spiel offen, Launcher zu', async () => { const all = await pages(); return all.length === 1 && !all[0].url.includes('launcher.html') && all[0]; });
  await until('Welt geladen', () => evaluate(game, "!document.getElementById('loading') && !!document.querySelector('canvas')"));
  await sleep(3000);
  await picture(game, '2-spiel');
  await stop();

  console.log('\n2. Installierte App aktualisiert sich');
  served = { ...manifest, build: 'testneu', builtAt: new Date(Date.now() + 86_400_000).toISOString() };
  const before = statSync(exe).ctimeMs;
  let pid = start(exe);
  await until('neu gestartet', () => processes().some((p) => p.pid !== pid && p.cmd.includes('--nach-update')), 90);
  if (!requests.includes('Meridian-Setup.exe')) throw new Error('Installer wurde nicht geladen');
  if (statSync(exe).ctimeMs === before) throw new Error('Die Programmdatei wurde nicht ersetzt');
  await stop();

  console.log('\n3. Einzelne Meridian.exe ersetzt sich selbst');
  const single = join(mkdtempSync(join(tmpdir(), 'meridian-')), 'Meridian.exe');
  copyFileSync(join(out, 'Meridian.exe'), single);
  pid = start(single);
  await until('neu gestartet', () => processes().some((p) => p.pid !== pid && p.cmd.includes('--nach-update')), 90);
  await until('kein zweites Update von selbst', launcherShows(/another update|noch ein Update/));
  await until('alte Datei weggeräumt', () => existsSync(single) && !existsSync(`${single}.alt`) && !existsSync(`${single}.neu`), 20);
  if (requests.filter((r) => r === 'Meridian.exe').length !== 1) throw new Error('Meridian.exe wurde mehrfach geladen');
  await picture(await launcher(), '3-nach-update');
  await stop();
  console.log('\nAlles in Ordnung.');
  process.exit(0);
} catch (e) {
  console.error(`\n${e.stack}`);
  try { for (const [i, p] of (await pages()).entries()) await picture(p, `fehler-${i}`); } catch { /* App läuft nicht */ }
  try { await stop(); } catch { /* egal */ }
  process.exit(1);
}
