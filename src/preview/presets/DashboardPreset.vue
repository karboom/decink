<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '../../i18n'

const props = defineProps<{ animate?: boolean }>()

const stats = [
  { labelKey: 'pp.dash.stat.users', value: 1284, suffix: '', delta: 12.5, up: true },
  { labelKey: 'pp.dash.stat.active', value: 8642, suffix: '', delta: 8.2, up: true },
  { labelKey: 'pp.dash.stat.conv', value: 3.6, suffix: '%', delta: -0.8, up: false },
  { labelKey: 'pp.dash.stat.revenue', value: 48620, suffix: '', delta: 5.4, up: true },
]
const channels = [
  { nameKey: 'pp.dash.ch.direct', pct: 62 },
  { nameKey: 'pp.dash.ch.social', pct: 48 },
  { nameKey: 'pp.dash.ch.search', pct: 35 },
  { nameKey: 'pp.dash.ch.email', pct: 22 },
]
const activity = [
  { whoKey: 'pp.dash.act.a1w', whatKey: 'pp.dash.act.a1d', timeKey: 'pp.dash.act.a1t' },
  { whoKey: 'pp.dash.act.a2w', whatKey: 'pp.dash.act.a2d', timeKey: 'pp.dash.act.a2t' },
  { whoKey: 'pp.dash.act.a3w', whatKey: 'pp.dash.act.a3d', timeKey: 'pp.dash.act.a3t' },
  { whoKey: 'pp.dash.act.a4w', whatKey: 'pp.dash.act.a4d', timeKey: 'pp.dash.act.a4t' },
]

const disp = ref<number[]>(stats.map(() => 0))
const barHeights = ref<number[]>(Array(7).fill(0))
const barValues = [42, 68, 51, 82, 60, 74, 90]
let raf = 0

// line / area chart: map 7 values onto a 300x100 viewBox
// stacked bar chart (new vs returning), heights in %
const stackedValues = [
  { a: 38, b: 22 }, { a: 50, b: 18 }, { a: 42, b: 26 }, { a: 64, b: 20 },
  { a: 48, b: 24 }, { a: 58, b: 16 }, { a: 40, b: 28 },
]
const lineValues = [30, 45, 38, 62, 54, 74, 68]
const lineMax = 90
const linePts = lineValues.map((v, i) => {
  const x = (i / (lineValues.length - 1)) * 300
  const y = 100 - (v / lineMax) * 92
  return { x, y }
})
const linePath = linePts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
const areaPath = `${linePath} L300 100 L0 100 Z`
const chartType = ref<'bar' | 'area'>('bar')

// donut chart: revenue by category
const donut = [
  { nameKey: 'pp.dash.rev.sub', value: 46, color: 'var(--app-primary)' },
  { nameKey: 'pp.dash.rev.one', value: 28, color: 'var(--app-success)' },
  { nameKey: 'pp.dash.rev.pro', value: 16, color: 'var(--app-warning)' },
  { nameKey: 'pp.dash.rev.other', value: 10, color: 'var(--app-info)' },
]
let acc = 0
const donutSegs = donut.map((d) => {
  const seg = { ...d, dasharray: `${d.value} ${100 - d.value}`, offset: (100 - acc) % 100 }
  acc += d.value
  return seg
})

function format(v: number, suffix: string): string {
  if (suffix === '%') return v.toFixed(1) + '%'
  return Math.round(v).toLocaleString('en-US')
}
function run() {
  cancelAnimationFrame(raf)
  const to = stats.map((s) => s.value)
  if (props.animate === false) {
    disp.value = to
    barHeights.value = barValues.slice()
    return
  }
  const from = disp.value.slice()
  const start = performance.now()
  const dur = 900
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / dur)
    const e = 1 - Math.pow(1 - t, 3)
    disp.value = to.map((v, i) => from[i] + (v - from[i]) * e)
    if (t < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
  barHeights.value = Array(barValues.length).fill(0)
  window.setTimeout(() => (barHeights.value = barValues.slice()), 60)
}
onMounted(run)
onBeforeUnmount(() => cancelAnimationFrame(raf))

