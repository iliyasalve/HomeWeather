// Run: TZ=Europe/Paris node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/pvvx.js';

test('get config command', () => {
  assert.deepEqual([...p.cmdGetConfig()], [0x55]);
});

test('get memo command', () => {
  assert.deepEqual([...p.cmdGetMemo(20)], [0x35, 20, 0, 0, 0]);
  assert.deepEqual([...p.cmdGetMemo(70000)], [0x35, 0xff, 0xff, 0, 0]);
  assert.deepEqual([...p.cmdGetMemo(0)], [0x35, 1, 0, 0, 0]);
});

test('get live command', () => {
  assert.deepEqual([...p.cmdGetLive(3)], [0x33, 3]);
});

test('parse record', () => {
  // cnt=1, local time 0x6763ABC0, 23.15°C, 50.94%, 2790 mV
  const b = Uint8Array.from([0x35, 1, 0, 0xC0, 0xAB, 0x63, 0x67, 0x0B, 0x09, 0xE6, 0x13, 0xE6, 0x0A]);
  assert.deepEqual(p.parseNotification(b),
    { type: 'record', cnt: 1, localEpoch: 0x6763ABC0, tempC: 23.15, humidity: 50.94, batteryMv: 2790 });
});

test('negative temperature', () => {
  const b = Uint8Array.from([0x35, 1, 0, 0, 0, 0x80, 0x67, 0x0C, 0xFE, 0, 0, 0, 0]); // -5.00
  assert.equal(p.parseNotification(b).tempC, -5);
});

test('short 35 is end', () => {
  assert.equal(p.parseNotification(Uint8Array.from([0x35, 0, 0])).type, 'end');
});

test('config and time packets', () => {
  assert.equal(p.parseNotification(new Uint8Array([0x55, ...new Array(12).fill(0)])).type, 'config');
  const t = p.parseNotification(Uint8Array.from([0x23, 0xC0, 0xAB, 0x63, 0x67]));
  assert.deepEqual(t, { type: 'time', localEpoch: 0x6763ABC0 });
  assert.equal(p.parseNotification(Uint8Array.from([0x99])).type, 'other');
});

test('parse live measurement', () => {
  // 33 | vbat 2880 | temp 23.23 | hum 49.01 | id 6 | flg 5
  const b = Uint8Array.from([0x33, 0x40, 0x0B, 0x13, 0x09, 0x25, 0x13, 0x06, 0x00, 0x05]);
  assert.deepEqual(p.parseNotification(b), { type: 'live', tempC: 23.23, humidity: 49.01, batteryMv: 2880 });
});

test('local to UTC, winter and summer (Europe/Paris)', () => {
  assert.equal(p.localEpochToUtcIso(Date.UTC(2026, 11, 12, 19, 15) / 1000), '2026-12-12T18:15:00Z');
  assert.equal(p.localEpochToUtcIso(Date.UTC(2026, 6, 1, 12, 0) / 1000), '2026-07-01T10:00:00Z');
});

test('local to UTC around DST switch (Europe/Paris, 2026-03-29 02:00→03:00)', () => {
  // 01:30 local (UTC+1) → 00:30Z ; 03:30 local (UTC+2) → 01:30Z
  assert.equal(p.localEpochToUtcIso(Date.UTC(2026, 2, 29, 1, 30) / 1000), '2026-03-29T00:30:00Z');
  assert.equal(p.localEpochToUtcIso(Date.UTC(2026, 2, 29, 3, 30) / 1000), '2026-03-29T01:30:00Z');
});

test('unset clock dropped', () => {
  assert.equal(p.localEpochToUtcIso(3600), null);
});

test('set time sends local epoch', () => {
  const b = p.cmdSetTime(new Date('2026-12-12T18:15:00Z')); // Paris: 19:15 local
  assert.equal(b[0], 0x23);
  assert.equal(new DataView(b.buffer).getUint32(1, true), Date.UTC(2026, 11, 12, 19, 15) / 1000);
});

test('get MAC command and reply → stable device id', () => {
  assert.deepEqual([...p.cmdGetMac()], [0x10]);
  // 10 | len 8 | mac LE BD B0 A2 38 C1 A4 | 2 random bytes
  const m = p.parseNotification(Uint8Array.from([0x10, 8, 0xBD, 0xB0, 0xA2, 0x38, 0xC1, 0xA4, 0x12, 0x34]));
  assert.deepEqual(m, { type: 'mac', mac: 'A4:C1:38:A2:B0:BD' });
  assert.equal(p.deviceIdFromMac(m.mac), 'ATC_A2B0BD');
});

test('readNewRecords stops at the first record already saved, whatever the logging interval', async () => {
  const at = (iso) => Date.parse(iso) / 1000 + 3600; // device clock is Paris local time; Dec = UTC+1
  const rec = (iso) => ({ type: 'record', localEpoch: at(iso), tempC: 20, humidity: 50, batteryMv: 2900 });
  // newest first, 10-minute steps: a 30-minute guess would have asked for too few
  const stream = [rec('2026-12-13T12:30:00Z'), rec('2026-12-13T12:20:00Z'), rec('2026-12-13T12:10:00Z'),
    rec('2026-12-13T12:00:00Z'), rec('2026-12-13T11:50:00Z')];
  const next = async () => stream.shift() ?? null;
  const rows = await p.readNewRecords(next, 'ATC_X', '2026-12-13T12:00:00Z');
  assert.deepEqual(rows.map((r) => r.ts), ['2026-12-13T12:30:00Z', '2026-12-13T12:20:00Z', '2026-12-13T12:10:00Z']);
  assert.equal(stream.length, 1, 'stopped reading at the saved record');
});

test('readNewRecords with nothing saved reads to the end marker', async () => {
  const stream = [{ type: 'record', localEpoch: Date.parse('2026-12-13T13:00:00Z') / 1000, tempC: 1, humidity: 2, batteryMv: 3 }, { type: 'end' }];
  const rows = await p.readNewRecords(async () => stream.shift() ?? null, 'ATC_X', null);
  assert.equal(rows.length, 1);
});

test('syncQueue: own thermometers first, foreign pvvx ones never, duplicates once', () => {
  const d = (id, name) => ({ id, name });
  const q = p.syncQueue([
    d('a', 'LYWSD03MMC'), // stock name: could be a stale name of ours, try last
    d('b', 'ATC_111111'), // someone else's pvvx thermometer: never connect
    d('c', 'ATC_A2B0BD'),
    d('c', 'ATC_A2B0BD'), // same device from getDevices() and from this session
  ], new Set(['ATC_A2B0BD']));
  assert.deepEqual(q.map((x) => x.id), ['c', 'a']);
});

test('syncQueue: a device remembered by its Chrome id counts as ours even under a stale name', () => {
  const d = (id, name) => ({ id, name });
  const q = p.syncQueue([d('k', 'LYWSD03MMC'), d('w', 'LYWSD03MMC'), d('x', 'LYWSD03MMC')],
    new Set(['ATC_A2B0BD']), { w: 'ATC_A2B0BD', x: 'ATC_999999', k: 'not-pvvx' });
  assert.deepEqual(q.map((x) => x.id), ['w']); // x is someone else's, k has stock firmware
});
