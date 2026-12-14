import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/csv.js';

const r = (ts, t = 23.15) => ({ device: 'ATC_A2B0BD', ts, tempC: t, humidity: 50.94, batteryMv: 2790 });

test('empty history', () => {
  assert.deepEqual(c.parseHistory(''), []);
  assert.deepEqual(c.parseHistory(c.HISTORY_HEADER + '\n'), []);
});

test('CRLF, blank lines, no trailing newline', () => {
  const text = c.HISTORY_HEADER + '\r\n' +
    'ATC_A2B0BD,2026-12-12T18:15:00Z,23.15,50.94,2790\r\n\r\n' +
    'ATC_A2B0BD,2026-12-12T18:45:00Z,-1.5,51,2789';
  assert.deepEqual(c.parseHistory(text), [r('2026-12-12T18:15:00Z'), { ...r('2026-12-12T18:45:00Z', -1.5), humidity: 51, batteryMv: 2789 }]);
});

test('newRows drops existing keys and duplicates, sorts by time', () => {
  const existing = [r('2026-12-12T18:15:00Z')];
  const incoming = [r('2026-12-12T19:15:00Z'), r('2026-12-12T18:15:00Z'), r('2026-12-12T18:45:00Z'), r('2026-12-12T19:15:00Z')];
  assert.deepEqual(c.newRows(existing, incoming).map(x => x.ts), ['2026-12-12T18:45:00Z', '2026-12-12T19:15:00Z']);
});

test('same timestamp on another device is not a duplicate', () => {
  const other = { ...r('2026-12-12T18:15:00Z'), device: 'ATC_05E28C' };
  assert.equal(c.newRows([r('2026-12-12T18:15:00Z')], [other]).length, 1);
});

test('toCsvLines', () => {
  assert.equal(c.toCsvLines([r('2026-12-12T18:15:00Z')]), 'ATC_A2B0BD,2026-12-12T18:15:00Z,23.15,50.94,2790\n');
  assert.equal(c.toCsvLines([]), '');
});

test('round trip history', () => {
  const rows = [r('2026-12-12T18:15:00Z'), r('2026-12-12T18:45:00Z', -0.01)];
  assert.deepEqual(c.parseHistory(c.HISTORY_HEADER + '\n' + c.toCsvLines(rows)), rows);
});

test('devices with comma and quote in label round-trip', () => {
  const list = [
    { device: 'ATC_A2B0BD', label: 'Кухня, окно', addedUtc: '2026-12-13T05:00:00Z' },
    { device: 'ATC_05E28C', label: 'Комната "детская"', addedUtc: '2026-12-13T05:01:00Z' },
  ];
  const text = c.devicesToCsv(list);
  assert.ok(text.startsWith('device,label,added_utc\n'));
  assert.ok(text.includes('"Кухня, окно"'));
  assert.deepEqual(c.parseDevices(text), list);
  assert.deepEqual(c.parseDevices(''), []);
});

test('mergeFiles adds only new history rows and new devices, keeps local labels', () => {
  const H = c.HISTORY_HEADER + '\n';
  const out = c.mergeFiles(
    { history: H + 'ATC_A,2026-12-13T10:00:00Z,20,50,2900\n', devices: c.DEVICES_HEADER + '\nATC_A,Кухня,2026-12-01T00:00:00Z\n' },
    { history: H + 'ATC_A,2026-12-13T10:00:00Z,20,50,2900\nATC_B,2026-12-13T09:00:00Z,18,40,2800\n',
      devices: c.DEVICES_HEADER + '\nATC_A,Old name,2026-11-01T00:00:00Z\nATC_B,Окно,2026-12-02T00:00:00Z\n' });
  assert.deepEqual(c.parseHistory(out.history).map((r) => r.device + r.ts),
    ['ATC_B2026-12-13T09:00:00Z', 'ATC_A2026-12-13T10:00:00Z']);
  assert.deepEqual(c.parseDevices(out.devices).map((d) => d.label), ['Кухня', 'Окно']);
});
