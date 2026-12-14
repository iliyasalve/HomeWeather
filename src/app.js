// Page wiring: folder → CSV → cards + detail chart; add a thermometer; sync over Bluetooth.
import * as st from './storage.js';
import * as ble from './ble.js';
import * as csv from './csv.js';
import { syncQueue } from './pvvx.js';
import { series, lowBattery } from './aggregate.js';
import { sparkline, createDetailChart } from './chart.js';
import { t, num, pctUnit, lang, LANGS, translatePage, setLang, theme, setTheme, onSystemTheme } from './prefs.js';

const $ = (id) => document.getElementById(id);
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = num;
const isoNow = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

// Chrome on a computer can talk Bluetooth and write the folder; anything else only views CSV files.
const FULL = !!navigator.bluetooth; // sync needs only Bluetooth: files go to a folder, or into the browser (storage.js)
const DEBUG = new URLSearchParams(location.search).has('debug');
const UNIT = { tempC: '°', humidity: pctUnit };

let picked = { history: '', devices: '' }; // view-only mode: the CSV files opened so far
const state = {
  devices: [], // [{device, label, addedUtc}]
  history: [], // [{device, ts, tempC, humidity, batteryMv}]
  latest: new Map(), // device → newest row
  chosen: [], // devices on the detail chart
  metric: 'tempC',
  period: 'day',
};
const known = new Map(); // device id → BluetoothDevice picked in this session

// ---------- status line ----------
function status(text, bad = false) {
  $('status').textContent = text;
  $('status').classList.toggle('bad', bad);
}
function ago(ts) {
  const m = Math.round((Date.now() - Date.parse(ts)) / 60e3), rtf = new Intl.RelativeTimeFormat(lang, { style: 'short' });
  if (m < 1) return t('justNow');
  if (m < 60) return rtf.format(-m, 'minute');
  if (m < 48 * 60) return rtf.format(-Math.round(m / 60), 'hour');
  return rtf.format(-Math.round(m / 1440), 'day');
}
function dataStatus() {
  const newest = [...state.latest.values()].map((r) => r.ts).sort().at(-1);
  if (!newest) return status(state.devices.length ? t('noDataYet') : '');
  const d = new Date(newest);
  const today = d.toDateString() === new Date().toDateString();
  status(t('dataAt', { time: `${today ? '' : d.toLocaleDateString(lang, { day: 'numeric', month: 'short' }) + ', '}${d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}` }));
}

// ---------- empty states ----------
// Outline symbols for the empty states (48×48, drawn with the .empty svg stroke).
const ICONS = {
  thermometer: '<path d="M19 9a5 5 0 0 1 10 0v19.5a9 9 0 1 1-10 0z"/><path d="M24 20v14"/><circle cx="24" cy="35" r="3"/>',
  folder: '<path d="M5 13a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/>',
  lock: '<path d="M5 13a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><rect x="18" y="24" width="12" height="9" rx="2"/><path d="M20.5 24v-2.5a3.5 3.5 0 0 1 7 0V24"/>',
  files: '<path d="M13 5h15l9 9v26a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/><path d="M28 5v9h9M17 24h14M17 30h14M17 36h9"/>',
};
function empty(title, text, action, onAction, icon, files = null) {
  $('empty').hidden = !title;
  $('empty-files').hidden = !files;
  if (files) $('empty-files').innerHTML = files.map(([name, what, ok]) =>
    `<li class="${ok ? 'ok' : ''}"><b>${name}</b><span>${esc(what)}</span></li>`).join('');
  $('rooms').hidden = $('detail').hidden = !!title;
  if (FULL) $('sync').hidden = !!title; // nothing to sync until there is a folder and a thermometer
  if (!title) return;
  $('empty-icon').innerHTML = ICONS[icon];
  $('empty-title').textContent = title;
  $('empty-text').textContent = text;
  $('empty-action').textContent = action;
  $('empty-action').onclick = onAction;
}