type OrderStatus = 'paid' | 'pending' | 'refunded'
const orders: { id: string; name: string; amount: number; status: OrderStatus }[] = [
  { id: '#1024', name: 'Alice Chen', amount: 2400, status: 'paid' },
  { id: '#1025', name: 'Bob Lee', amount: 860, status: 'pending' },
  { id: '#1026', name: 'Carol Wu', amount: 3200, status: 'refunded' },
  { id: '#1027', name: 'David Kim', amount: 1240, status: 'paid' },
  { id: '#1028', name: 'Eva Green', amount: 560, status: 'pending' },
]
const badge = (s: OrderStatus) => (s === 'paid' ? 'pp-badge--success' : s === 'pending' ? 'pp-badge--warning' : 'pp-badge--danger')
const nav = [
  { path: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', labelKey: 'pp.dash.nav.overview', active: true },
  { path: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M17 11a2.5 2.5 0 1 0 0-5M21 20v-1.3a3.5 3.5 0 0 0-2.6-3.4', labelKey: 'pp.dash.nav.users' },
  { path: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', labelKey: 'pp.dash.nav.orders' },
  { path: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 3v18M4 7.5l8 4.5 8-4.5', labelKey: 'pp.dash.nav.products' },
  { path: 'M4 19V5M4 19h16M8 15l3-4 3 2 4-6', labelKey: 'pp.dash.nav.analytics' },
  { path: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z', labelKey: 'pp.dash.nav.settings' },
]
</script>

<template>
  <div class="pp pp--dash">
    <div class="pp-dash">
      <aside class="pp-dash__side">
        <div class="pp-dash__brand"><div class="pp-avatar" style="width: 26px; height: 26px">A</div> {{ t('pp.dash.brand') }}</div>
        <div v-for="n in nav" :key="n.labelKey" class="pp-nav-item" :class="{ active: n.active }">
          <svg class="pp-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="n.path" /></svg>{{ t(n.labelKey) }}
        </div>
        <div class="pp-dash__user">
          <div class="pp-avatar">A</div>
          <div>{{ t('pp.dash.user') }}<br /><span class="pp-sub">{{ t('pp.dash.admin') }}</span></div>
        </div>
      </aside>

      <div class="pp-dash__main">
        <div class="pp-dash__top">
          <input class="pp-search" :placeholder="t('pp.dash.searchPh')" style="width: 220px" />
          <div class="pp-row" style="gap: 10px">
            <span class="pp-badge">{{ t('pp.dash.notif', { n: 3 }) }}</span>
            <div class="pp-avatar">A</div>
          </div>
        </div>

        <div class="pp-dash__content">
          <div class="pp-row pp-between">
            <div>
              <h1 class="pp-title">{{ t('pp.dash.title') }}</h1>
              <p class="pp-sub">{{ t('pp.dash.subtitle') }}</p>
            </div>
            <div class="pp-row">
              <button class="pp-btn pp-btn--sm">{{ t('pp.dash.range7') }}</button>
              <button class="pp-btn pp-btn--sm pp-btn--primary">{{ t('pp.dash.export') }}</button>
            </div>
          </div>

          <div class="pp-grid pp-grid--4">
            <div v-for="(s, i) in stats" :key="s.labelKey" class="pp-stat">
              <div class="pp-stat__label">{{ t(s.labelKey) }}</div>
              <div class="pp-stat__value">{{ format(disp[i], s.suffix) }}</div>
              <div class="pp-stat__delta" :class="s.up ? 'pp-up' : 'pp-down'">
                {{ s.up ? '▲' : '▼' }} {{ Math.abs(s.delta) }}%
              </div>
            </div>
          </div>

          <div class="pp-grid pp-grid--sidebar">
            <div class="pp-card">
              <div class="pp-row pp-between" style="margin-bottom: 16px">
                <div class="pp-h2">{{ t('pp.dash.trend') }}</div>
                <div class="pp-row" style="gap: 8px">
                  <div class="pp-switch">
                    <button :class="{ active: chartType === 'bar' }" @click="chartType = 'bar'">{{ t('pp.dash.chartBar') }}</button>
                    <button :class="{ active: chartType === 'area' }" @click="chartType = 'area'">{{ t('pp.dash.chartArea') }}</button>
                  </div>
                  <span class="pp-sub">{{ t('pp.dash.last7') }}</span>
                </div>
              </div>
              <div v-if="chartType === 'bar'" class="pp-bars">
                <div v-for="(h, i) in barHeights" :key="i" class="pp-bar" :style="{ height: h + '%' }" />
              </div>
              <svg v-else class="pp-line" viewBox="0 0 300 100" preserveAspectRatio="none">
                <line class="pp-grid-line" x1="0" y1="25" x2="300" y2="25" />
                <line class="pp-grid-line" x1="0" y1="50" x2="300" y2="50" />
                <line class="pp-grid-line" x1="0" y1="75" x2="300" y2="75" />
                <path class="fill" :d="areaPath" />
                <path class="stroke" :d="linePath" vector-effect="non-scaling-stroke" />
                <circle v-for="(p, i) in linePts" :key="i" :cx="p.x" :cy="p.y" r="2.4" vector-effect="non-scaling-stroke" />
              </svg>
            </div>

            <div class="pp-card">
              <div class="pp-h2" style="margin-bottom: 14px">{{ t('pp.dash.traffic') }}</div>
              <div class="pp-stack" style="gap: 12px">
                <div v-for="c in channels" :key="c.nameKey">
                  <div class="pp-row pp-between" style="font-size: 13px; margin-bottom: 4px">
                    <span>{{ t(c.nameKey) }}</span><span class="pp-sub">{{ c.pct }}%</span>
                  </div>
                  <div style="height: 6px; border-radius: 999px; background: var(--app-bg)">
                    <div :style="{ width: c.pct + '%', height: '100%', borderRadius: '999px', background: 'var(--app-primary)' }" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="pp-grid pp-grid--sidebar">
            <div class="pp-card">
              <div class="pp-h2" style="margin-bottom: 14px">{{ t('pp.dash.revenueSplit') }}</div>
              <div class="pp-donut">
                <svg viewBox="0 0 42 42">
                  <circle class="track" cx="21" cy="21" r="15.915" />
                  <circle
                    v-for="(s, i) in donutSegs"
                    :key="i"
                    class="ring"
                    cx="21"
                    cy="21"
                    r="15.915"
                    :stroke="s.color"
                    :stroke-dasharray="s.dasharray"
                    :stroke-dashoffset="s.offset"
                  />
                </svg>
                <div class="pp-donut__legend">
                  <div v-for="s in donutSegs" :key="s.nameKey" class="pp-row" style="gap: 8px">
                    <span class="dot" :style="{ background: s.color }" />
                    <span style="flex: 1">{{ t(s.nameKey) }}</span>
                    <span class="pp-sub">{{ s.value }}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="pp-card">
              <div class="pp-h2" style="margin-bottom: 14px">{{ t('pp.dash.weekly') }}</div>
              <div class="pp-row" style="align-items: flex-end; gap: 8px; height: 130px">
                <div v-for="(v, i) in stackedValues" :key="i" style="flex: 1; display: flex; flex-direction: column; gap: 2px; justify-content: flex-end; height: 100%">
                  <div class="pp-bar" :style="{ height: v.b + '%', background: 'color-mix(in srgb, var(--app-primary) 45%, transparent)' }" />
                  <div class="pp-bar" :style="{ height: v.a + '%' }" />
                </div>
              </div>
              <div class="pp-row" style="gap: 14px; margin-top: 12px; font-size: 12px; color: var(--app-text-muted)">
                <span class="pp-row" style="gap: 5px"><span class="dot" style="width: 9px; height: 9px; border-radius: 999px; background: var(--app-primary)" /> {{ t('pp.dash.seriesNew') }}</span>
                <span class="pp-row" style="gap: 5px"><span class="dot" style="width: 9px; height: 9px; border-radius: 999px; background: color-mix(in srgb, var(--app-primary) 45%, transparent)" /> {{ t('pp.dash.seriesReturn') }}</span>
              </div>
            </div>
          </div>

          <div class="pp-grid pp-grid--sidebar">
            <div class="pp-card">
              <div class="pp-h2" style="margin-bottom: 10px">{{ t('pp.dash.recentOrders') }}</div>
              <table class="pp-table">
                <thead>
                  <tr><th>{{ t('pp.dash.col.order') }}</th><th>{{ t('pp.dash.col.customer') }}</th><th>{{ t('pp.dash.col.amount') }}</th><th>{{ t('pp.dash.col.status') }}</th></tr>
                </thead>
                <tbody>
                  <tr v-for="o in orders" :key="o.id">
                    <td>{{ o.id }}</td>
                    <td>{{ o.name }}</td>
                    <td>¥{{ o.amount.toLocaleString() }}</td>
                    <td><span class="pp-badge" :class="badge(o.status)">{{ t('pp.dash.status.' + o.status) }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="pp-card">
              <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.dash.activity') }}</div>
              <div class="pp-stack" style="gap: 12px">
                <div v-for="(a, i) in activity" :key="i" class="pp-row" style="gap: 8px; align-items: flex-start">
                  <div class="pp-avatar" style="width: 26px; height: 26px; font-size: 11px">{{ t(a.whoKey)[0] }}</div>
                  <div style="font-size: 13px">
                    <div><b>{{ t(a.whoKey) }}</b> {{ t(a.whatKey) }}</div>
                    <div class="pp-sub">{{ t(a.timeKey) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>