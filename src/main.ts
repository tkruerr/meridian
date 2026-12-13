import { createElement, Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar, Save, FolderOpen, Download, Upload, Trash2, X, Volume2, VolumeX } from 'lucide';
import { loadScenario } from './data/scenario';
import { MapView, armyPos, CELL } from './render/map';
import { applyCommand, atWar, canDeclareWar, createGame, dateOf, hasTruce, recruitCost, tick, type GameEvent, type GameState } from './sim';
import { IdbSaveStore, SaveError, autosave, exportSlot, importFile, loadFromSlot, requestPersistence, saveToSlot, type SaveEntry } from './save';
import { initI18n, lang, setLang, t } from './ui/i18n';
import { registerOffline } from './ui/offline';
import { audio, type Sfx } from './ui/audio';

const SPEEDS = [0, 2, 4, 10, 20]; // Spieltage pro Sekunde: Pause, 1×, 2×, 5×, 10× (1× = 2 Tage/s)
const SPEED_LABELS = ['', '1×', '2×', '5×', '10×'];
const ICONS = { Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar, Save, FolderOpen, Download, Upload, Trash2, X, Volume2, VolumeX };
const icon = (n: keyof typeof ICONS) => { const e = createElement(ICONS[n]); e.setAttribute('class', 'i'); return e.outerHTML; };
const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (v: number) => {
  const a = Math.abs(v);
  const loc = lang() === 'de' ? 'de-DE' : 'en-US';
  if (a >= 1e9) return (v / 1e9).toLocaleString(loc, { maximumFractionDigits: 1 }) + (lang() === 'de' ? ' Mrd.' : 'B');
  if (a >= 1e6) return (v / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 }) + (lang() === 'de' ? ' Mio.' : 'M');
  if (a >= 1e4) return Math.round(v / 1e3).toLocaleString(loc) + (lang() === 'de' ? ' Tsd.' : 'k');
  return v.toLocaleString(loc, { maximumFractionDigits: a < 10 ? 1 : 0 });
};
const rgb = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`;

let s: GameState;
const view = new MapView();
let speed = 0;
let lastSpeed = 1;
let started = false;
const selected = new Set<number>();
const log: { day: number; key: string; ids: Record<string, number>; cls: string }[] = [];
let gameOver = false;
// Solange eine Maustaste auf der Oberfläche gedrückt ist, wird sie nicht neu aufgebaut,
// sonst verschwindet der Knopf zwischen Drücken und Loslassen und der Klick geht verloren.
let uiHeld = false;
let pending: '' | 'dynamic' | 'full' = '';
const offers = new Set<number>();
const ui = document.getElementById('ui')!;

// Spielstände
const AUTOSAVE_DAYS = 30;
const store = new IdbSaveStore();
let saves: SaveEntry[] = [];
let savesOpen = false;
let saveMsg = '';
let pendingDelete = '';
let lastAutosave = 0;
let saving = false;
let persistAsked = false;
// Klang
let soundOpen = false;
const soundPanel = Object.assign(document.createElement('div'), { className: 'sound', hidden: true });
soundPanel.setAttribute('role', 'dialog');
let battling = new Set<number>();

const fileInput = Object.assign(document.createElement('input'), { type: 'file', accept: '.meridian', hidden: true });

async function boot() {
  initI18n();
  document.documentElement.lang = lang();
  const scn = await loadScenario('modern');
  s = createGame(scn, (Date.now() % 1e9) | 0);
  await view.init(document.getElementById('map')!, s);
  bindInput();
  render();
  void refreshSaves();
  let acc = 0, last = performance.now();
  view.app.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (started && speed > 0) {
      acc += dt * SPEEDS[speed];
      let steps = 0;
      while (acc >= 1 && steps < 4) {
        tick(s);
        handleEvents(s.events);
        battleSounds();
        acc -= 1;
        steps++;
      }
      if (steps === 4) acc = 0;
      if (steps) renderDynamic();
      if (s.day - lastAutosave >= AUTOSAVE_DAYS) void doAutosave();
    }
    view.update(s, selected);
  });
}

// Neue Gefechte eigener Armeen hörbar machen und die Musikstimmung an Kriege anpassen.
function battleSounds() {
  const p = s.player;
  const now = new Set<number>();
  if (p >= 0) for (const a of s.armies) if (a.owner === p && a.battle) now.add(a.id);
  for (const id of now) if (!battling.has(id)) { audio.play('battle'); break; }
  battling = now;
  audio.setMood(p >= 0 && s.wars.some((w) => w.a === p || w.b === p) ? 'war' : 'peace');
}

function name(id: number) { return s.countries[id]?.name[lang()] ?? '?'; }

function handleEvents(evs: GameEvent[]) {
  const p = s.player;
  for (const e of evs) {
    const snd = eventSound(e, p);
    if (snd) audio.play(snd);
    let key = '', cls = '';
    let ids: Record<string, number> = {};
    switch (e.type) {
      case 'war': key = 'ev_war'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'bad' : ''; break;
      case 'peace': key = 'ev_peace'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'good' : ''; offers.delete(e.a === p ? e.b : e.a); break;
      case 'capital': key = 'ev_capital'; ids = { by: e.by, c: e.country }; cls = e.country === p ? 'bad' : e.by === p ? 'good' : ''; break;
      case 'eliminated':
        key = 'ev_eliminated'; ids = { c: e.country }; cls = e.country === p ? 'bad' : '';
        offers.delete(e.country);
        if (p >= 0 && e.country === p) { gameOver = true; speed = 0; selected.clear(); }
        break;
      case 'peaceOffer': if (e.to === p) offers.add(e.from); break;
      case 'peaceRejected': if (e.from === p || e.to === p) { key = 'ev_peaceRejected'; ids = { from: e.from, to: e.to }; } break;
      case 'armyDestroyed': if (e.owner === p) { key = 'ev_armyDestroyed'; cls = 'bad'; selected.delete(e.armyId); } break;
      case 'recruitFailed': key = 'ev_recruitFailed_' + e.reason; cls = 'bad'; break;
      case 'noPath': if (e.owner === p) { key = 'ev_noPath'; cls = 'bad'; } break;
    }
    if (!key) continue;
    if (p >= 0 && !cls && !['war', 'peace', 'capital', 'eliminated'].includes(e.type)) continue;
    log.unshift({ day: s.day, key, ids, cls });
  }
  log.length = Math.min(log.length, 60);
  if (evs.length) render();
}

function eventSound(e: GameEvent, p: number): Sfx | null {
  if (p < 0) return null; // Zuschauer: nur Musik
  switch (e.type) {
    case 'war': return e.a === p || e.b === p ? 'war' : null;
    case 'peace': return e.a === p || e.b === p ? 'peace' : null;
    case 'capital': return e.by === p ? 'triumph' : e.country === p ? 'alarm' : null;
    case 'eliminated': return e.country === p ? 'alarm' : e.by === p ? 'triumph' : null;
    case 'peaceOffer': return e.to === p ? 'notify' : null;
    case 'armyDestroyed': return e.owner === p ? 'loss' : null;
    case 'recruitFailed': return e.country === p ? 'deny' : null;
    case 'noPath': return e.owner === p ? 'deny' : null;
    default: return null;
  }
}

// Diese Knöpfe haben einen eigenen Klang (über Ereignisse oder direkt), sonst gibt es einen Klick.
const OWN_SOUND = new Set(['war', 'recruit', 'accept']);

function bindInput() {
  // Browser erlauben Ton erst nach einer Nutzergeste.
  const unlock = () => audio.unlock();
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  let downAt: { x: number; y: number } | null = null;
  const el = view.app.canvas;
  el.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  el.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    const r = el.getBoundingClientRect();
    onTap(e.clientX - r.left, e.clientY - r.top, e.shiftKey);
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.code === 'Space') { e.preventDefault(); if (!gameOver) setSpeed(speed ? 0 : lastSpeed); }
    else if (e.key >= '1' && e.key <= '4') { if (!gameOver) setSpeed(Number(e.key)); }
    else if (e.key === 'Escape') { selected.clear(); soundOpen = false; renderSound(); render(); }
    else if (e.key === 'm' || e.key === 'M') audio.set({ muted: !audio.settings.muted });
  });
  ui.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('button')) uiHeld = true; });
  const release = () => {
    if (!uiHeld) return;
    uiHeld = false;
    // erst nach dem click-Ereignis neu aufbauen
    setTimeout(() => {
      const p = pending;
      pending = '';
      if (p === 'full') render(); else if (p === 'dynamic') renderDynamic();
    }, 0);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  ui.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const a = b.dataset.a!, v = Number(b.dataset.v);
    if (!OWN_SOUND.has(a)) audio.play('click');
    if (b.dataset.id !== undefined) void actSave(a, b.dataset.id);
    else act(a, v);
  });
  document.body.append(fileInput, soundPanel);
  soundPanel.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    const k = el.name as 'master' | 'music' | 'sfx' | 'muted';
    if (k === 'muted') audio.set({ muted: el.checked });
    else audio.set({ [k]: Number(el.value) / 100 });
  });
  soundPanel.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button[data-a=sound]')) { soundOpen = false; renderSound(); render(); }
  });
  audio.onChange(() => { renderDynamic(); syncSound(); });
  fileInput.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    fileInput.value = '';
    if (f) void importSave(f);
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    const f = e.dataTransfer?.files[0];
    if (f) void importSave(f);
  });
}

// ---------- Speichern und Laden ----------

async function refreshSaves() {
  try { saves = await store.list(); } catch (e) { console.error(e); saves = []; }
  render();
}

function saveError(e: unknown): string {
  console.error(e);
  return e instanceof SaveError ? t('err_' + e.code) : t('err_corrupt');
}

async function afterSave() {
  if (!persistAsked) { persistAsked = true; void requestPersistence(); }
  await refreshSaves();
}

async function doAutosave() {
  if (saving) return;
  saving = true;
  lastAutosave = s.day;
  try { await autosave(store, s); await afterSave(); } catch (e) { console.error(e); } finally { saving = false; }
}

async function saveNow() {
  const who = s.player >= 0 ? name(s.player) : t('watch');
  try {
    await saveToSlot(store, `slot-${Date.now().toString(36)}`, s, who);
    saveMsg = t('saved');
  } catch (e) { saveMsg = saveError(e); }
  await afterSave();
}

async function importSave(f: Blob) {
  try { await importFile(store, f); saveMsg = t('imported'); } catch (e) { saveMsg = saveError(e); }
  savesOpen = true;
  await refreshSaves();
}

async function actSave(a: string, id: string) {
  if (a !== 'del') pendingDelete = '';
  try {
    if (a === 'load') {
      const r = await loadFromSlot(store, id);
      s = r.state;
      started = true;
      gameOver = false;
      speed = 0;
      selected.clear();
      offers.clear();
      log.length = 0;
      view.selectedCountry = -1;
      view.invalidate();
      lastAutosave = s.day;
      savesOpen = false;
      saveMsg = r.migrated ? t('migrated') : '';
    } else if (a === 'export') await exportSlot(store, id);
    else if (a === 'del') {
      if (pendingDelete === id) { await store.delete(id); pendingDelete = ''; } else pendingDelete = id;
    }
  } catch (e) { saveMsg = saveError(e); }
  await refreshSaves();
}

function onTap(sx: number, sy: number, shift: boolean) {
  const cell = view.cellAt(s, sx, sy);
  // Armee in der Nähe?
  const p = view.viewport.toWorld(sx, sy);
  let hit = -1, best = Infinity;
  for (const a of s.armies) {
    if (a.owner !== s.player) continue;
    const [x, y] = armyPos(s, a.cell, a.next, a.progress, s.W);
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < Math.max(CELL * 1.6, 14 / view.viewport.scale.x) && d < best) { best = d; hit = a.id; }
  }
  if (hit >= 0) {
    if (!shift) selected.clear();
    if (selected.has(hit)) selected.delete(hit); else { selected.add(hit); audio.play('select'); }
    render();
    return;
  }
  if (cell < 0) return;
  const o = s.owner[cell];
  const neutral = o !== 0xffff && o !== s.player && !atWar(s, s.player, o);
  if (selected.size && started && !neutral) {
    applyCommand(s, s.player, { t: 'move', ids: [...selected], cell });
    if (!s.events.some((e) => e.type === 'noPath')) audio.play('move');
    handleEvents(s.events.splice(0));
    return;
  }
  view.selectedCountry = o === 0xffff ? -1 : o;
  view.invalidate();
  render();
}

function setSpeed(v: number) { speed = v; if (v) lastSpeed = v; render(); }

function act(a: string, v: number) {
  const p = s.player;
  switch (a) {
    case 'speed': if (gameOver) return; setSpeed(v); return;
    case 'spectate': gameOver = false; s.player = -1; selected.clear(); offers.clear(); view.selectedCountry = -1; view.invalidate(); setSpeed(1); return;
    case 'restart': location.reload(); return;
    case 'sound': soundOpen = !soundOpen; renderSound(); break;
    case 'saves': savesOpen = !savesOpen; saveMsg = ''; pendingDelete = ''; break;
    case 'save': void saveNow(); return;
    case 'import': fileInput.click(); return;
    case 'lang': setLang(lang() === 'de' ? 'en' : 'de'); document.documentElement.lang = lang(); view.invalidate(); renderSound(); break;
    case 'play': s.player = v; started = true; speed = 1; view.invalidate(); break;
    case 'watch': s.player = -1; started = true; speed = 1; break;
    case 'recruit': { const army = applyCommand(s, p, { t: 'recruit' }); if (army) { audio.play('recruit'); const last = s.armies[s.armies.length - 1]; selected.clear(); selected.add(last.id); } break; }
    case 'war': applyCommand(s, p, { t: 'declareWar', target: v }); view.invalidate(); break;
    case 'peace': applyCommand(s, p, { t: 'offerPeace', target: v }); break;
    case 'accept': applyCommand(s, p, { t: 'acceptPeace', target: v }); offers.delete(v); view.invalidate(); break;
    case 'reject': applyCommand(s, p, { t: 'rejectPeace', target: v }); offers.delete(v); break;
    case 'all': selected.clear(); for (const x of s.armies) if (x.owner === p) selected.add(x.id); break;
    case 'deselect': selected.clear(); break;
    case 'merge': applyCommand(s, p, { t: 'merge', ids: [...selected] }); pruneSel(); break;
    case 'split': for (const id of [...selected]) applyCommand(s, p, { t: 'split', id }); break;
    case 'disband': for (const id of [...selected]) applyCommand(s, p, { t: 'disband', id }); pruneSel(); break;
  }
  handleEvents(s.events.splice(0));
  render();
}

function pruneSel() { for (const id of [...selected]) if (!s.armies.some((a) => a.id === id)) selected.delete(id); }

// ---------- Oberfläche ----------

function render() {
  if (uiHeld) { pending = 'full'; return; }
  pruneSel();
  const parts: string[] = [];
  parts.push(`<div class="top">${topBar()}</div>`);
  if (!started) parts.push(startPanel());
  else {
    const side = sidePanel();
    if (side) parts.push(`<div class="side">${side}</div>`);
    for (const f of offers) parts.push(`<div class="offer">${esc(t('offer', { from: name(f) }))}<button data-a="accept" data-v="${f}">${icon('Handshake')}${esc(t('accept'))}</button><button data-a="reject" data-v="${f}">${esc(t('reject'))}</button></div>`);
    if (log.length) parts.push(`<div class="log">${log.slice(0, 30).map((l) => `<p class="${l.cls}"><span class="d">${esc(dateOf(s, l.day))}</span>${esc(logText(l))}</p>`).join('')}</div>`);
    if (gameOver) parts.push(`<div class="start over" role="dialog"><h1>${esc(t('overTitle'))}</h1><p>${esc(t('overText', { name: name(s.player), date: dateOf(s) }))}</p>
      <div class="row"><button data-a="spectate">${esc(t('overWatch'))}</button><button data-a="restart" aria-pressed="true">${icon('Play')}${esc(t('overRestart'))}</button></div></div>`);
  }
  if (savesOpen) parts.push(savesPanel());
  ui.innerHTML = parts.join('');
}

function savesPanel(): string {
  const when = (iso: string) => new Date(iso).toLocaleString(lang() === 'de' ? 'de-DE' : 'en-US', { dateStyle: 'short', timeStyle: 'short' });
  const items = saves.filter((e) => e.kind !== 'backup').map((e) => `<li><div><b>${esc(e.name)}</b>
      <span class="hint">${esc(e.gameDate)}${e.player ? ' · ' + esc(e.player) : ''} · ${esc(when(e.savedAt))} · v${esc(e.gameVersion)}</span></div>
      <div class="row"><button data-a="load" data-id="${esc(e.id)}">${icon('FolderOpen')}${esc(t('load'))}</button>
      <button data-a="export" data-id="${esc(e.id)}" title="${esc(t('export'))}" aria-label="${esc(t('export'))}">${icon('Download')}</button>
      <button data-a="del" data-id="${esc(e.id)}" ${pendingDelete === e.id ? 'class="war"' : ''} aria-label="${esc(t('del'))}">${icon('Trash2')}${pendingDelete === e.id ? esc(t('delConfirm')) : ''}</button></div></li>`);
  return `<div class="saves" role="dialog" aria-label="${esc(t('saves'))}">
    <h2>${icon('Save')}${esc(t('saves'))}<span class="grow"></span><button data-a="saves" aria-label="${esc(t('close'))}">${icon('X')}</button></h2>
    <div class="row">${started ? `<button data-a="save" aria-pressed="true">${icon('Save')}${esc(t('saveNow'))}</button>` : ''}<button data-a="import">${icon('Upload')}${esc(t('import'))}</button></div>
    ${saveMsg ? `<p class="msg">${esc(saveMsg)}</p>` : ''}
    ${items.length ? `<ul>${items.join('')}</ul>` : `<p class="hint">${esc(t('noSaves'))}</p>`}
    <p class="hint">${esc(t('backupHint'))}</p></div>`;
}

// Das Klangmenü liegt außerhalb von #ui, damit Schieberegler beim Neuzeichnen nicht verloren gehen.
function renderSound() {
  soundPanel.hidden = !soundOpen;
  if (!soundOpen) return;
  soundPanel.setAttribute('aria-label', t('sound'));
  const st = audio.settings;
  const slider = (k: 'master' | 'music' | 'sfx') => `<label><span>${esc(t('vol_' + k))}</span>
    <input type="range" name="${k}" min="0" max="100" step="5" value="${Math.round(st[k] * 100)}"><output>${Math.round(st[k] * 100)}</output></label>`;
  soundPanel.innerHTML = `<h2>${icon('Volume2')}${esc(t('sound'))}<span class="grow"></span><button data-a="sound" aria-label="${esc(t('close'))}">${icon('X')}</button></h2>
    ${slider('master')}${slider('music')}${slider('sfx')}
    <label class="check"><input type="checkbox" name="muted" ${st.muted ? 'checked' : ''}><span>${esc(t('mute'))}</span></label>
    <p class="hint">${esc(t('soundHint'))}</p>`;
}

// Nur Werte nachziehen (z. B. nach Taste M), ohne die Regler neu zu bauen.
function syncSound() {
  if (!soundOpen) return;
  for (const el of soundPanel.querySelectorAll('input')) {
    const k = el.name as 'master' | 'music' | 'sfx' | 'muted';
    if (k === 'muted') el.checked = audio.settings.muted;
    else { el.value = String(Math.round(audio.settings[k] * 100)); el.nextElementSibling!.textContent = el.value; }
  }
}

function logText(l: (typeof log)[number]): string {
  const o: Record<string, string> = {};
  for (const k in l.ids) o[k] = name(l.ids[k]);
  return t(l.key, o);
}

/** Aktualisiert Leiste und Seitenpanel, aber nur, wenn sich ihr Inhalt wirklich geändert hat. */
function renderDynamic() {
  if (uiHeld) { if (!pending) pending = 'dynamic'; return; }
  pruneSel();
  const top = ui.querySelector('.top');
  if (top) { const h = topBar(); if (top.getAttribute('data-h') !== h) { top.innerHTML = h; top.setAttribute('data-h', h); } }
  const side = ui.querySelector('.side');
  if (side) { const h = sidePanel(); if (side.getAttribute('data-h') !== h) { side.innerHTML = h; side.setAttribute('data-h', h); } }
}

function topBar(): string {
  const p = s.player;
  const sp = SPEEDS.map((_, i) => { const tip = esc(i === 0 ? t('pauseKey') : t('speedKey', { n: i, days: SPEEDS[i] })); return `<button data-a="speed" data-v="${i}" aria-pressed="${speed === i}" title="${tip}" aria-label="${tip}">${i === 0 ? icon('Pause') : (i === 1 ? icon('Play') : icon('FastForward')) + SPEED_LABELS[i]}</button>`; }).join('');
  let stats = '';
  if (p >= 0 && !s.countries[p].alive) {
    const c = s.countries[p];
    stats = `<span class="stat"><span class="flag" style="background:${rgb(c.color)}"></span><b>${esc(c.name[lang()])}</b> ✝</span>`;
  } else if (p >= 0) {
    const c = s.countries[p], st = s.stats[p];
    const armyBtn = c.alive && st.armies > 0
      ? `<button class="stat" data-a="all" title="${esc(t('selectAll'))}" aria-label="${esc(t('selectAll'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b></button>`
      : `<span class="stat" title="${esc(t('army'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b></span>`;
    stats = `<span class="stat"><span class="flag" style="background:${rgb(c.color)}"></span><b>${esc(c.name[lang()])}</b></span>
      <span class="stat" title="${esc(t('gold'))}">${icon('Coins')}<b>${fmt(c.treasury)}</b> (${st.income - st.upkeep >= 0 ? '+' : ''}${fmt(st.income - st.upkeep)})</span>
      <span class="stat" title="${esc(t('manpower'))}">${icon('Users')}<b>${fmt(c.manpower)}</b></span>
      ${armyBtn}`;
  } else stats = `<span class="stat"><img src="./logo/meridian-icon-hell.svg" alt="" class="mark"><b>meridian</b></span>`;
  return `${stats}<span class="grow"></span><span class="stat">${icon('Calendar')}${esc(dateOf(s))}</span>
    <span class="speed">${sp}</span><button data-a="saves" aria-pressed="${savesOpen}" title="${esc(t('saves'))}" aria-label="${esc(t('saves'))}">${icon('Save')}</button><button data-a="sound" aria-pressed="${soundOpen}" title="${esc(t('sound'))} (M)" aria-label="${esc(t('sound'))}">${icon(audio.settings.muted ? 'VolumeX' : 'Volume2')}</button><button data-a="lang">${icon('Languages')}${esc(t('lang'))}</button>`;
}

