// Folder with history.csv / devices.csv via the File System Access API (Chrome desktop),
// plus a file-picker fallback for browsers without it (Safari on iPhone).

const DB = 'thermo';
const STORE = 'handles';
const KEY = 'folder';

let folder = null;

function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
    };
  });
}

export const canUseFolder = () => 'showDirectoryPicker' in window;

export async function pickFolder() {
  folder = await window.showDirectoryPicker({ mode: 'readwrite', id: 'thermo' });
  await idb('readwrite', (s) => s.put(folder, KEY));
}

/** @returns {Promise<'ok'|'need-permission'|'none'>} */
export async function restoreFolder() {
  folder = (await idb('readonly', (s) => s.get(KEY))) ?? null;
  if (!folder) return 'none';
  return (await folder.queryPermission({ mode: 'readwrite' })) === 'granted' ? 'ok' : 'need-permission';
}

/** Must be called from a user gesture (click). */
export async function requestAccess() {
  return !!folder && (await folder.requestPermission({ mode: 'readwrite' })) === 'granted';
}

export const folderName = () => folder?.name ?? null;

export async function readFile(name) {
  try {
    const fh = await folder.getFileHandle(name);
    return await (await fh.getFile()).text();
  } catch (e) {
    if (e.name === 'NotFoundError') return '';
    throw e;
  }
}

/** Append text; writes `headerIfNew` + newline first when the file is new or empty. */
export async function appendFile(name, text, headerIfNew) {
  const fh = await folder.getFileHandle(name, { create: true });
  const size = (await fh.getFile()).size;
  const w = await fh.createWritable({ keepExistingData: true });
  try {
    await w.seek(size);
    if (size === 0) await w.write(headerIfNew + '\n');
    await w.write(text);
  } finally {
    await w.close();
  }
}

export async function writeFile(name, text) {
  const fh = await folder.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  try {
    await w.write(text);
  } finally {
    await w.close();
  }
}

/** Safari fallback: read the user-picked history.csv / devices.csv by name. */
export async function readPicked(files) {
  const out = { history: '', devices: '' };
  for (const f of files) {
    if (f.name.startsWith('history')) out.history = await f.text();
    else if (f.name.startsWith('devices')) out.devices = await f.text();
  }
  return out;
}
