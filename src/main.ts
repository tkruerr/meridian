import { createElement, Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar, Save, FolderOpen, Download, Upload, Trash2, X, Trophy, Target, Crown, HeartHandshake } from 'lucide';
import { loadScenario } from './data/scenario';
import { MapView, armyPos, CELL } from './render/map';
import {
  CONTINENTS, allied, alliesOf, applyCommand, atWar, canAlly, canDeclareWar, canImproveRelations, canVassalize, createGame, dateOf,
  goalContinent, goalProgress, goalYears, hasTruce, improveCost, ranking, recruitCost, relation, tick, vassalsOf,
  type GameEvent, type GameState, type VictoryGoal, type VictoryGoalType,
} from './sim';
import { IdbSaveStore, SaveError, autosave, exportSlot, importFile, loadFromSlot, requestPersistence, saveToSlot, type SaveEntry } from './save';
import { initI18n, lang, setLang, t } from './ui/i18n';
import { registerOffline } from './ui/offline';

const SPEEDS = [0, 2, 4, 10, 20]; // Spieltage pro Sekunde: Pause, 1×, 2×, 5×, 10× (1× = 2 Tage/s)
const SPEED_LABELS = ['', '1×', '2×', '5×', '10×'];
const ICONS = { Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar, Save, FolderOpen, Download, Upload, Trash2, X, Trophy, Target, Crown, HeartHandshake };
const GOALS: VictoryGoalType[] = ['endless', 'domination', 'continent', 'prosperity', 'survival', 'timeLimit'];
const GOAL_YEARS = [10, 25, 50, 100];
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
const log: { day: number; text: string; cls: string }[] = [];
type OfferKind = 'peace' | 'vassal' | 'alliance';
let offers: { from: number; kind: OfferKind }[] = [];
const addOffer = (from: number, kind: OfferKind) => { if (!offers.some((o) => o.from === from && o.kind === kind)) offers.push({ from, kind }); };
const dropOffers = (from: number, kinds: OfferKind[] = ['peace', 'vassal', 'alliance']) => { offers = offers.filter((o) => o.from !== from || !kinds.includes(o.kind)); };
let goal: VictoryGoal = { type: 'endless' };
let rankOpen = false;
let resultOpen = false;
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

function name(id: number) { return s.countries[id]?.name[lang()] ?? '?'; }