function startPanel(): string {
  const c = view.selectedCountry;
  return `<div class="start"><h1><img src="./logo/meridian-dunkel.svg" alt="meridian" class="logo"></h1><p>${esc(t('pick'))}</p>
    ${c >= 0 ? `<div class="row"><button data-a="play" data-v="${c}" aria-pressed="true">${icon('Play')}${esc(t('play', { name: name(c) }))}</button></div>` : ''}
    <div class="row"><button data-a="watch">${esc(t('watch'))}</button>${saves.some((e) => e.kind !== 'backup') ? `<button data-a="saves">${icon('FolderOpen')}${esc(t('loadGame'))}</button>` : ''}</div><p class="hint">${esc(t('help'))}</p></div>`;
}

function sidePanel(): string {
  const p = s.player;
  const out: string[] = [];
  if (gameOver) return '';
  const list = s.armies.filter((a) => selected.has(a.id));
  if (list.length && p >= 0) {
    const men = list.reduce((x, a) => x + a.strength, 0);
    out.push(`<h2>${icon('Shield')}${esc(t('armies', { n: list.length, men: fmt(men) }))}</h2><p class="hint">${esc(t('armyHint'))}</p>
      <div class="row"><button data-a="merge" ${list.length < 2 ? 'disabled' : ''}>${esc(t('merge'))}</button><button data-a="split">${esc(t('split'))}</button><button data-a="disband">${esc(t('disband'))}</button><button data-a="deselect">${esc(t('deselect'))}</button></div>`);
  }
  const c = view.selectedCountry;
  if (c >= 0) {
    const k = s.countries[c], st = s.stats[c];
    out.push(`<h2><span class="flag" style="width:16px;height:16px;border-radius:3px;background:${rgb(k.color)}"></span>${esc(k.name[lang()])}</h2>
      <dl><dt>${esc(t('pop'))}</dt><dd>${fmt(st.pop)}</dd>
      <dt>${esc(t('cells'))}</dt><dd>${fmt(st.area)} ${esc(t('area'))}</dd>
      <dt>${esc(t('income'))}</dt><dd>${fmt(st.income)}</dd>
      <dt>${esc(t('army'))}</dt><dd>${fmt(st.armyStrength)}</dd>
      <dt>${esc(t('tech'))}</dt><dd>${k.tech.toFixed(2)}</dd>
      ${c === p ? '' : p >= 0 && atWar(s, p, c) ? `<dt>${esc(t('atWar'))}</dt><dd>⚔</dd>` : p >= 0 && hasTruce(s, p, c) ? `<dt>${esc(t('truce'))}</dt><dd>✓</dd>` : ''}</dl>`);
    if (started && p >= 0) {
      if (c === p) out.push(`<div class="row"><button data-a="recruit">${icon('Plus')}${esc(t('recruit', { cost: fmt(recruitCost(s, p)) }))}</button><button data-a="all">${esc(t('selectAll'))}</button></div>`);
      else if (atWar(s, p, c)) out.push(`<div class="row"><button data-a="peace" data-v="${c}">${icon('Handshake')}${esc(t('peace'))}</button></div>`);
      else out.push(`<div class="row"><button class="war" data-a="war" data-v="${c}" ${canDeclareWar(s, p, c) ? '' : 'disabled'}>${icon('Swords')}${esc(t('declare'))}</button></div>`);
    }
  } else if (started && p >= 0 && !selected.size) {
    out.push(`<div class="row"><button data-a="recruit">${icon('Plus')}${esc(t('recruit', { cost: fmt(recruitCost(s, p)) }))}</button><button data-a="all">${esc(t('selectAll'))}</button></div><p class="hint">${esc(t('help'))}</p>`);
  }
  return out.join('');
}

registerOffline();
boot().catch((e) => { ui.innerHTML = `<p id="loading">${esc(e?.message ?? e)}</p>`; console.error(e); });
