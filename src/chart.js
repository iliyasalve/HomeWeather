// Charts: card sparklines (plain SVG) and the detail chart (ECharts, loaded globally by index.html).

const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
import { t, num as fmt, lang } from './prefs.js';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Time-axis label in the page language: year on 1 Jan, month on the 1st, day at midnight, else the time. */
function tick(v) {
  const d = new Date(v);
  if (d.getHours() || d.getMinutes()) return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
  if (d.getDate() !== 1) return d.toLocaleDateString(lang, { day: 'numeric', month: 'short' });
  return d.getMonth() ? d.toLocaleDateString(lang, { month: 'short' }) : String(d.getFullYear());
}

/** Small filled line for a room card. `points` = [timeMs, value][] ascending, nulls allowed. */
export function sparkline(svg, points, color) {
  const pts = points.filter((p) => p[1] !== null);
  if (pts.length < 2) { svg.innerHTML = ''; return; }
  const ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  const t0 = pts[0][0], span = pts.at(-1)[0] - t0 || 1;
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${(((p[0] - t0) / span) * 100).toFixed(1)},${(33 - ((p[1] - lo) / (hi - lo || 1)) * 28).toFixed(1)}`).join('');
  const id = 'sp' + Math.random().toString(36).slice(2);
  svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}L100,36L0,36Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
}

/**
 * Detail chart with drag-to-zoom (mouse or finger; vertical finger moves still scroll the page).
 * `onZoom(isZoomed)` toggles the page's reset button.
 */
export function createDetailChart(el, onZoom) {
  // Canvas: Chrome sends a whole gesture to the element it started on, and SVG nodes get replaced on redraw.
  const chart = echarts.init(el, null, { renderer: 'canvas' });
  new ResizeObserver(() => chart.resize()).observe(el);

  el.style.touchAction = 'pan-y';
  const band = document.createElement('div');
  band.className = 'zoom-band';
  el.appendChild(band);
  let x0 = null;
  const local = (e) => e.clientX - el.getBoundingClientRect().left;
  el.addEventListener('pointerdown', (e) => { if (e.button === 0) { x0 = local(e); el.setPointerCapture(e.pointerId); } });
  el.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    const x = local(e);
    Object.assign(band.style, { display: 'block', left: Math.min(x0, x) + 'px', width: Math.abs(x - x0) + 'px' });
  });
  el.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const x = local(e), a = Math.min(x0, x), b = Math.max(x0, x);
    x0 = null; band.style.display = 'none';
    if (b - a < 8) return; // a tap: leave it to the tooltip
    const [v1, v2] = [a, b].map((px) => chart.convertFromPixel({ xAxisIndex: 0 }, px));
    chart.dispatchAction({ type: 'dataZoom', startValue: v1, endValue: v2 });
    onZoom(true);
  });
  el.addEventListener('pointercancel', () => { x0 = null; band.style.display = 'none'; });

  // Health-style swap: old chart fades out, new one fades in. Clicks during the fade keep only the latest data.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let next = null, busy = false, drawn = false;
  async function swap() {
    busy = true;
    if (drawn && !still.matches) await el.animate({ opacity: [1, 0] }, { duration: 120, easing: 'ease-in' }).finished;
    draw(...next); next = null; drawn = true; busy = false;
    if (!still.matches) el.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
  }

  return {
    reset() { chart.dispatchAction({ type: 'dataZoom', start: 0, end: 100 }); onZoom(false); },
    /**
     * @param {{label: string, color: string, data: [number, number|null][]}[]} lines
     * @param {{unit: string, decimals: number, area: boolean}} opt  area: gradient fill (single room)
     */
    render(lines, opt) { next = [lines, opt]; if (!busy) swap(); },
  };

  function draw(lines, { unit, decimals, area }) {
    const axis = { color: css('--text-2'), fontSize: 12 };
    const empty = lines.every((l) => !l.data.some((p) => p[1] !== null));
    chart.setOption({
      animation: false, // the fade in swap() is the only motion; ECharts' point morphing looked chaotic
      grid: { left: 40, right: 8, top: 12, bottom: 24 },
      dataZoom: [{ type: 'inside', xAxisIndex: [0], filterMode: 'none', zoomOnMouseWheel: false, moveOnMouseWheel: false, moveOnMouseMove: false }],
      title: { show: empty, text: t('chartEmpty'), left: 'center', top: 'middle', textStyle: { color: css('--text-2'), fontSize: 14, fontWeight: 500 } },
      tooltip: {
        trigger: 'axis', backgroundColor: css('--card'), borderWidth: 0,
        extraCssText: 'border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.15)', textStyle: { color: css('--text') },
        formatter: (ps) => {
          const when = new Date(ps[0].value[0]).toLocaleString(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          return esc(when) + ps.map((p) => `<br>${p.marker}${esc(p.seriesName)} <b>${p.value[1] == null ? '—' : fmt(p.value[1], decimals) + unit}</b>`).join('');
        },
        axisPointer: { lineStyle: { color: css('--text-2'), type: 'solid' } },
      },
      xAxis: { type: 'time', axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: false },
        axisLabel: { ...axis, hideOverlap: true, formatter: tick } },
      yAxis: { type: 'value', scale: true, splitNumber: 4, axisLabel: { ...axis, formatter: (x) => x.toLocaleString(lang) + unit },
        splitLine: { lineStyle: { color: css('--sep') } } },
      series: lines.map((l) => ({
        type: 'line', name: l.label, smooth: 0.35, showSymbol: false, connectNulls: false,
        lineStyle: { color: l.color, width: area ? 2.5 : 2 }, itemStyle: { color: l.color },
        areaStyle: area ? { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: l.color + '55' }, { offset: 1, color: l.color + '00' }]) } : undefined,
        data: l.data,
      })),
    }, true);
    onZoom(false);
  }
}