function handleEvents(evs: GameEvent[]) {
  const p = s.player;
  for (const e of evs) {
    let text = '', cls = '';
    switch (e.type) {
      case 'war': text = t('ev_war', { a: name(e.a), b: name(e.b) }); cls = e.a === p || e.b === p ? 'bad' : ''; break;
      case 'peace': text = t('ev_peace', { a: name(e.a), b: name(e.b) }); cls = e.a === p || e.b === p ? 'good' : ''; dropOffers(e.a === p ? e.b : e.a, ['peace', 'vassal']); break;
      case 'capital': text = t('ev_capital', { by: name(e.by), c: name(e.country) }); cls = e.country === p ? 'bad' : e.by === p ? 'good' : ''; break;
      case 'eliminated': text = t('ev_eliminated', { c: name(e.country) }); cls = e.country === p ? 'bad' : ''; break;
      case 'peaceOffer': if (e.to === p) addOffer(e.from, 'peace'); break;
      case 'vassalDemand': if (e.to === p) addOffer(e.from, 'vassal'); break;
      case 'allianceOffer': if (e.to === p) addOffer(e.from, 'alliance'); break;
      case 'allianceFormed': text = t('ev_allianceFormed', { a: name(e.a), b: name(e.b) }); cls = e.a === p || e.b === p ? 'good' : ''; break;
      case 'allianceBroken': text = t('ev_allianceBroken', { a: name(e.a), b: name(e.b) }); cls = (e.a === p || e.b === p) && e.by !== p ? 'bad' : ''; break;
      case 'allianceRejected': if (e.from === p) { text = t('ev_allianceRejected', { from: name(e.from), to: name(e.to) }); cls = 'bad'; } break;
      case 'callToArms': text = t('ev_callToArms', { ally: name(e.ally), helps: name(e.helps), against: name(e.against) }); cls = e.helps === p || e.ally === p ? 'good' : e.against === p ? 'bad' : ''; break;
      case 'coalition': text = t('ev_coalition', { c: name(e.country), against: name(e.against) }); cls = e.against === p ? 'bad' : ''; break;
      case 'vassalized': text = t('ev_vassalized', { v: name(e.vassal), o: name(e.overlord) }); cls = e.overlord === p ? 'good' : e.vassal === p ? 'bad' : ''; dropOffers(e.vassal === p ? e.overlord : e.vassal); break;
      case 'independence': text = t('ev_independence', { v: name(e.vassal), o: name(e.overlord) }); cls = e.overlord === p ? 'bad' : e.vassal === p ? 'good' : ''; break;
      case 'relationsImproved': if (e.a === p) { text = t('ev_relationsImproved', { b: name(e.b) }); cls = 'good'; } break;
      case 'victory': text = e.won ? t('ev_victory', { goal: t('goal_' + e.goal) }) : t('ev_defeat'); cls = e.won ? 'good' : 'bad'; resultOpen = true; setSpeed(0); break;
      case 'peaceRejected': if (e.from === p || e.to === p) text = t('ev_peaceRejected', { from: name(e.from), to: name(e.to) }); break;
      case 'armyDestroyed': if (e.owner === p) { text = t('ev_armyDestroyed'); cls = 'bad'; selected.delete(e.armyId); } break;
      case 'recruitFailed': text = t('ev_recruitFailed_' + e.reason); cls = 'bad'; break;
      case 'noPath': if (e.owner === p) { text = t('ev_noPath'); cls = 'bad'; } break;
    }
    if (!text) continue;
    if (p >= 0 && !cls && !['war', 'peace', 'capital', 'eliminated', 'allianceFormed', 'vassalized', 'independence', 'coalition'].includes(e.type)) continue;
    log.unshift({ day: s.day, text, cls });
  }
  log.length = Math.min(log.length, 60);
  if (evs.length) render();
}

function bindInput() {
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
    if (e.code === 'Space') { e.preventDefault(); setSpeed(speed ? 0 : lastSpeed); }
    else if (e.key >= '1' && e.key <= '4') setSpeed(Number(e.key));
    else if (e.key === 'Escape') { selected.clear(); render(); }
  });
  ui.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const a = b.dataset.a!, v = Number(b.dataset.v);
    if (b.dataset.id !== undefined) void actSave(a, b.dataset.id);
    else act(a, v);
  });
  document.body.append(fileInput);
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
      speed = 0;
      selected.clear();
      offers = [];
      resultOpen = false;
      rankOpen = false;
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
    if (selected.has(hit)) selected.delete(hit); else selected.add(hit);
    render();
    return;
  }
  if (cell < 0) return;
  if (selected.size && started) {
    applyCommand(s, s.player, { t: 'move', ids: [...selected], cell });
    handleEvents(s.events.splice(0));
    return;
  }
  const o = s.owner[cell];
  view.selectedCountry = o === 0xffff ? -1 : o;
  view.invalidate();
  render();
}

function setSpeed(v: number) { speed = v; if (v) lastSpeed = v; render(); }