// ---------- data ----------
function setData(historyText, devicesText) {
  state.devices = csv.parseDevices(devicesText);
  state.history = csv.parseHistory(historyText);
  state.latest = new Map();
  for (const r of state.history) {
    const cur = state.latest.get(r.device);
    if (!cur || r.ts > cur.ts) state.latest.set(r.device, r);
  }
  const ids = state.devices.map((d) => d.device);
  state.chosen = state.chosen.filter((d) => ids.includes(d));
  if (!state.chosen.length && ids.length) state.chosen = [ids[0]];
  render();
}
async function loadFolder() {
  $('folder').hidden = st.inBrowser;
  $('import').hidden = $('save').hidden = !st.inBrowser;
  $('folder-name').textContent = st.folderName();
  setData(await st.readFile('history.csv'), await st.readFile('devices.csv'));
}
async function chooseFolder() {
  try { await st.pickFolder(); await loadFolder(); } catch (e) { if (e.name !== 'AbortError') status(e.message, true); }
}
$('folder').onclick = chooseFolder;
// No folder access (Android): bring files in (merged, nothing lost) and take them out as downloads.
$('import-files').onchange = async (e) => {
  const merged = csv.mergeFiles({ history: await st.readFile('history.csv'), devices: await st.readFile('devices.csv') },
    await st.readPicked(e.target.files));
  e.target.value = '';
  await st.writeFile('history.csv', merged.history);
  await st.writeFile('devices.csv', merged.devices);
  $('prefs').hidePopover();
  await loadFolder();
};
$('save').onclick = async () => { await st.download('history.csv'); await st.download('devices.csv'); };

// ---------- render ----------
const labelOf = (id) => state.devices.find((d) => d.device === id)?.label ?? id;
const roomColor = (id) => css(`--c${(state.devices.findIndex((d) => d.device === id) % 5) + 1}`);
const valueText = (row, metric) => (!row ? '—' : metric === 'tempC' ? fmt(row.tempC) + '°' : Math.round(row.humidity) + pctUnit);

function render() {
  dataStatus();
  if (!FULL && !(picked.history && picked.devices)) { // view-only: wait for both files, show which one is missing
    $('open').hidden = true;
    status('');
    return empty(t('noThermTitle'), t('noThermText'), t('open'), () => $('files').click(), 'files',
      [['devices.csv', t('fileDevices'), !!picked.devices], ['history.csv', t('fileHistory'), !!picked.history]]);
  }
  if (!FULL) $('open').hidden = !state.devices.length; // the empty state has its own «Open files» button
  if (!state.devices.length) {
    return FULL
      ? empty(t('addFirstTitle'), t('addFirstText'), t('addThermometer'), startAdd, 'thermometer')
      : empty(t('noThermTitle'), t('noThermText'), t('open'), () => $('files').click(), 'files');
  }
  empty(null);
  $('detail').hidden = false;
  renderRooms();
  renderDetail();
}

const DROP = '<svg class="drop" viewBox="0 0 10 13" aria-hidden="true"><path d="M5 0C5 0 0 6 0 8.5a5 4.5 0 0 0 10 0C10 6 5 0 5 0Z" fill="currentColor"/></svg>';
function renderRooms() {
  const now = new Date();
  $('rooms').innerHTML = state.devices.map((d) => {
    const l = state.latest.get(d.device);
    const low = lowBattery(state.history, d.device);
    const meta = !l ? t('noData') : low ? t('lowBattery') : ago(l.ts);
    return `<button class="room" type="button" data-dev="${esc(d.device)}" aria-current="${state.chosen.includes(d.device)}">
      <span class="name" title="${esc(d.label)}">${esc(d.label)}</span>
      <span class="t">${valueText(l, 'tempC')}</span>
      <span class="h">${l ? DROP + ' ' + Math.round(l.humidity) + pctUnit : '&nbsp;'}</span>
      <span class="meta${low ? ' warn' : ''}">${meta}</span>
      <svg viewBox="0 0 100 36" preserveAspectRatio="none" data-spark="${esc(d.device)}" aria-hidden="true"></svg>
    </button>`;
  }).join('') + (FULL ? '<button class="room add" type="button" id="add-card">' + esc(t('addCard')) + '</button>' : '');
  for (const svg of $('rooms').querySelectorAll('[data-spark]')) {
    sparkline(svg, series(state.history, svg.dataset.spark, 'day', now, 'tempC'), css('--temp'));
  }
}

const detail = createDetailChart($('chart'), (on) => $('reset').classList.toggle('on', on));
$('reset').onclick = () => detail.reset();

