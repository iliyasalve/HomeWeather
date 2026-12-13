// Turn history rows into chart series: window by period, average into buckets, mark gaps.

const RECORD_MIN = 30; // device writes one averaged record every 30 min

export const PERIODS = {
  day: { spanH: 24, bucketMin: 0 },
  week: { spanH: 168, bucketMin: 60 },
  month: { spanH: 720, bucketMin: 180 },
  year: { spanH: 8760, bucketMin: 1440 },
  all: { spanH: Infinity, bucketMin: 1440 },
};

/**
 * @returns {Array<[number, number, number, number] | [number, null, null, null]>}
 *   [timeMs, avg, min, max], ascending; a null point breaks the line over a gap.
 */
export function series(rows, device, period, now, field) {
  const { spanH, bucketMin } = PERIODS[period];
  const from = now.getTime() - spanH * 3600e3;
  const pts = rows
    .filter((r) => r.device === device)
    .map((r) => [Date.parse(r.ts), r[field]])
    .filter(([t]) => t >= from && t <= now.getTime())
    .sort((a, b) => a[0] - b[0]);

  let out;
  if (bucketMin === 0) {
    out = pts.map(([t, v]) => [t, v, v, v]);
  } else {
    const size = bucketMin * 60e3;
    const buckets = new Map();
    for (const [t, v] of pts) {
      const k = Math.floor(t / size);
      const b = buckets.get(k) ?? { sum: 0, n: 0, min: Infinity, max: -Infinity };
      b.sum += v; b.n++; b.min = Math.min(b.min, v); b.max = Math.max(b.max, v);
      buckets.set(k, b);
    }
    out = [...buckets].map(([k, b]) => [k * size + size / 2, round(b.sum / b.n), b.min, b.max]);
  }

  const maxGap = 1.5 * Math.max(RECORD_MIN, bucketMin) * 60e3;
  const withGaps = [];
  for (let i = 0; i < out.length; i++) {
    if (i > 0 && out[i][0] - out[i - 1][0] > maxGap) {
      withGaps.push([(out[i][0] + out[i - 1][0]) / 2, null, null, null]);
    }
    withGaps.push(out[i]);
  }
  return withGaps;
}

/** True when the device's most recent record is below the threshold. */
export function lowBattery(rows, device, thresholdMv = 2500) {
  let last = null;
  for (const r of rows) if (r.device === device && (!last || r.ts > last.ts)) last = r;
  return last !== null && last.batteryMv < thresholdMv;
}

const round = (x) => Math.round(x * 100) / 100;
