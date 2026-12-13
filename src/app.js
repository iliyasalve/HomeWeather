// Page wiring: folder → CSV → cards + detail chart; add a thermometer; sync over Bluetooth.
import * as st from './storage.js';
import * as ble from './ble.js';
import * as csv from './csv.js';
import { series, lowBattery } from './aggregate.js';
import { sparkline, createDetailChart } from './chart.js';

const $ = (id) => document.getElementById(id);
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (x, d = 1) => x.toFixed(d).replace('.', ',');
const isoNow = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

// Chrome on a computer can talk Bluetooth and write the folder; anything else only views CSV files.
const FULL = !!navigator.bluetooth && st.canUseFolder();
const UNIT = { tempC: '°', humidity: ' %' };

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
  const m = Math.round((Date.now() - Date.parse(ts)) / 60e3);
  if (m < 1) return 'только что';
  if (m < 60) return `${m} мин назад`;
  if (m < 48 * 60) return `${Math.round(m / 60)} ч назад`;
  return `${Math.round(m / 1440)} дн назад`;
}
function dataStatus() {
  const newest = [...state.latest.values()].map((r) => r.ts).sort().at(-1);
  if (!newest) return status(state.devices.length ? 'Данных пока нет — синхронизируйте' : '');
  const t = new Date(newest);
  const today = t.toDateString() === new Date().toDateString();
  status(`Данные на ${today ? '' : t.toLocaleDateString('ru', { day: 'numeric', month: 'short' }) + ', '}${t.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}`);
}

// ---------- empty states ----------
function empty(title, text, action, onAction) {
  $('empty').hidden = !title;
  $('rooms').hidden = $('detail').hidden = !!title;
  if (!title) return;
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
  $('folder').hidden = false;
  $('folder').textContent = `Папка «${st.folderName()}»`;
  setData(await st.readFile('history.csv'), await st.readFile('devices.csv'));
}
async function chooseFolder() {
  try { await st.pickFolder(); await loadFolder(); } catch (e) { if (e.name !== 'AbortError') status(e.message, true); }
}
$('folder').onclick = chooseFolder;

// ---------- render ----------
const labelOf = (id) => state.devices.find((d) => d.device === id)?.label ?? id;
const roomColor = (id) => css(`--c${(state.devices.findIndex((d) => d.device === id) % 5) + 1}`);
const valueText = (row, metric) => (!row ? '—' : metric === 'tempC' ? fmt(row.tempC) + '°' : Math.round(row.humidity) + ' %');

function render() {
  dataStatus();
  if (!state.devices.length) {
    return FULL
      ? empty('Добавьте первый термометр', 'Включите термометр рядом с компьютером. Chrome покажет список устройств — выберите свой, проверьте показания и дайте ему название.', 'Добавить термометр', startAdd)
      : empty('Нет термометров', 'Откройте history.csv и devices.csv из папки с данными.', 'Открыть файлы', () => $('files').click());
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
    const meta = !l ? 'Нет данных' : low ? 'Замените батарейку' : ago(l.ts);
    return `<button class="room" type="button" data-dev="${esc(d.device)}" aria-current="${state.chosen.includes(d.device)}">
      <span class="name">${esc(d.label)}</span>
      <span class="t">${valueText(l, 'tempC')}</span>
      <span class="h">${l ? DROP + ' ' + Math.round(l.humidity) + ' %' : '&nbsp;'}</span>
      <span class="meta${low ? ' warn' : ''}">${meta}</span>
      <svg viewBox="0 0 100 36" preserveAspectRatio="none" data-spark="${esc(d.device)}" aria-hidden="true"></svg>
    </button>`;
  }).join('') + (FULL ? '<button class="room add" type="button" id="add-card">+ Термометр</button>' : '');
  for (const svg of $('rooms').querySelectorAll('[data-spark]')) {
    sparkline(svg, series(state.history, svg.dataset.spark, 'day', now, 'tempC'), css('--temp'));
  }
}