function act(a: string, v: number) {
  const p = s.player;
  switch (a) {
    case 'speed': setSpeed(v); return;
    case 'saves': savesOpen = !savesOpen; saveMsg = ''; pendingDelete = ''; break;
    case 'save': void saveNow(); return;
    case 'import': fileInput.click(); return;
    case 'lang': setLang(lang() === 'de' ? 'en' : 'de'); document.documentElement.lang = lang(); view.invalidate(); break;
    case 'play': s.player = v; s.settings.victory = { ...goal, continent: goal.type === 'continent' ? goalContinent(s, goal) : undefined }; started = true; speed = 1; view.invalidate(); break;
    case 'watch': s.player = -1; started = true; speed = 1; resultOpen = false; view.invalidate(); break;
    case 'goal': goal = { type: GOALS[v], years: goal.years, continent: goal.continent }; break;
    case 'goalCont': goal = { ...goal, continent: CONTINENTS[v] }; break;
    case 'goalYears': goal = { ...goal, years: v }; break;
    case 'rank': rankOpen = !rankOpen; break;
    case 'keep': resultOpen = false; break;
    case 'ally': applyCommand(s, p, { t: 'proposeAlliance', target: v }); dropOffers(v, ['alliance']); view.invalidate(); break;
    case 'allyNo': dropOffers(v, ['alliance']); break;
    case 'unally': applyCommand(s, p, { t: 'breakAlliance', target: v }); view.invalidate(); break;
    case 'improve': applyCommand(s, p, { t: 'improveRelations', target: v }); break;
    case 'vassal': if (!applyCommand(s, p, { t: 'offerPeace', target: v, terms: 'vassal' })) log.unshift({ day: s.day, text: t('ev_vassalRejected', { to: name(v) }), cls: 'bad' }); s.events = s.events.filter((e) => e.type !== 'peaceRejected'); view.invalidate(); break;
    case 'submit': applyCommand(s, p, { t: 'acceptPeace', target: v, terms: 'vassal' }); dropOffers(v); view.invalidate(); break;
    case 'independence': applyCommand(s, p, { t: 'independence' }); view.invalidate(); break;
    case 'recruit': { const army = applyCommand(s, p, { t: 'recruit' }); if (army) { const last = s.armies[s.armies.length - 1]; selected.clear(); selected.add(last.id); } break; }
    case 'war': applyCommand(s, p, { t: 'declareWar', target: v }); view.invalidate(); break;
    case 'peace': applyCommand(s, p, { t: 'offerPeace', target: v }); break;
    case 'accept': applyCommand(s, p, { t: 'acceptPeace', target: v }); dropOffers(v, ['peace', 'vassal']); view.invalidate(); break;
    case 'reject': applyCommand(s, p, { t: 'rejectPeace', target: v }); dropOffers(v, ['peace', 'vassal']); break;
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
  const parts: string[] = [];
  parts.push(`<div class="top">${topBar()}</div>`);
  if (!started) parts.push(startPanel());
  else {
    const side = sidePanel();
    if (side) parts.push(`<div class="side">${side}</div>`);
    const o = offers[0];
    if (o) {
      const msg = o.kind === 'alliance' ? 'offerAlliance' : o.kind === 'vassal' ? 'offerVassal' : 'offer';
      const yes = o.kind === 'alliance' ? 'ally' : o.kind === 'vassal' ? 'submit' : 'accept';
      const no = o.kind === 'alliance' ? 'allyNo' : 'reject';
      parts.push(`<div class="offer" role="dialog">${esc(t(msg, { from: name(o.from) }))}<button data-a="${yes}" data-v="${o.from}">${icon(o.kind === 'alliance' ? 'HeartHandshake' : 'Handshake')}${esc(t('accept'))}</button><button data-a="${no}" data-v="${o.from}">${esc(t('reject'))}</button></div>`);
    }
    if (rankOpen) parts.push(rankPanel());
    if (resultOpen && s.result) parts.push(resultPanel());
    if (log.length) parts.push(`<div class="log">${log.slice(0, 30).map((l) => `<p class="${l.cls}"><span class="d">${esc(dateOf(s, l.day))}</span>${esc(l.text)}</p>`).join('')}</div>`);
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

function renderDynamic() {
  const top = ui.querySelector('.top');
  if (top) top.innerHTML = topBar();
  const side = ui.querySelector('.side');
  if (side) side.innerHTML = sidePanel();
}

function topBar(): string {
  const p = s.player;
  const sp = SPEEDS.map((_, i) => `<button data-a="speed" data-v="${i}" aria-pressed="${speed === i}" aria-label="speed ${i}">${i === 0 ? icon('Pause') : (i === 1 ? icon('Play') : icon('FastForward')) + SPEED_LABELS[i]}</button>`).join('');
  let stats = '';
  if (p >= 0) {
    const c = s.countries[p], st = s.stats[p];
    stats = `<span class="stat"><span class="flag" style="background:${rgb(c.color)}"></span><b>${esc(c.name[lang()])}</b></span>
      <span class="stat" title="${esc(t('gold'))}">${icon('Coins')}<b>${fmt(c.treasury)}</b> (${st.income - st.upkeep >= 0 ? '+' : ''}${fmt(st.income - st.upkeep)})</span>
      <span class="stat" title="${esc(t('manpower'))}">${icon('Users')}<b>${fmt(c.manpower)}</b></span>
      <span class="stat" title="${esc(t('army'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b></span>${goalChip()}`;
  } else stats = `<span class="stat"><img src="./logo/meridian-icon-hell.svg" alt="" class="mark"><b>meridian</b></span>`;
  return `${stats}<span class="grow"></span><span class="stat">${icon('Calendar')}${esc(dateOf(s))}</span>
    <span class="speed">${sp}</span><button data-a="rank" aria-pressed="${rankOpen}" title="${esc(t('ranking'))}" aria-label="${esc(t('ranking'))}">${icon('Trophy')}</button><button data-a="saves" aria-pressed="${savesOpen}" title="${esc(t('saves'))}" aria-label="${esc(t('saves'))}">${icon('Save')}</button><button data-a="lang">${icon('Languages')}${esc(t('lang'))}</button>`;
}

function startPanel(): string {
  const c = view.selectedCountry;
  return `<div class="start"><h1><img src="./logo/meridian-dunkel.svg" alt="meridian" class="logo"></h1><p>${esc(t('pick'))}</p>
    ${c >= 0 ? goalPicker(c) + `<div class="row"><button data-a="play" data-v="${c}" aria-pressed="true">${icon('Play')}${esc(t('play', { name: name(c) }))}</button></div>` : ''}
    <div class="row"><button data-a="watch">${esc(t('watch'))}</button>${saves.some((e) => e.kind !== 'backup') ? `<button data-a="saves">${icon('FolderOpen')}${esc(t('loadGame'))}</button>` : ''}</div><p class="hint">${esc(t('help'))}</p></div>`;
}

function sidePanel(): string {
  const p = s.player;
  const out: string[] = [];
  if (selected.size && p >= 0) {
    const list = s.armies.filter((a) => selected.has(a.id));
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
      ${c === p ? '' : p >= 0 && atWar(s, p, c) ? `<dt>${esc(t('atWar'))}</dt><dd>⚔</dd>` : p >= 0 && hasTruce(s, p, c) ? `<dt>${esc(t('truce'))}</dt><dd>✓</dd>` : ''}
      ${diploRows(c)}</dl>`);
    if (started && p >= 0) {
      if (c === p) out.push(`<div class="row"><button data-a="recruit">${icon('Plus')}${esc(t('recruit', { cost: fmt(recruitCost(s, p)) }))}</button><button data-a="all">${esc(t('selectAll'))}</button></div>`);
      else out.push(diploButtons(c));
    }
  } else if (started && p >= 0 && !selected.size) {
    out.push(`<div class="row"><button data-a="recruit">${icon('Plus')}${esc(t('recruit', { cost: fmt(recruitCost(s, p)) }))}</button><button data-a="all">${esc(t('selectAll'))}</button></div><p class="hint">${esc(t('help'))}</p>`);
  }
  return out.join('');
}

// ---------- Diplomatie und Siegziele ----------

const names = (ids: number[]) => (ids.length ? ids.map(name).join(', ') : t('none'));
const pct = (v: number) => Math.round(v * 100) + ' %';
const relCls = (r: number) => (r >= 25 ? 'good' : r <= -25 ? 'bad' : '');

function diploRows(c: number): string {
  const p = s.player;
  const k = s.countries[c];
  const rows: string[] = [];
  if (p >= 0 && c !== p) {
    const r = relation(s, p, c);
    rows.push(`<dt>${esc(t('relations'))}</dt><dd class="${relCls(r)}">${r > 0 ? '+' : ''}${r}</dd>`);
    const st = k.overlord === p ? t('st_vassal') : s.countries[p].overlord === c ? t('st_overlord') : allied(s, p, c) ? t('st_ally')
      : k.overlord >= 0 ? t('st_vassalOf', { o: name(k.overlord) }) : '';
    if (st) rows.push(`<dt>${esc(t('status'))}</dt><dd>${esc(st)}</dd>`);
  } else if (k.overlord >= 0) rows.push(`<dt>${esc(t('overlord'))}</dt><dd>${esc(name(k.overlord))}</dd>`);
  rows.push(`<dt title="${esc(t('threatHint'))}">${esc(t('threat'))}</dt><dd class="${k.threat >= 50 ? 'bad' : ''}" title="${esc(t('threatHint'))}">${Math.round(k.threat)}</dd>`);
  if (c === p || p < 0) {
    rows.push(`<dt>${esc(t('allies'))}</dt><dd>${esc(names(alliesOf(s, c)))}</dd>`);
    rows.push(`<dt>${esc(t('vassals'))}</dt><dd>${esc(names(vassalsOf(s, c)))}</dd>`);
  }
  return rows.join('');
}

function diploButtons(c: number): string {
  const p = s.player;
  const b: string[] = [];
  let hint = '';
  if (s.countries[p].overlord === c) {
    b.push(`<button class="war" data-a="independence" data-v="${c}">${icon('Swords')}${esc(t('independence'))}</button>`);
    hint = t('vassalHint', { o: name(c) });
  } else if (atWar(s, p, c)) {
    b.push(`<button data-a="peace" data-v="${c}">${icon('Handshake')}${esc(t('peace'))}</button>`);
    b.push(`<button data-a="vassal" data-v="${c}" ${canVassalize(s, p, c) ? '' : 'disabled'}>${icon('Crown')}${esc(t('demandVassal'))}</button>`);
  } else {
    if (s.countries[c].overlord !== p) b.push(`<button class="war" data-a="war" data-v="${c}" ${canDeclareWar(s, p, c) ? '' : 'disabled'}>${icon('Swords')}${esc(t('declare'))}</button>`);
    if (allied(s, p, c)) { b.push(`<button data-a="unally" data-v="${c}">${esc(t('breakAlliance'))}</button>`); hint = t('allianceHint'); }
    else if (s.countries[c].overlord !== p) b.push(`<button data-a="ally" data-v="${c}" ${canAlly(s, p, c) ? '' : 'disabled'}>${icon('HeartHandshake')}${esc(t('proposeAlliance'))}</button>`);
    const wait = s.countries[p].nextImprove > s.day;
    b.push(`<button data-a="improve" data-v="${c}" ${canImproveRelations(s, p, c) ? '' : 'disabled'}>${esc(wait ? t('improveWait', { date: dateOf(s, s.countries[p].nextImprove) }) : t('improve', { cost: fmt(improveCost(s, p)) }))}</button>`);
  }
  if (s.countries[p].overlord >= 0 && s.countries[p].overlord !== c) hint = t('vassalHint', { o: name(s.countries[p].overlord) });
  return `<div class="row">${b.join('')}</div>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}`;
}

function goalPicker(c: number): string {
  const g = goal.type;
  const goals = GOALS.map((x, i) => `<button data-a="goal" data-v="${i}" aria-pressed="${g === x}">${esc(t('goal_' + x))}</button>`).join('');
  let extra = '';
  if (g === 'continent') {
    const cur = goal.continent ?? s.countries[c].continent;
    extra = CONTINENTS.map((x, i) => `<button data-a="goalCont" data-v="${i}" aria-pressed="${cur === x}">${esc(t('cont_' + x))}</button>`).join('');
  } else if (g === 'survival' || g === 'timeLimit') {
    const cur = goalYears(goal);
    extra = GOAL_YEARS.map((y) => `<button data-a="goalYears" data-v="${y}" aria-pressed="${cur === y}">${esc(t('years', { n: y }))}</button>`).join('');
  }
  return `<p class="goalhead">${icon('Target')}${esc(t('goalPick'))}</p><div class="row goals">${goals}</div>${extra ? `<div class="row goals">${extra}</div>` : ''}<p class="hint">${esc(t('goalDesc_' + g))}</p>`;
}

function goalChip(): string {
  const gp = goalProgress(s);
  if (!gp) return '';
  const g = s.settings.victory;
  let label = t('goal_' + gp.type);
  if (gp.type === 'continent') label += ' ' + t('cont_' + goalContinent(s, g));
  let v = '';
  if (gp.type === 'domination' || gp.type === 'continent') v = t('prog_share', { v: pct(gp.value), t: pct(gp.target) });
  else if (gp.type === 'prosperity') v = t('prog_years', { v: (gp.value / 365).toFixed(1), t: (gp.target / 365).toFixed(0) });
  else v = t('prog_days', { n: fmt(Math.max(0, gp.target - gp.value)) }) + (gp.rank ? ' · ' + t('prog_rank', { r: gp.rank }) : '');
  return `<span class="stat" title="${esc(t('goal') + ': ' + t('goalDesc_' + gp.type))}">${icon('Target')}${esc(label)}: <b>${esc(v)}</b></span>`;
}

function rankPanel(): string {
  const list = ranking(s);
  const p = s.player;
  const mine = list.findIndex((r) => r.id === p);
  const rows = list.slice(0, 10).map((r, i) => ({ ...r, i }));
  if (mine >= 10) rows.push({ ...list[mine], i: mine });
  return `<div class="saves rank" role="dialog" aria-label="${esc(t('ranking'))}">
    <h2>${icon('Trophy')}${esc(t('ranking'))}<span class="grow"></span><button data-a="rank" aria-label="${esc(t('close'))}">${icon('X')}</button></h2>
    <ol>${rows.map((r) => `<li class="${r.id === p ? 'me' : ''}"><span>${r.i + 1}.</span><span class="flag" style="background:${rgb(s.countries[r.id].color)}"></span><span class="grow">${esc(name(r.id))}</span><b>${r.score.toFixed(1)}</b></li>`).join('')}</ol>
    <p class="hint">${esc(t('scoreHint'))}</p></div>`;
}

function resultPanel(): string {
  const r = s.result!;
  const gname = t('goal_' + r.goal);
  const text = r.won ? t('wonText', { goal: gname }) : !s.countries[s.player]?.alive ? t('lostText_eliminated') : t('lostText_goal', { goal: gname });
  const alive = s.player >= 0 && s.countries[s.player].alive;
  return `<div class="saves result" role="dialog"><h2>${icon(r.won ? 'Trophy' : 'Swords')}${esc(r.won ? t('won') : t('lost'))}</h2>
    <p>${esc(text)}</p><p class="hint">${esc(dateOf(s, r.day))}</p>
    <div class="row">${alive ? `<button data-a="keep" aria-pressed="true">${icon('Play')}${esc(t('keepPlaying'))}</button>` : ''}<button data-a="watch">${esc(t('watch'))}</button><button data-a="rank">${icon('Trophy')}${esc(t('ranking'))}</button></div></div>`;
}

registerOffline();
boot().catch((e) => { ui.innerHTML = `<p id="loading">${esc(e?.message ?? e)}</p>`; console.error(e); });
