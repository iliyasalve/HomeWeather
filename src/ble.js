// Web Bluetooth (Chrome desktop): add a pvvx thermometer, read live values, download history.
import { t } from './prefs.js';
import { SERVICE, CHAR, cmdGetConfig, cmdGetMac, cmdGetMemo, cmdGetLive, cmdSetTime, parseNotification, deviceIdFromMac, readNewRecords } from './pvvx.js';

const IDLE_MS = 20e3; // no notification this long → give up, keep what we have
const CONNECT_MS = 20e3; // a healthy connect takes ~1–6 s; beyond this the link is stuck
const SETTLE_MS = 1500; // GraphMemo waits this long after subscribing; macOS drops replies sent sooner

/** Optional raw-packet logger for debugging: set to (hex: string) => void. */
export let debug = null;
export const setDebug = (fn) => { debug = fn; };
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(' ');

/** Connect, subscribe, and expose a "wait for next matching notification" helper. */
/** Run a GATT step: log its duration, and on failure say which step failed (DOMException.message is read-only). */
async function step(name, fn) {
  const t0 = performance.now();
  try {
    const r = await fn();
    debug?.(`→ ${name}: ${Math.round(performance.now() - t0)} ms`);
    return r;
  } catch (e) {
    debug?.(`→ ${name}: FAILED after ${Math.round(performance.now() - t0)} ms`);
    throw new Error(`[${name}] ${e.name}: ${e.message}`, { cause: e });
  }
}

async function open(device) {
  const server = await step('connect', () => Promise.race([
    device.gatt.connect(),
    new Promise((_, reject) => setTimeout(() => {
      device.gatt.disconnect();
      reject(new Error(t('errTimeout')));
    }, CONNECT_MS)),
  ]));
  const svc = await step('service 0x1F10', () => server.getPrimaryService(SERVICE));
  const ch = await step('characteristic 0x1F1F', () => svc.getCharacteristic(CHAR));
  const queue = [];
  let waiter = null;
  ch.addEventListener('characteristicvaluechanged', (e) => {
    const v = e.target.value;
    const bytes = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
    debug?.(hex(bytes));
    queue.push(parseNotification(bytes));
    waiter?.();
  });
  await step('notifications', () => ch.startNotifications());
  await step('settle after subscribe', () => new Promise((r) => setTimeout(r, SETTLE_MS)));

  /** Next notification whose type is in `types`, or null after `ms` of silence. */
  async function next(types, ms = IDLE_MS) {
    const t0 = performance.now();
    const r = await nextRaw(types, ms);
    if (!types.includes('record')) debug?.(`→ waited for ${types.join('/')}: ${Math.round(performance.now() - t0)} ms${r ? '' : ' (timeout)'}`);
    return r;
  }
  async function nextRaw(types, ms) {
    for (;;) {
      const i = queue.findIndex((m) => types.includes(m.type));
      if (i >= 0) return queue.splice(i, 1)[0];
      queue.length = 0; // drop unrelated packets
      const got = await new Promise((resolve) => {
        const t = setTimeout(() => { waiter = null; resolve(false); }, ms);
        waiter = () => { clearTimeout(t); waiter = null; resolve(true); };
      });
      if (!got) return null;
    }
  }
  // pvvx may expose only write-without-response on 0x1F1F; use what the characteristic offers
  const p = ch.properties;
  const send = (bytes) => step(`write ${bytes[0].toString(16)} (props w=${p.write} wnr=${p.writeWithoutResponse})`,
    () => (p.write ? ch.writeValueWithResponse(bytes) : ch.writeValueWithoutResponse(bytes)));
  const close = () => { if (device.gatt.connected) device.gatt.disconnect(); };
  // Identify by MAC: the name Chrome shows may be a stale cache (e.g. LYWSD03MMC from stock firmware).
  let cfg = null;
  for (let attempt = 0; attempt < 2 && !cfg; attempt++) {
    await send(cmdGetConfig());
    cfg = await next(['config'], 5e3);
  }
  if (!cfg) { close(); throw Object.assign(new Error(t('errConfig')), { notPvvx: true }); }
  await send(cmdGetMac());
  const m = await next(['mac'], 5e3);
  if (!m) { close(); throw new Error(t('errMac')); }
  return { id: deviceIdFromMac(m.mac), mac: m.mac, next, send, close };
}

async function live(session) {
  await session.send(cmdGetLive(1));
  const m = await session.next(['live'], 15e3);
  if (!m) throw new Error(t('errLive'));
  return { tempC: m.tempC, humidity: m.humidity };
}

/** System chooser (needs a user gesture). */
export const chooseDevice = () => navigator.bluetooth.requestDevice({
  // 'LYWSD03': Chrome on macOS may still show the stock name cached before reflashing
  filters: [{ namePrefix: 'ATC' }, { namePrefix: 'LYWSD03' }],
  optionalServices: [SERVICE, 0x181a, 0xfcd2],
});

/** System chooser → connect → id by MAC + first live reading. Caller confirms ownership. */
export async function pickThermometer() {
  const device = await chooseDevice();
  const s = await open(device);
  try {
    return { device, id: s.id, mac: s.mac, live: await live(s) };
  } finally {
    s.close();
  }
}

export async function readLive(device) {
  const s = await open(device);
  try {
    return await live(s);
  } finally {
    s.close();
  }
}

/** Devices this site was already allowed to use (empty if the browser lacks getDevices). */
export async function permittedDevices() {
  return navigator.bluetooth.getDevices ? navigator.bluetooth.getDevices() : [];
}

/**
 * Connect, identify by MAC; if `isMine(id)` download history newer than `sinceFor(id)`
 * (ISO UTC or null = everything) and set the clock. Not mine → disconnect, nothing read.
 * On a dropped link returns what arrived so far; the next sync fills the rest.
 * @returns {Promise<{id: string, rows: object[], skipped: boolean}>}
 */
export async function syncDevice(device, isMine, sinceFor, onProgress = () => {}) {
  let s;
  try {
    s = await open(device);
  } catch (e) {
    // The link sometimes drops right after connecting ("GATT Server is disconnected"); one retry fixes it.
    // Not retried: stock firmware, or a connect that already timed out (would cost another 20 s).
    if (e.notPvvx || e.cause?.name !== 'NetworkError' || e.message.startsWith('[connect]')) throw e;
    debug?.('→ retry after dropped link');
    s = await open(device);
  }
  if (!isMine(s.id)) { s.close(); return { id: s.id, rows: [], skipped: true }; }
  const sinceTs = sinceFor(s.id);
  let rows = [];
  try {
    // Clock first: reading stops early by disconnecting, so there is no "after" to do it in.
    await s.send(cmdSetTime(new Date())); // no need to wait for the echo (GraphMemo doesn't either)
    // Ask for the whole memory; readNewRecords stops at the first record we already have.
    await s.send(cmdGetMemo(0xffff));
    const t0 = performance.now();
    rows = await readNewRecords(s.next, s.id, sinceTs, onProgress);
    debug?.(`→ history: ${rows.length} records, ${Math.round(performance.now() - t0)} ms`);
  } catch (e) {
    if (!rows.length) throw e;
  } finally {
    s.close();
  }
  return { id: s.id, rows, skipped: false };
}