const detail = createDetailChart($('chart'), (on) => $('reset').classList.toggle('on', on));
$('reset').onclick = () => detail.reset();

function renderDetail() {
  const { metric, period, chosen } = state;
  const multi = chosen.length > 1, d = metric === 'tempC' ? 1 : 0, u = UNIT[metric].trim();
  $('d-name').textContent = multi ? 'Сравнение' : labelOf(chosen[0]);

  $('pick').innerHTML = state.devices.map((x) => {
    const on = chosen.includes(x.device);
    return `<button type="button" data-room="${esc(x.device)}" aria-pressed="${on}">
      <span class="dot" style="${on && multi ? `background:${roomColor(x.device)}` : ''}"></span>${esc(x.label)}
      <span class="v">${valueText(state.latest.get(x.device), metric)}</span></button>`;
  }).join('');

  const now = new Date();
  const per = chosen.map((id) => ({ id, data: series(state.history, id, period, now, metric) }));

  $('now').hidden = multi;
  if (!multi) {
    const vals = per[0].data.map((p) => p[1]).filter((v) => v !== null);
    $('d-now').textContent = valueText(state.latest.get(chosen[0]), metric);
    $('d-stats').innerHTML = vals.length
      ? `<span>Мин <b>${fmt(Math.min(...vals), d)}${u}</b></span><span>Ср <b>${fmt(vals.reduce((a, b) => a + b, 0) / vals.length, d)}${u}</b></span><span>Макс <b>${fmt(Math.max(...vals), d)}${u}</b></span>`
      : '';
  }

  detail.render(per.map(({ id, data }) => ({
    label: labelOf(id),
    color: multi ? roomColor(id) : css(metric === 'tempC' ? '--temp' : '--hum'),
    data: data.map((p) => [p[0], p[1]]),
  })), { unit: metric === 'tempC' ? '°' : '%', decimals: d, area: !multi });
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
$('pick').addEventListener('click', (e) => {
  const b = e.target.closest('[data-room]'); if (!b) return;
  const id = b.dataset.room;
  if (state.chosen.includes(id)) { if (state.chosen.length > 1) state.chosen = state.chosen.filter((x) => x !== id); }
  else state.chosen = [...state.chosen, id];
  renderRooms(); renderDetail();
});
function tabs(id, apply) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('[role=tab]'); if (!b) return;
    for (const x of e.currentTarget.children) x.setAttribute('aria-selected', x === b);
    apply(b); renderDetail();
  });
}
tabs('metric', (b) => { state.metric = b.dataset.m; });
tabs('period', (b) => { state.period = b.dataset.p; });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => state.devices.length && render());

