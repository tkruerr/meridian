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
import { ChevronLeft, ChevronRight, createElement, Minus, X } from 'lucide';
import { gfxLevel } from '../render/quality';
import { Scene, type SceneKind } from '../render/scenes';
import { IdbSaveStore } from '../save/store';
import { BUILD_ID, BUILD_TIME, GAME_VERSION } from '../save/version';
import { isDesktopApp } from '../ui/platform';
import { isNewSince, mixNews, parseManifest, parseNews, planUpdate, type Manifest } from './manifest';
import bundledNews from './news.json';
import { day, lang, setLang, t, type Key } from './texts';

type Phase = 'idle' | 'checking' | 'current' | 'offline' | 'offer' | 'loading' | 'installing' | 'failed' | 'starting';
interface Prefs { auto: boolean; build: string; builtAt: string; since: string | null }

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const app = isDesktopApp();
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
let last: { id: string; game: string } | null = null;

const NEWS_SHOWN = 30; // Hunderte Karten liest niemand, und sie bremsen jeden Neuaufbau; alles Übrige steht unter „Änderungen“
const news = () => {
  // Nach einem Update kann die gemerkte Fassung älter sein als die mitgelieferte
  const m = manifest && Date.parse(manifest.builtAt) >= (Date.parse(BUILD_TIME) || 0) ? manifest.news : [];
  return mixNews((m.length ? m : parseNews(bundledNews)).slice(0, NEWS_SHOWN * 2)).slice(0, NEWS_SHOWN);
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
  const waiting = updating || phase === 'loading';
  secondary.hidden = phase === 'installing' || phase === 'starting' || !(waiting || last);
  secondary.textContent = t(waiting ? 'playAnyway' : 'resume');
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
  showScene(list[active]?.image ?? 'land');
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
  $('last').textContent = last ? t('last', { g: day(last.game) }) : '';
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
    b.append(el('time', '', day(n.date)), el('b', '', n.title[lang()]), el('span', '', n.text[lang()]), thumb(n.image));
    b.addEventListener('click', () => { active = i; renderScene(); restartRotation(); });
    li.append(b);
    return li;
  }));
  $('pager').hidden = tab !== 'news';
  $('older').title = $('older').ariaLabel = t('older');
  $('newer').title = $('newer').ariaLabel = t('newer');
  $('changes').replaceChildren(...(changes.length ? changes.map((c) => {
    const li = el('li');
    if (isNewSince(c, prefs.since ?? BUILD_TIME)) li.append(el('em', '', t('fresh')));
    li.append(el('span', '', c.title), el('time', '', day(c.date)));
    return li;
  }) : [el('li', 'empty', t('noChanges'))]));
  renderScene();
  renderPager();
}

/** Drei Karten weiterblättern; am Rand wird der jeweilige Pfeil blass. */
function leaf(dir: 1 | -1) {
  const box = $('news');
  box.scrollBy({ left: dir * (box.clientWidth + 24), behavior: still ? 'auto' : 'smooth' });
  clearInterval(rotation); // wer blättert, liest: nicht zurückspringen
}
function renderPager() {
  const box = $('news'), n = box.children.length, w = (box.clientWidth + 24) / 3, first = Math.round(box.scrollLeft / w);
  $<HTMLButtonElement>('newer').disabled = first <= 0;
  $<HTMLButtonElement>('older').disabled = first + 3 >= n;
  $('where').textContent = t('where', { a: first + 1, b: Math.min(n, first + 3), n });
}

// ---------- Szene ----------

const thumbs = new Map<SceneKind, string>();
/** Kleines Standbild der Szene unter der Meldung, einmal gezeichnet; der Platz dafür entscheidet, ob es zu sehen ist. */
function thumb(kind: SceneKind): HTMLElement {
  const box = el('i', 'thumb');
  if (!thumbs.has(kind)) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 260;
    new Scene(kind, 640, 260, 1, 0.62, 0.76).draw(c.getContext('2d')!, 6.1);
    thumbs.set(kind, `url(${c.toDataURL('image/webp', 0.86)})`);
  }
  box.style.backgroundImage = thumbs.get(kind)!;
  return box;
}