function renderDetail() {
  const { metric, period, chosen } = state;
  const multi = chosen.length > 1, d = metric === 'tempC' ? 1 : 0, u = UNIT[metric];
  $('d-name').textContent = multi ? t('compare') : labelOf(chosen[0]);

  const chip = (x, attr) => {
    const on = chosen.includes(x.device);
    return `<button type="button" data-room="${esc(x.device)}" ${attr}="${on}" title="${esc(x.label)}">
      <span class="dot" style="${on && multi ? `background:${roomColor(x.device)}` : ''}"></span><span class="name">${esc(x.label)}</span>
      <span class="v">${valueText(state.latest.get(x.device), metric)}</span></button>`;
  };
  $('pick').innerHTML = state.devices.map((x) => chip(x, 'aria-pressed')).join('')
    + '<button type="button" class="more" id="pick-more" popovertarget="pick-menu" hidden></button>';
  $('pick-menu').innerHTML = state.devices.map((x) => chip(x, 'aria-checked')).join('');
  fitPick();

  const now = new Date();
  const per = chosen.map((id) => ({ id, data: series(state.history, id, period, now, metric) }));

  $('now').hidden = multi;
  if (!multi) {
    const vals = per[0].data.map((p) => p[1]).filter((v) => v !== null);
    $('d-now').textContent = valueText(state.latest.get(chosen[0]), metric);
    $('d-stats').innerHTML = vals.length
      ? `<span>${t('min')} <b>${fmt(Math.min(...vals), d)}${u}</b></span><span>${t('avg')} <b>${fmt(vals.reduce((a, b) => a + b, 0) / vals.length, d)}${u}</b></span><span>${t('max')} <b>${fmt(Math.max(...vals), d)}${u}</b></span>`
      : '';
  }

  detail.render(per.map(({ id, data }) => ({
    label: labelOf(id),
    color: multi ? roomColor(id) : css(metric === 'tempC' ? '--temp' : '--hum'),
    data: data.map((p) => [p[0], p[1]]),
  })), { unit: UNIT[metric], decimals: d, area: !multi });
}

// ---------- interactions ----------
$('rooms').addEventListener('click', (e) => {
  if (e.target.closest('#add-card')) return startAdd();
  const b = e.target.closest('[data-dev]'); if (!b) return;
  state.chosen = [b.dataset.dev];
  renderRooms(); renderDetail();
  $('detail').classList.add('open');
});
$('back').onclick = () => $('detail').classList.remove('open');
function toggleRoom(e) {
  const b = e.target.closest('[data-room]'); if (!b) return;
  const id = b.dataset.room;
  if (state.chosen.includes(id)) { if (state.chosen.length > 1) state.chosen = state.chosen.filter((x) => x !== id); }
  else state.chosen = [...state.chosen, id];
  renderRooms(); renderDetail();
}
$('pick').addEventListener('click', toggleRoom);
$('pick-menu').addEventListener('click', toggleRoom); // menu stays open: several rooms can be ticked in a row

// Room chips stay on one line; those that don't fit move into the «More N» menu.
function fitPick() {
  const box = $('pick'), more = $('pick-more'), chips = [...box.querySelectorAll('[data-room]')];
  if (!more) return; // ResizeObserver fires before the first render
  for (const c of chips) c.hidden = false;
  more.hidden = true;
  let n = 0;
  while (box.scrollWidth > box.clientWidth && n < chips.length - 1) {
    chips[chips.length - 1 - n++].hidden = true;
    more.hidden = false;
    more.textContent = t('more', { n });
  }
  const rest = new Set(chips.slice(chips.length - n).map((c) => c.dataset.room));
  for (const m of $('pick-menu').children) m.hidden = !rest.has(m.dataset.room);
  more.classList.toggle('on', [...rest].some((id) => state.chosen.includes(id)));
  if (!n && $('pick-menu').matches(':popover-open')) $('pick-menu').hidePopover();
}
new ResizeObserver(fitPick).observe($('pick'));
function tabs(id, apply) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('[role=tab]'); if (!b) return;
    for (const x of e.currentTarget.children) x.setAttribute('aria-selected', x === b);
    apply(b); renderDetail();
  });
}
tabs('metric', (b) => { state.metric = b.dataset.m; });
tabs('period', (b) => { state.period = b.dataset.p; });