// ---------- add a thermometer ----------
// The person must see live readings from the device they picked and confirm it is theirs:
// nearby thermometers of neighbours advertise the same way.
let adding = null; // {device, id, firstHumidity}
function startAdd() {
  const dlg = $('add-dlg');
  for (const id of ['add-live', 'add-form', 'add-refresh', 'add-ok']) $(id).hidden = true;
  $('add-delta').textContent = '';
  $('add-text').textContent = 'Выберите термометр в окне Chrome. Если их несколько, выберите тот, у которого сигнал сильнее.';
  dlg.showModal();
  // requestDevice must run inside the click, before any other await.
  ble.pickThermometer().then(async (c) => {
    known.set(c.id, c.device);
    adding = { device: c.device, id: c.id, firstHumidity: c.live.humidity };
    const dup = state.devices.find((d) => d.device === c.id);
    showLive(c.live);
    $('add-live').hidden = false;
    if (dup) {
      $('add-text').textContent = `Этот термометр уже добавлен как «${dup.label}».`;
      return;
    }
    $('add-text').textContent = 'Подышите на термометр и нажмите «Обновить»: влажность должна вырасти. Так видно, что это ваш, а не соседский.';
    $('add-form').hidden = $('add-refresh').hidden = $('add-ok').hidden = false;
    $('add-ok').disabled = false;
    $('add-name').focus();
  }).catch((e) => {
    if (e.name === 'NotFoundError') { dlg.close(); return; } // chooser cancelled
    $('add-text').textContent = 'Не удалось подключиться: ' + e.message;
  });
}
function showLive(l) {
  $('add-t').textContent = fmt(l.tempC) + '°';
  $('add-h').innerHTML = DROP + ' ' + fmt(l.humidity, 0) + ' %';
}
$('add-refresh').onclick = async () => {
  $('add-refresh').disabled = true;
  try {
    const l = await ble.readLive(adding.device);
    showLive(l);
    const dh = l.humidity - adding.firstHumidity;
    $('add-delta').textContent = dh >= 1.5 ? `Влажность выросла на ${fmt(dh, 0)} % — это ваш термометр` : `Изменение влажности: ${dh >= 0 ? '+' : ''}${fmt(dh, 1)} %`;
    $('add-delta').classList.toggle('up', dh >= 1.5);
  } catch (e) {
    $('add-delta').textContent = 'Не удалось прочитать: ' + e.message;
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
    status(`«${label}» добавлен. Нажмите «Синхронизировать», чтобы загрузить историю.`);
  } catch (e) {
    $('add-text').textContent = 'Не удалось сохранить: ' + e.message;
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
  $('sync').disabled = true;
  const results = [];
  try {
    const mine = new Set(state.devices.map((d) => d.device));
    const done = new Set();
    const lastTs = (id) => state.history.filter((r) => r.device === id).map((r) => r.ts).sort().at(-1) ?? null;
    let queue = [...new Set([...(await ble.permittedDevices()), ...known.values()])];
    if (!queue.length) {
      status('Выберите термометр в окне Chrome');
      queue = [await ble.chooseDevice()];
    }
    for (const dev of queue) {
      try {
        status(`Синхронизация${done.size ? ` (${done.size}/${mine.size})` : ''}…`);
        const res = await ble.syncDevice(dev, (id) => mine.has(id) && !done.has(id), lastTs,
          (n) => status(`${labelOf([...mine].find((id) => !done.has(id)) ?? '')}: получено ${n}…`));
        if (res.skipped) continue;
        known.set(res.id, dev);
        done.add(res.id);
        const fresh = csv.newRows(state.history, res.rows);
        await st.appendFile('history.csv', csv.toCsvLines(fresh), csv.HISTORY_HEADER);
        results.push(`${labelOf(res.id)}: +${fresh.length}`);
      } catch { /* device out of range or busy: reported below as not synced */ }
    }
    const missed = state.devices.filter((d) => !done.has(d.device)).map((d) => d.label);
    await loadFolder();
    status([...results, ...missed.map((l) => `${l}: не найден`)].join(', ') || 'Нечего синхронизировать', missed.length > 0);
  } catch (e) {
    if (e.name === 'NotFoundError') dataStatus(); // chooser cancelled
    else status('Синхронизация не удалась: ' + e.message, true);
  } finally {
    syncing = false;
    $('sync').disabled = false;
  }
};

// ---------- start ----------
async function start() {
  if (!FULL) {
    $('open').hidden = false;
    $('files').onchange = async (e) => {
      const { history, devices } = await st.readPicked(e.target.files);
      setData(history, devices);
    };
    return render();
  }
  $('sync').hidden = false;
  $('setup').hidden = false;
  const s = await st.restoreFolder().catch(() => 'none');
  if (s === 'ok') return loadFolder();
  if (s === 'need-permission') {
    return empty(`Разрешите доступ к папке «${st.folderName()}»`, 'Chrome спрашивает об этом после перезапуска. Данные остаются в папке, страница только читает и дописывает их.', 'Разрешить доступ',
      async () => { if (await st.requestAccess()) await loadFolder(); });
  }
  empty('Где хранить данные?', 'Выберите папку: страница будет хранить в ней историю (history.csv) и список термометров (devices.csv). Это обычные файлы — их можно открыть в Numbers или Excel.', 'Выбрать папку', chooseFolder);
}
start();
