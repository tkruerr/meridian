// Launcher der Windows-App: Neuigkeiten, Updates, Spielstart. Er ist das erste Fenster (siehe
// src-tauri/tauri.conf.json), das Spiel selbst öffnet sich erst mit "Spielen".
// Grundregel: Spielen geht immer, auch ohne Netz und während ein Update lädt.
// Im Browser zeigt launcher.html dieselbe Seite ohne Updates, praktisch zum Gestalten.
import '@fontsource/barlow-semi-condensed/latin-400.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '../ui/marcellus.css';
import './style.css';
import { Channel, invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { createElement, Minus, X } from 'lucide';
import { IdbSaveStore } from '../save/store';
import { BUILD_ID, BUILD_TIME, GAME_VERSION } from '../save/version';
import { isDesktopApp } from '../ui/platform';
import { isNewSince, parseManifest, parseNews, planUpdate, type Manifest, type SceneImage } from './manifest';
import bundledNews from './news.json';
import air from './bilder/air.webp';
import land from './bilder/land.webp';
import sea from './bilder/sea.webp';
import { day, lang, setLang, t, type Key } from './texts';

type Phase = 'idle' | 'checking' | 'current' | 'offline' | 'offer' | 'loading' | 'installing' | 'failed' | 'starting';
interface Prefs { auto: boolean; build: string; builtAt: string; since: string | null }

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const app = isDesktopApp();
const images: Record<SceneImage, string> = { land, sea, air };
const PREFS = 'meridian.launcher', CACHE = 'meridian.launcher.manifest';

function read<T>(key: string): T | null { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } }
function write(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* kein Speicher */ } }

const prefs: Prefs = { auto: true, build: '', builtAt: '', since: null, ...read<Partial<Prefs>>(PREFS) };
// Anderer Build als beim letzten Start: Alles, was seither dazukam, gilt als neu.
const updated = !!prefs.build && prefs.build !== BUILD_ID;
if (updated) prefs.since = prefs.builtAt;
prefs.build = BUILD_ID;
prefs.builtAt = BUILD_TIME;
write(PREFS, prefs);

let manifest: Manifest | null = parseManifest(read(CACHE));
let phase: Phase = app ? 'checking' : 'idle';
let percent = 0;
let error: Key = 'err_other';
let again = false;
let tab: 'news' | 'changes' = 'news';
let active = 0;
let last: { game: string; saved: string } | null = null;

const news = () => {
  // Nach einem Update kann die gemerkte Fassung älter sein als die mitgelieferte
  const m = manifest && Date.parse(manifest.builtAt) >= (Date.parse(BUILD_TIME) || 0) ? manifest.news : [];
  return m.length ? m : parseNews(bundledNews);
};

// ---------- Anzeige ----------

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

function status(): string {
  const v = t('version', { n: GAME_VERSION, d: day(BUILD_TIME || new Date().toISOString(), true) });
  const d = manifest ? day(manifest.builtAt, true) : '';
  switch (phase) {
    case 'idle': return v;
    case 'checking': return t('checking');
    case 'current': return t(updated ? 'updated' : 'current', { v });
    case 'offline': return t('offline', { v });
    case 'offer': return t(again ? 'again' : 'offer', { d });
    case 'loading': return t('loading', { p: percent });
    case 'installing': return t('installing');
    case 'failed': return t(error);
    case 'starting': return t('starting');
  }
}

/** Nur Knöpfe und Statuszeile, ohne die Listen neu aufzubauen (läuft bei jedem Prozent). */
function renderState() {
  const updating = phase === 'offer' || (phase === 'failed' && error !== 'err_start');
  const primary = $<HTMLButtonElement>('primary'), secondary = $<HTMLButtonElement>('secondary');
  primary.hidden = phase === 'loading' || phase === 'installing';
  primary.disabled = phase === 'starting';
  primary.textContent = t(phase === 'offer' ? 'update' : updating ? 'retry' : 'play');
  secondary.hidden = !(updating || phase === 'loading');
  secondary.textContent = t('playAnyway');
  const bar = $<HTMLProgressElement>('progress');
  bar.hidden = !primary.hidden;
  document.querySelector('.hero')!.classList.toggle('busy', primary.hidden);
  bar.setAttribute('aria-label', t('loading', { p: percent }));
  if (phase === 'installing') bar.removeAttribute('value'); else bar.value = percent / 100;
  const line = $('status');
  line.classList.toggle('bad', phase === 'failed');
  if (line.textContent !== status()) line.textContent = status();
  $('manual').hidden = !(app && (phase === 'failed' && updating || phase === 'offer' && again));
}

function renderScene() {
  const list = news();
  active %= Math.max(1, list.length);
  const image = list[active]?.image ?? 'land';
  for (const img of $('scenes').children) img.classList.toggle('on', (img as HTMLElement).dataset.k === image);
  [...$('news').children].forEach((li, i) => li.firstElementChild!.setAttribute('aria-current', String(i === active)));
  // Drei Meldungen passen nebeneinander, die aktive soll immer zu sehen sein
  const box = $('news'), card = box.children[active] as HTMLElement | undefined;
  if (!card) return;
  const x = card.offsetLeft - box.offsetLeft, right = x + card.offsetWidth - box.clientWidth;
  if (x < box.scrollLeft) box.scrollTo({ left: x, behavior: 'smooth' });
  else if (right > box.scrollLeft + 1) box.scrollTo({ left: right, behavior: 'smooth' });
}