// ---------- settings: language + theme ----------
const rerender = () => { if (state.devices.length) render(); };
onSystemTheme(rerender);
$('lang-seg').innerHTML = Object.entries(LANGS).map(([k, v]) => `<button type="button" data-v="${k}">${v}</button>`).join('');
function markPrefs() {
  for (const [id, cur] of [['lang-seg', lang], ['theme-seg', theme()]]) {
    for (const b of $(id).children) b.setAttribute('aria-checked', b.dataset.v === cur);
  }
}
$('lang-seg').addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v && v !== lang) setLang(v); });
$('theme-seg').addEventListener('click', (e) => {
  const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return;
  setTheme(v, rerender); markPrefs();
});
// Popovers open under the button that opened them, kept inside the window. w = the CSS width.
function placeUnder(pop, w) {
  pop.addEventListener('beforetoggle', (e) => {
    if (e.newState !== 'open') return;
    const r = document.querySelector(`[popovertarget=${pop.id}]`).getBoundingClientRect(), ww = Math.min(w, innerWidth - 16);
    Object.assign(pop.style, { top: r.bottom + 8 + 'px', left: Math.max(8, Math.min(r.right, innerWidth - 8) - ww) + 'px' });
  });
}
placeUnder($('prefs'), 300);
placeUnder($('pick-menu'), 260);
const VERSION = '1.0';
$('about').onclick = () => {
  $('prefs').hidePopover();
  $('help-title').textContent = t('about');
  $('help-body').innerHTML = t('aboutHtml', { v: VERSION }); // our own text from prefs.js
  $('help-dlg').showModal();
  $('help-dlg').focus(); // Chrome ignores autofocus on <dialog> and would ring the first link
  $('help-dlg').scrollTop = 0;
};
$('help').onclick = () => {
  $('help-title').textContent = t('help');
  $('prefs').hidePopover();
  $('help-body').innerHTML = t('helpHtml'); // our own text from prefs.js, not user data
  $('help-dlg').showModal();
  $('help-dlg').focus(); // Chrome ignores autofocus on <dialog> and would ring the first link
  $('help-dlg').scrollTop = 0; // focus on «Done» would scroll to the end
};
$('help-close').onclick = () => $('help-dlg').close();
$('help-body').addEventListener('click', async (e) => { // «Copy address»: chrome:// pages can't be linked to, only pasted
  const b = e.target.closest('[data-copy]'); if (!b) return;
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    b.textContent = t('copied');
  } catch { // clipboard blocked: show the address selected, ready for ⌘C
    const code = Object.assign(document.createElement('code'), { textContent: b.dataset.copy });
    b.replaceWith(code);
    getSelection().selectAllChildren(code);
  }
});
translatePage();
markPrefs();

// ---------- add a thermometer ----------
// The person must see live readings from the device they picked and confirm it is theirs:
// nearby thermometers of neighbours advertise the same way.
let adding = null; // {device, id, firstHumidity}
function startAdd() {
  const dlg = $('add-dlg');
  for (const id of ['add-live', 'add-form', 'add-refresh', 'add-ok']) $(id).hidden = true;
  $('add-delta').textContent = '';
  $('add-text').textContent = t('pickInChrome');
  dlg.showModal();
  // requestDevice must run inside the click, before any other await.
  ble.pickThermometer().then(async (c) => {
    known.set(c.id, c.device);
    // a thermometer reflashed to pvvx after being marked 'not-pvvx' becomes syncable again
    localStorage.setItem('btIds', JSON.stringify({ ...JSON.parse(localStorage.getItem('btIds') ?? '{}'), [c.device.id]: c.id }));
    adding = { device: c.device, id: c.id, firstHumidity: c.live.humidity };
    const dup = state.devices.find((d) => d.device === c.id);
    showLive(c.live);
    $('add-live').hidden = false;
    if (dup) {
      $('add-text').textContent = t('alreadyAdded', { label: dup.label });
      return;
    }
    $('add-text').textContent = t('breathe');
    $('add-form').hidden = $('add-refresh').hidden = $('add-ok').hidden = false;
    $('add-ok').disabled = false;
    $('add-name').focus();
  }).catch((e) => {
    if (e.name === 'NotFoundError') { dlg.close(); return; } // chooser cancelled
    $('add-text').textContent = t('connectFailed', { msg: e.message }) + ' ' + t('busyHint');
  });
}
function showLive(l) {
  $('add-t').textContent = fmt(l.tempC) + '°';
  $('add-h').innerHTML = DROP + ' ' + fmt(l.humidity, 0) + pctUnit;
}
$('add-refresh').onclick = async () => {
  $('add-refresh').disabled = true;
  try {
    const l = await ble.readLive(adding.device);
    showLive(l);
    const dh = l.humidity - adding.firstHumidity;
    $('add-delta').textContent = dh >= 1.5 ? t('humUp', { n: fmt(dh, 0) }) : t('humDelta', { n: (dh >= 0 ? '+' : '') + fmt(dh, 1) });
    $('add-delta').classList.toggle('up', dh >= 1.5);
  } catch (e) {
    $('add-delta').textContent = t('readFailed', { msg: e.message });
  } finally { $('add-refresh').disabled = false; }
};
$('add-ok').onclick = async () => {
  const label = $('add-name').value.trim() || adding.id;
  try {
    const list = csv.parseDevices(await st.readFile('devices.csv'));
    if (!list.some((d) => d.device === adding.id)) {
      list.push({ device: adding.id, label, addedUtc: isoNow() });
      await st.writeFile('devices.csv', csv.devicesToCsv(list));
    }
    $('add-dlg').close();
    $('add-name').value = '';
    await loadFolder();
    status(t('added', { label }));
  } catch (e) {
    $('add-text').textContent = t('saveFailed', { msg: e.message });
  }
};
$('add-cancel').onclick = () => {
  if (adding?.device.gatt.connected) adding.device.gatt.disconnect();
  $('add-dlg').close();
};

