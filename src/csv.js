// history.csv and devices.csv: the data contract shared by the Mac page now and the Raspberry Pi later.

export const HISTORY_HEADER = 'device,ts_utc,temp_c,humidity,battery_mv';
export const DEVICES_HEADER = 'device,label,added_utc';

const lines = (text) => text.split(/\r?\n/).filter((l) => l.trim() !== '');
const key = (row) => row.device + '|' + row.ts;

/** @returns {{device:string, ts:string, tempC:number, humidity:number, batteryMv:number}[]} */
export function parseHistory(text) {
  return lines(text)
    .filter((l) => l !== HISTORY_HEADER)
    .map((l) => {
      const [device, ts, t, h, mv] = l.split(',');
      return { device, ts, tempC: Number(t), humidity: Number(h), batteryMv: Number(mv) };
    });
}

/** Rows from `incoming` whose (device, ts) is not in `existing` nor repeated, sorted by time. */
export function newRows(existing, incoming) {
  const seen = new Set(existing.map(key));
  const out = [];
  for (const row of incoming) {
    if (seen.has(key(row))) continue;
    seen.add(key(row));
    out.push(row);
  }
  return out.sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));
}

export const toCsvLines = (rows) =>
  rows.map((r) => `${r.device},${r.ts},${r.tempC},${r.humidity},${r.batteryMv}\n`).join('');

// --- devices.csv: labels are user text, so quote per RFC 4180 ---

const quote = (s) => (/[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);

function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

export function parseDevices(text) {
  return lines(text)
    .filter((l) => l !== DEVICES_HEADER)
    .map((l) => {
      const [device, label, addedUtc] = splitCsvLine(l);
      return { device, label, addedUtc };
    });
}

export const devicesToCsv = (list) =>
  DEVICES_HEADER + '\n' + list.map((d) => `${d.device},${quote(d.label)},${d.addedUtc}\n`).join('');

/**
 * Combine CSV files picked by the user with the ones already stored (no folder access, e.g. Android):
 * history gets only rows it doesn't have; devices gets only thermometers it doesn't know (local names win).
 */
export function mergeFiles(stored, picked) {
  const history = parseHistory(stored.history);
  const devices = parseDevices(stored.devices);
  const all = [...history, ...newRows(history, parseHistory(picked.history))]
    .sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));
  const known = new Set(devices.map((d) => d.device));
  const extra = parseDevices(picked.devices).filter((d) => !known.has(d.device));
  return { history: HISTORY_HEADER + '\n' + toCsvLines(all), devices: devicesToCsv([...devices, ...extra]) };
}
