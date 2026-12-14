// pvvx custom firmware (ATC_MiThermometer) GATT protocol.
// Commands are written to, and replies notified on, characteristic 0x1F1F of service 0x1F10.
// All multi-byte fields are little-endian.

export const SERVICE = 0x1f10;
export const CHAR = 0x1f1f;

const MIN_VALID_UTC = Date.UTC(2021, 0, 1) / 1000; // earlier = device clock never set

export const cmdGetConfig = () => Uint8Array.of(0x55);

/** Ask for the `count` most recent history records (newest first). */
export function cmdGetMemo(count) {
  const n = Math.min(Math.max(Math.round(count), 1), 0xffff);
  return Uint8Array.of(0x35, n & 0xff, n >> 8, 0, 0);
}

/** Ask for the device MAC (reply type 'mac'). */
export const cmdGetMac = () => Uint8Array.of(0x10);

/** Stable id independent of the name the browser cached: ATC_ + last 3 MAC bytes (pvvx default name). */
export const deviceIdFromMac = (mac) => 'ATC_' + mac.split(':').slice(3).join('');

/** Ask the device to notify the next `count` live measurements. */
export const cmdGetLive = (count) => Uint8Array.of(0x33, Math.min(Math.max(count, 1), 0xff));

/** Set the device clock. The device keeps LOCAL time, not UTC. */
export function cmdSetTime(now) {
  const b = new Uint8Array(5);
  b[0] = 0x23;
  new DataView(b.buffer).setUint32(1, utcMsToLocalEpoch(now.getTime()), true);
  return b;
}

export function parseNotification(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const id = bytes.length ? bytes[0] : -1;
  if (id === 0x35) {
    if (bytes.length >= 13) {
      return {
        type: 'record',
        cnt: v.getUint16(1, true),
        localEpoch: v.getUint32(3, true),
        tempC: v.getInt16(7, true) / 100,
        humidity: v.getUint16(9, true) / 100,
        batteryMv: v.getUint16(11, true),
      };
    }
    if (bytes.length >= 3) return { type: 'end' };
  }
  if (id === 0x33 && bytes.length >= 7) {
    return {
      type: 'live',
      tempC: v.getInt16(3, true) / 100,
      humidity: v.getUint16(5, true) / 100,
      batteryMv: v.getUint16(1, true),
    };
  }
  if (id === 0x10 && bytes.length >= 8 && bytes[1] >= 6) {
    const mac = [...bytes.slice(2, 8)].reverse().map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(':');
    return { type: 'mac', mac };
  }
  if (id === 0x55 && bytes.length >= 12) return { type: 'config' };
  if (id === 0x23 && bytes.length >= 5) return { type: 'time', localEpoch: v.getUint32(1, true) };
  return { type: 'other' };
}

/** Device local-time seconds → ISO UTC string, or null if the clock was never set. */
export function localEpochToUtcIso(localEpoch) {
  // Guess with the offset at the local instant, then re-check the offset at the guess
  // (correct on both sides of a DST switch).
  let utcMs = localEpoch * 1000 + new Date(localEpoch * 1000).getTimezoneOffset() * 60000;
  utcMs = localEpoch * 1000 + new Date(utcMs).getTimezoneOffset() * 60000;
  if (utcMs / 1000 < MIN_VALID_UTC) return null;
  return new Date(utcMs).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function utcMsToLocalEpoch(utcMs) {
  return Math.floor(utcMs / 1000) - new Date(utcMs).getTimezoneOffset() * 60;
}

/**
 * Collect history records (the device sends them newest first) until one is not newer than `sinceTs`,
 * the end marker, or silence. Works for any logging interval: no need to guess how many to ask for.
 * `next(types)` resolves the next notification of those types, or null on silence.
 */
export async function readNewRecords(next, device, sinceTs, onProgress = () => {}) {
  const rows = [];
  for (;;) {
    const m = await next(['record', 'end']);
    if (!m || m.type === 'end') break;
    const ts = localEpochToUtcIso(m.localEpoch);
    if (!ts) continue; // clock not set when this was logged
    if (sinceTs && ts <= sinceTs) break; // reached what we already have
    rows.push({ device, ts, tempC: m.tempC, humidity: m.humidity, batteryMv: m.batteryMv });
    onProgress(rows.length);
  }
  return rows;
}

/**
 * Order the Bluetooth devices to try during sync. Every connect costs seconds (20 s if out of range),
 * so: one entry per device, our own (by pvvx name ATC_xxxxxx) first, other pvvx thermometers skipped,
 * unknown names (e.g. a name cached from stock firmware) last — the caller stops once all of ours are done.
 */
export function syncQueue(devices, mine, remembered = {}) {
  const seen = new Set();
  const uniq = devices.filter((d) => !seen.has(d.id) && seen.add(d.id));
  // remembered: Chrome device id → thermometer id from earlier syncs (Chrome may keep showing a stale name)
  const idOf = (d) => remembered[d.id] ?? (d.name?.startsWith('ATC_') ? d.name : null);
  const ours = uniq.filter((d) => mine.has(idOf(d)));
  const unknown = uniq.filter((d) => idOf(d) === null);
  return [...ours, ...unknown];
}
