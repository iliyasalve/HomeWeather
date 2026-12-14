import { test } from 'node:test';
import assert from 'node:assert/strict';
import { series, lowBattery, PERIODS } from '../src/aggregate.js';

const now = new Date('2026-12-13T12:00:00Z');
const row = (iso, tempC, batteryMv = 2790, device = 'A') => ({ device, ts: iso, tempC, humidity: 50, batteryMv });
const ms = (iso) => Date.parse(iso);

test('periods table', () => {
  assert.deepEqual(PERIODS.week, { spanH: 168, bucketMin: 60 });
  assert.equal(PERIODS.day.bucketMin, 0);
});

test('day: raw points, avg=min=max', () => {
  const rows = [row('2026-12-13T10:00:00Z', 20), row('2026-12-13T10:30:00Z', 21), row('2026-12-13T11:00:00Z', 22)];
  assert.deepEqual(series(rows, 'A', 'day', now, 'tempC'), [
    [ms('2026-12-13T10:00:00Z'), 20, 20, 20],
    [ms('2026-12-13T10:30:00Z'), 21, 21, 21],
    [ms('2026-12-13T11:00:00Z'), 22, 22, 22],
  ]);
});

test('week: one hour bucket → avg/min/max at bucket middle', () => {
  const rows = ['00', '15', '30', '45'].map((m, i) => row(`2026-12-13T10:${m}:00Z`, 20 + i));
  assert.deepEqual(series(rows, 'A', 'week', now, 'tempC'), [[ms('2026-12-13T10:30:00Z'), 21.5, 20, 23]]);
});

test('gap of 3h inside a day inserts a null break', () => {
  const rows = [row('2026-12-13T06:00:00Z', 20), row('2026-12-13T09:00:00Z', 21)];
  const s = series(rows, 'A', 'day', now, 'tempC');
  assert.equal(s.length, 3);
  assert.deepEqual(s[1].slice(1), [null, null, null]);
  assert.ok(s[1][0] > s[0][0] && s[1][0] < s[2][0]);
});

test('normal 30-min spacing has no break', () => {
  const rows = [row('2026-12-13T06:00:00Z', 20), row('2026-12-13T06:30:00Z', 21)];
  assert.equal(series(rows, 'A', 'day', now, 'tempC').length, 2);
});

test('outside window and other devices excluded; unsorted input sorted', () => {
  const rows = [row('2026-12-13T11:00:00Z', 22), row('2026-12-11T10:00:00Z', 1), row('2026-12-13T10:30:00Z', 21), row('2026-12-13T10:45:00Z', 9, 2790, 'B')];
  assert.deepEqual(series(rows, 'A', 'day', now, 'tempC').map(p => p[1]), [21, 22]);
});

test('all period keeps everything', () => {
  const rows = [row('2020-06-01T00:00:00Z', 5), row('2026-12-13T00:00:00Z', 6)];
  assert.equal(series(rows, 'A', 'all', now, 'tempC').filter(p => p[1] !== null).length, 2);
});

test('lowBattery uses the latest record', () => {
  assert.equal(lowBattery([row('2026-12-13T10:00:00Z', 20, 2600), row('2026-12-13T11:00:00Z', 20, 2400)], 'A'), true);
  assert.equal(lowBattery([row('2026-12-13T11:00:00Z', 20, 2400), row('2026-12-13T10:00:00Z', 20, 2600)], 'A'), true);
  assert.equal(lowBattery([row('2026-12-13T11:00:00Z', 20, 2600)], 'A'), false);
  assert.equal(lowBattery([], 'A'), false);
  assert.equal(lowBattery([row('2026-12-13T11:00:00Z', 20, 2600)], 'A', 2700), true);
});