function render() {
  document.documentElement.lang = lang();
  renderState();
  $('minimize').title = $('minimize').ariaLabel = t('minimize');
  $('close').title = $('close').ariaLabel = t('close');
  $('manual').textContent = t('manual');
  $('last').textContent = last ? t('last', { g: day(last.game), d: day(last.saved, true) }) : '';
  $('autoText').textContent = t('auto');
  $('lang').textContent = t('lang');
  $<HTMLInputElement>('auto').checked = prefs.auto;

  const changes = manifest?.changes ?? [];
  // Schon veröffentlicht, hier aber noch nicht installiert, zählt nicht mit
  const fresh = changes.filter((c) => isNewSince(c, prefs.since) && !isNewSince(c, BUILD_TIME)).length;
  $('tab-news').textContent = t('news');
  $('tab-changes').textContent = fresh ? t('changesNew', { n: fresh }) : t('changes');
  for (const k of ['news', 'changes'] as const) {
    $(`tab-${k}`).ariaSelected = String(tab === k);
    $(`tab-${k}`).tabIndex = tab === k ? 0 : -1;
    $(k).hidden = tab !== k;
  }

  $('news').replaceChildren(...news().map((n, i) => {
    const li = el('li'), b = el('button', 'card');
    b.append(el('time', '', day(n.date)), el('b', '', n.title[lang()]), el('span', '', n.text[lang()]));
    b.addEventListener('click', () => { active = i; renderScene(); restartRotation(); });
    li.append(b);
    return li;
  }));
  $('changes').replaceChildren(...(changes.length ? changes.map((c) => {
    const li = el('li');
    if (isNewSince(c, prefs.since ?? BUILD_TIME)) li.append(el('em', '', t('fresh')));
    li.append(el('span', '', c.title), el('time', '', day(c.date)));
    return li;
  }) : [el('li', 'empty', t('noChanges'))]));
  renderScene();
}

// ---------- Ablauf ----------

async function check() {
  phase = 'checking';
  render();
  try {
    const raw = await invoke('fetch_manifest');
    const found = parseManifest(raw);
    if (!found) throw new Error('latest.json ohne Versionsangabe');
    manifest = found;
    write(CACHE, found);
  } catch (e) {
    console.warn('Update-Suche', e);
    if (phase === 'checking') { phase = 'offline'; render(); }
    return;
  }
  if (phase !== 'checking') return; // schon auf "Spielen" geklickt
  const justUpdated = await invoke<boolean>('after_update').catch(() => true);
  if (phase !== 'checking') return;
  const plan = planUpdate(manifest, { build: BUILD_ID, builtAt: BUILD_TIME }, prefs.auto, justUpdated);
  again = plan === 'offer' && prefs.auto;
  phase = plan === 'current' ? 'current' : 'offer';
  render();
  if (plan === 'install') await install();
}

async function install() {
  phase = 'loading';
  percent = 0;
  renderState();
  const progress = new Channel<{ done: number; total: number }>();
  progress.onmessage = ({ done, total }) => {
    if (phase !== 'loading') return;
    percent = total ? Math.floor((done / total) * 100) : 0;
    if (done >= total) phase = 'installing';
    renderState();
  };
  try {
    await invoke('install_update', { progress });
    phase = 'installing';
  } catch (e) {
    if (e === 'cancelled') return; // abgebrochen, weil das Spiel startet
    const key = `err_${e}` as Key;
    error = ['err_offline', 'err_checksum', 'err_write', 'err_install'].includes(key) ? key : 'err_other';
    phase = 'failed';
  }
  renderState();
}

async function play() {
  if (!app) { location.href = './index.html'; return; }
  phase = 'starting';
  renderState();
  try { await invoke('start_game'); } catch (e) { console.warn(e); error = 'err_start'; phase = 'failed'; renderState(); }
}

$('primary').addEventListener('click', () => {
  if (phase === 'offer') void install();
  // Fehlgeschlagenes Update: neu nachsehen, falls inzwischen eine andere Fassung bereitliegt
  else if (phase === 'failed' && error !== 'err_start') void check().then(() => { if (phase === 'offer') void install(); });
  else void play();
});
$('secondary').addEventListener('click', () => void play());
$('manual').addEventListener('click', () => void invoke('open_download_page'));
$('auto').addEventListener('change', () => { prefs.auto = $<HTMLInputElement>('auto').checked; write(PREFS, prefs); });
$('lang').addEventListener('click', () => { setLang(lang() === 'de' ? 'en' : 'de'); render(); });
for (const k of ['news', 'changes'] as const) $(`tab-${k}`).addEventListener('click', () => { tab = k; render(); });
document.querySelector('[role=tablist]')!.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes((e as KeyboardEvent).key)) return;
  tab = tab === 'news' ? 'changes' : 'news';
  render();
  $(`tab-${tab}`).focus();
});

$('bar').hidden = $('autoRow').hidden = !app;
$('minimize').append(createElement(Minus));
$('close').append(createElement(X));
$('minimize').addEventListener('click', () => void getCurrentWindow().minimize());
$('close').addEventListener('click', () => void getCurrentWindow().close());

$('scenes').append(...Object.entries(images).map(([k, src]) => { const img = el('img'); img.src = src; img.alt = ''; img.dataset.k = k; return img; }));
let rotation = 0;
function restartRotation() {
  clearInterval(rotation);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) rotation = window.setInterval(() => { active++; renderScene(); }, 12_000);
}

render();
restartRotation();
$('primary').focus({ preventScroll: true });
new IdbSaveStore().list().then(([s]) => { if (s) { last = { game: s.gameDate, saved: s.savedAt }; render(); } }).catch(() => { /* noch nie gespielt */ });
if (app) void check();