const canvas = $<HTMLCanvasElement>('scene');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || gfxLevel() === 0;
let scene: Scene | null = null;
let wanted: SceneKind = 'land';
let changedAt = -Infinity;
let painted = 0;

function showScene(kind: SceneKind) {
  if (kind === wanted && scene) return;
  wanted = kind;
  if (scene) changedAt = performance.now(); // beim Öffnen ohne Blende
  if (still || !scene) paint(performance.now());
}

/** Wechselt über Schwarzblau: erst abdunkeln, dann die neue Szene bauen und aufhellen. */
function paint(now: number) {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1.5, devicePixelRatio || 1), half = 450;
  if (!w || !h) return;
  const width = Math.round(w * k), height = Math.round(h * k);
  const resized = canvas.width !== width || canvas.height !== height;
  if (resized) { canvas.width = width; canvas.height = height; }
  const age = now - changedAt;
  if (!scene || resized || (scene.kind !== wanted && (still || age >= half))) scene = new Scene(wanted, w, h, k, 0.66, 0.78);
  const c = canvas.getContext('2d')!;
  c.setTransform(k, 0, 0, k, 0, 0);
  scene.draw(c, still ? 6.1 : now / 1000 + 6);
  const dark = still ? 0 : Math.max(0, 1 - Math.abs(age - half) / half);
  if (dark) { c.fillStyle = `rgba(7,14,26,${dark})`; c.fillRect(0, 0, w, h); }
}

function animate(now: number) {
  requestAnimationFrame(animate);
  if (now - painted < 30) return; // rund 30 Bilder je Sekunde, wie auf dem Startbildschirm
  painted = now;
  paint(now);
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

/** Spiel öffnen, auf Wunsch gleich im letzten Spielstand (main.ts liest die Kennung einmal aus). */
async function play(resume = false) {
  try { if (resume && last) localStorage.setItem('meridian.resume', last.id); else localStorage.removeItem('meridian.resume'); } catch { /* dann eben Startbildschirm */ }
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
$('secondary').addEventListener('click', () => void play(['idle', 'checking', 'current', 'offline'].includes(phase) || error === 'err_start' && phase === 'failed'));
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
$('newer').append(createElement(ChevronLeft));
$('older').append(createElement(ChevronRight));
$('newer').addEventListener('click', () => leaf(-1));
$('older').addEventListener('click', () => leaf(1));
$('news').addEventListener('scroll', renderPager, { passive: true });
addEventListener('resize', renderPager);
// Das Mausrad blättert seitwärts; im schmalen Fenster stehen die Karten untereinander, dort rollt die Seite
let wheeled = 0;
$('news').addEventListener('wheel', (e) => {
  const box = $('news');
  if (e.deltaX || !e.deltaY || box.scrollWidth <= box.clientWidth) return;
  e.preventDefault();
  if (e.timeStamp - wheeled > 400) { wheeled = e.timeStamp; leaf(e.deltaY > 0 ? 1 : -1); } // ein Dreh blättert eine Seite, nicht zehn
}, { passive: false });
$('minimize').addEventListener('click', () => void getCurrentWindow().minimize());
$('close').addEventListener('click', () => void getCurrentWindow().close());

let rotation = 0;
function restartRotation() {
  clearInterval(rotation);
  if (!still) rotation = window.setInterval(() => { active++; renderScene(); }, 12_000);
}

render();
if (still) addEventListener('resize', () => paint(0)); else requestAnimationFrame(animate);
restartRotation();
$('primary').focus({ preventScroll: true });
new IdbSaveStore().list().then(([s]) => { if (s) { last = { id: s.id, game: s.gameDate }; render(); } }).catch(() => { /* noch nie gespielt */ });
if (app) void check();
