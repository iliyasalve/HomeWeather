// Web Bluetooth (Chrome desktop): add a pvvx thermometer, read live values, download history.
import { SERVICE, CHAR, cmdGetConfig, cmdGetMac, cmdGetMemo, cmdGetLive, cmdSetTime, parseNotification, localEpochToUtcIso, deviceIdFromMac } from './pvvx.js';

const RECORD_MS = 30 * 60e3;
const IDLE_MS = 20e3; // no notification this long → give up, keep what we have

/** Connect, subscribe, and expose a "wait for next matching notification" helper. */
async function open(device) {
  const server = await device.gatt.connect();
  const ch = await (await server.getPrimaryService(SERVICE)).getCharacteristic(CHAR);
  const queue = [];
  let waiter = null;
  ch.addEventListener('characteristicvaluechanged', (e) => {
    const v = e.target.value;
    queue.push(parseNotification(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)));
    waiter?.();
  });
  await ch.startNotifications();

  /** Next notification whose type is in `types`, or null after `ms` of silence. */
  async function next(types, ms = IDLE_MS) {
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
  const send = (bytes) => ch.writeValueWithResponse(bytes);
  const close = () => { if (device.gatt.connected) device.gatt.disconnect(); };
  // Identify by MAC: the name Chrome shows may be a stale cache (e.g. LYWSD03MMC from stock firmware).
  await send(cmdGetConfig());
  if (!(await next(['config'], 5e3))) { close(); throw new Error('Это не термометр с прошивкой pvvx'); }
  await send(cmdGetMac());
  const m = await next(['mac'], 5e3);
  if (!m) { close(); throw new Error('Термометр не сообщил MAC'); }
  return { id: deviceIdFromMac(m.mac), mac: m.mac, next, send, close };
}

async function live(session) {
  await session.send(cmdGetLive(1));
  const m = await session.next(['live'], 15e3);
  if (!m) throw new Error('Термометр не прислал показания');
  return { tempC: m.tempC, humidity: m.humidity };
}

/** System chooser → connect → id by MAC + first live reading. Caller confirms ownership. */
export async function pickThermometer() {
  const device = await navigator.bluetooth.requestDevice({
    // 'LYWSD03': Chrome on macOS may still show the stock name cached before reflashing
    filters: [{ namePrefix: 'ATC' }, { namePrefix: 'LYWSD03' }],
    optionalServices: [SERVICE, 0x181a, 0xfcd2],
  });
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
  const s = await open(device);
  if (!isMine(s.id)) { s.close(); return { id: s.id, rows: [], skipped: true }; }
  const sinceTs = sinceFor(s.id);
  const rows = [];
  try {
    const count = sinceTs ? Math.ceil((Date.now() - Date.parse(sinceTs)) / RECORD_MS) + 4 : 0xffff;
    await s.send(cmdGetMemo(count));
    for (;;) {
      const m = await s.next(['record', 'end']);
      if (!m || m.type === 'end') break;
      const ts = localEpochToUtcIso(m.localEpoch);
      if (!ts) continue;
      rows.push({ device: s.id, ts, tempC: m.tempC, humidity: m.humidity, batteryMv: m.batteryMv });
      onProgress(rows.length);
    }
    if (device.gatt.connected) {
      await s.send(cmdSetTime(new Date()));
      await s.next(['time'], 3e3);
    }
  } catch (e) {
    if (!rows.length) throw e;
  } finally {
    s.close();
  }
  return { id: s.id, rows, skipped: false };
}