// ---------- sync ----------
let syncing = false;
$('sync').onclick = async () => {
  if (syncing || !state.devices.length) return; // one at a time: parallel connects to one device stall
  syncing = true;
  // ?debug in the address: show how long each Bluetooth step took, to find where sync time goes
  const steps = [], t0 = performance.now();
  if (DEBUG) ble.setDebug((line) => { if (line.startsWith('→')) steps.push(line.slice(2)); console.log(line); });
  $('sync').disabled = true;
  const results = [];
  try {
    const mine = new Set(state.devices.map((d) => d.device));
    const done = new Set();
    const lastTs = (id) => state.history.filter((r) => r.device === id).map((r) => r.ts).sort().at(-1) ?? null;
    const remembered = JSON.parse(localStorage.getItem('btIds') ?? '{}');
    let queue = syncQueue([...(await ble.permittedDevices()), ...known.values()], mine, remembered);
    if (DEBUG) steps.push(`queue: ${queue.map((d) => `${d.name}${remembered[d.id] ? '=' + remembered[d.id] : ''}`).join(', ') || 'empty → chooser'}`);
    if (!queue.length) {
      status(t('chooseInChrome'));
      queue = [await ble.chooseDevice()];
    }
    for (const dev of queue) {
      if (done.size === mine.size) break; // all ours synced: don't connect to the rest
      try {
        status(done.size ? t('syncingN', { done: done.size, all: mine.size }) : t('syncing'));
        const res = await ble.syncDevice(dev, (id) => mine.has(id) && !done.has(id), lastTs,
          (n) => status(t('received', { label: labelOf([...mine].find((id) => !done.has(id)) ?? ''), n })));
        remembered[dev.id] = res.id; // next time go straight to the right device
        localStorage.setItem('btIds', JSON.stringify(remembered));
        if (res.skipped) continue;
        known.set(res.id, dev);
        done.add(res.id);
        const fresh = csv.newRows(state.history, res.rows);
        await st.appendFile('history.csv', csv.toCsvLines(fresh), csv.HISTORY_HEADER);
        results.push(`${labelOf(res.id)}: +${fresh.length}`);
      } catch (e) {
        if (e.notPvvx) { // stock firmware: can't give history, don't spend time on it again
          remembered[dev.id] = 'not-pvvx';
          localStorage.setItem('btIds', JSON.stringify(remembered));
        }
        if (DEBUG) steps.push(`${dev.name ?? dev.id}: ${e.message}`);
      } // out of range or busy: reported below as not synced
    }
    const missed = state.devices.filter((d) => !done.has(d.device)).map((d) => d.label);
    const tLoad = performance.now();
    await loadFolder();
    if (DEBUG) steps.push(`reload files: ${Math.round(performance.now() - tLoad)} ms`, `TOTAL ${Math.round(performance.now() - t0)} ms`);
    status(([...results, ...missed.map((l) => t('notFound', { label: l }))].join(', ') || t('nothing')) + (missed.length ? '. ' + t('busyHint') : ''), missed.length > 0);
    if (DEBUG) status($('status').textContent + ' — ' + steps.join(' · '));
  } catch (e) {
    if (e.name === 'NotFoundError') dataStatus(); // chooser cancelled
    else status(t('syncFailed', { msg: e.message }), true);
  } finally {
    syncing = false;
    $('sync').disabled = false;
  }
};

// ---------- start ----------
async function start() {
  if (!FULL) {
    $('open').hidden = false;
    // Files may be picked one at a time: a new pick replaces only the file it contains.
    $('files').onchange = async (e) => {
      const p = await st.readPicked(e.target.files);
      picked = { history: p.history || picked.history, devices: p.devices || picked.devices };
      e.target.value = ''; // picking the same file again still fires «change»
      setData(picked.history, picked.devices);
    };
    return render();
  }
  $('sync').hidden = false;
  $('setup').hidden = false;
  const s = await st.restoreFolder().catch(() => 'none');
  if (s === 'ok') return loadFolder();
  if (s === 'need-permission') {
    return empty(t('permTitle', { name: st.folderName() }), t('permText'), t('allow'),
      async () => { if (await st.requestAccess()) await loadFolder(); }, 'lock');
  }
  empty(t('whereTitle'), t('whereText'), t('chooseFolder'), chooseFolder, 'folder');
}
start();
