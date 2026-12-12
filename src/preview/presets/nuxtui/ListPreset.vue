<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { t } from '../../../i18n'

const props = defineProps<{ animate?: boolean }>()

type Stage = 'lead' | 'qualified' | 'won' | 'lost'
type Owner = 'alice' | 'bob' | 'carol' | 'david'
interface Row {
  id: number
  company: string
  contact: string
  email: string
  stage: Stage
  owner: Owner
  amount: number
  lastKey: string
}

const allRows: Row[] = [
  { id: 1, company: '星河科技', contact: '陈晓', email: 'chen@xinghe.com', stage: 'qualified', owner: 'alice', amount: 128000, lastKey: 'pp.crm.last.2h' },
  { id: 2, company: '云图数据', contact: '李博', email: 'li@yuntu.com', stage: 'lead', owner: 'bob', amount: 56000, lastKey: 'pp.crm.last.yesterday' },
  { id: 3, company: '智联制造', contact: '王敏', email: 'wang@zhilian.com', stage: 'won', owner: 'carol', amount: 320000, lastKey: 'pp.crm.last.3d' },
  { id: 4, company: '光年传媒', contact: '赵磊', email: 'zhao@guangnian.com', stage: 'qualified', owner: 'alice', amount: 88000, lastKey: 'pp.crm.last.5h' },
  { id: 5, company: '深蓝医疗', contact: '孙悦', email: 'sun@shenlan.com', stage: 'lost', owner: 'david', amount: 45000, lastKey: 'pp.crm.last.1w' },
  { id: 6, company: '恒信金融', contact: '周涛', email: 'zhou@hengxin.com', stage: 'won', owner: 'bob', amount: 560000, lastKey: 'pp.crm.last.now' },
]

const rows = ref<Row[]>([])
const loading = ref(true)
const searching = ref(false)
const query = ref('')
/**
 * reka-ui rejects an empty-string `SelectItem` value (it is reserved for
 * clearing the selection), so the neutral option needs a real sentinel.
 */
const ANY = 'any'
const stageFilter = ref(ANY)
const ownerFilter = ref(ANY)
const selected = ref<number[]>([])
let timer = 0

const money = (n: number) => '¥' + n.toLocaleString('en-US')

const nav = [
  { path: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M17 11a2.5 2.5 0 1 0 0-5M21 20v-1.3a3.5 3.5 0 0 0-2.6-3.4', labelKey: 'pp.crm.nav.customers', active: true },
  { path: 'M4 6h16v12H4zM8 6V4M16 6V4M4 10h16', labelKey: 'pp.crm.nav.contacts' },
  { path: 'M4 19V5M4 19h16M8 15l3-4 3 2 4-6', labelKey: 'pp.crm.nav.deals' },
  { path: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 3v18M4 7.5l8 4.5 8-4.5', labelKey: 'pp.crm.nav.reports' },
  { path: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.3 3h-4l-.3 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5.7 12a7 7 0 0 0 .1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.3 2.6h4l.3-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5A7 7 0 0 0 19 12z', labelKey: 'pp.crm.nav.settings' },
]

const stageItems = computed(() => [
  { label: t('pp.crm.allStage'), value: ANY },
  { label: t('pp.crm.stage.lead'), value: 'lead' },
  { label: t('pp.crm.stage.qualified'), value: 'qualified' },
  { label: t('pp.crm.stage.won'), value: 'won' },
  { label: t('pp.crm.stage.lost'), value: 'lost' },
])
const ownerItems = computed(() => [
  { label: t('pp.crm.allOwner'), value: ANY },
  { label: 'Alice', value: 'alice' },
  { label: 'Bob', value: 'bob' },
  { label: 'Carol', value: 'carol' },
  { label: 'David', value: 'david' },
])

function filtered(): Row[] {
  const q = query.value.trim().toLowerCase()
  return allRows.filter(
    (r) =>
      (!q || r.company.toLowerCase().includes(q) || r.contact.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)) &&
      (stageFilter.value === ANY || r.stage === stageFilter.value) &&
      (ownerFilter.value === ANY || r.owner === ownerFilter.value),
  )
}
function load() {
  loading.value = true
  rows.value = []
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    rows.value = filtered()
    loading.value = false
  }, props.animate === false ? 0 : 800)
}
function onFilter() {
  searching.value = true
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    rows.value = filtered()
    searching.value = false
  }, props.animate === false ? 0 : 350)
}
function toggleRow(id: number) {
  selected.value = selected.value.includes(id) ? selected.value.filter((x) => x !== id) : [...selected.value, id]
}
const allChecked = () => rows.value.length > 0 && rows.value.every((r) => selected.value.includes(r.id))
function toggleAll() {
  selected.value = allChecked() ? [] : rows.value.map((r) => r.id)
}
onMounted(load)
watch([stageFilter, ownerFilter], () => onFilter())
onBeforeUnmount(() => clearTimeout(timer))

const stageColor = (s: Stage) => (s === 'won' ? 'success' : s === 'lost' ? 'error' : s === 'lead' ? 'neutral' : 'primary')
</script>

<template>
  <div class="pp pp--dash">
    <div class="pp-dash">
      <aside class="pp-dash__side">
        <div class="pp-dash__brand"><UAvatar text="A" size="3xs" /> {{ t('pp.crm.brand') }}</div>
        <div v-for="n in nav" :key="n.labelKey" class="pp-nav-item" :class="{ active: n.active }">
          <svg class="pp-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="n.path" /></svg>{{ t(n.labelKey) }}
        </div>
        <div class="pp-dash__user">
          <UAvatar text="A" size="3xs" />
          <div>{{ t('pp.crm.user') }}<br /><span class="pp-sub">{{ t('pp.crm.role') }}</span></div>
        </div>
      </aside>

      <div class="pp-dash__main">
        <div class="pp-dash__top">
          <UInput :placeholder="t('pp.crm.searchPh')" style="width: 220px" />
          <div class="pp-row" style="gap: 10px">
            <UBadge color="primary" variant="subtle">{{ t('pp.dash.notif', { n: 3 }) }}</UBadge>
            <UAvatar text="A" size="2xs" />
          </div>
        </div>

        <div class="pp-dash__content">
          <div class="pp-sub" style="margin-bottom: 6px">{{ t('pp.crm.breadcrumb') }}</div>
          <div class="pp-row pp-between" style="margin-bottom: 16px">
            <div>
              <h1 class="pp-title">{{ t('pp.crm.title') }}</h1>
              <p class="pp-sub">{{ t('pp.crm.subtitle', { n: 128 }) }}</p>
            </div>
            <UButton color="primary" size="sm">+ {{ t('pp.crm.new') }}</UButton>
          </div>

          <div class="pp-grid pp-grid--4">
            <UCard>
              <div class="pp-stat__label">{{ t('pp.crm.stat.total') }}</div>
              <div class="pp-stat__value">128</div>
              <div class="pp-up" style="font-size: 12px">▲ +12 {{ t('pp.crm.stat.week') }}</div>
            </UCard>
            <UCard>
              <div class="pp-stat__label">{{ t('pp.crm.stat.working') }}</div>
              <div class="pp-stat__value">36</div>
              <div class="pp-sub" style="font-size: 12px">{{ t('pp.crm.stat.workingSub') }}</div>
            </UCard>
            <UCard>
              <div class="pp-stat__label">{{ t('pp.crm.stat.won') }}</div>
              <div class="pp-stat__value">¥1.28M</div>
              <div class="pp-up" style="font-size: 12px">▲ +18%</div>
            </UCard>
            <UCard>
              <div class="pp-stat__label">{{ t('pp.crm.stat.rate') }}</div>
              <div class="pp-stat__value">24%</div>
              <div class="pp-sub" style="font-size: 12px">{{ t('pp.crm.stat.rateSub') }}</div>
            </UCard>
          </div>

          <UCard>
            <div class="pp-filters" style="margin-bottom: 14px">
              <div style="flex: 1; min-width: 200px">
                <UInput v-model="query" :placeholder="t('pp.crm.searchPh')" :loading="searching" class="w-full" @input="onFilter" />
              </div>
              <USelect v-model="stageFilter" :items="stageItems" @change="onFilter" />
              <USelect v-model="ownerFilter" :items="ownerItems" @change="onFilter" />
              <UButton :loading="loading" @click="load" size="sm">{{ loading ? t('pp.crm.refreshing') : t('pp.crm.refresh') }}</UButton>
            </div>

            <div v-if="selected.length" class="pp-row pp-between" style="padding: 8px 10px; margin-bottom: 10px; border-radius: var(--app-radius); background: var(--app-primary-soft); font-size: 13px">
              <span>{{ t('pp.crm.selected', { n: selected.length }) }}</span>
              <div class="pp-row" style="gap: 8px">
                <UButton size="sm">{{ t('pp.crm.bulkAssign') }}</UButton>
                <UButton size="sm">{{ t('pp.crm.delete') }}</UButton>
              </div>
            </div>

            <table class="pp-table">
              <thead>
                <tr>
                  <th style="width: 34px"><UCheckbox :model-value="allChecked()" @update:model-value="toggleAll" /></th>
                  <th>{{ t('pp.crm.col.company') }}</th><th>{{ t('pp.crm.col.contact') }}</th><th>{{ t('pp.crm.col.stage') }}</th><th>{{ t('pp.crm.col.owner') }}</th><th>{{ t('pp.crm.col.amount') }}</th><th>{{ t('pp.crm.col.last') }}</th><th>{{ t('pp.crm.col.actions') }}</th>
                </tr>
              </thead>
              <tbody v-if="loading">
                <tr v-for="n in 5" :key="n">
                  <td><div class="pp-skel" style="height: 14px; width: 14px" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 70%" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 40px" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 50px" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 40px" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 60px" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 50px" /></td>
                  <td><div class="pp-skel" style="height: 14px; width: 30px" /></td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr v-for="r in rows" :key="r.id" class="pp-fade-in">
                  <td><UCheckbox :model-value="selected.includes(r.id)" @update:model-value="toggleRow(r.id)" /></td>
                  <td>
                    <div class="pp-cell-name">
                      <UAvatar :text="r.company[0]" size="sm" />
                      <div>
                        <div>{{ r.company }}</div>
                        <div class="pp-cell-sub">{{ r.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ r.contact }}</td>
                  <td><UBadge :color="stageColor(r.stage)" variant="subtle">{{ t('pp.crm.stage.' + r.stage) }}</UBadge></td>
                  <td>{{ t('pp.crm.owner.' + r.owner) }}</td>
                  <td style="font-variant-numeric: tabular-nums">{{ money(r.amount) }}</td>
                  <td class="pp-sub">{{ t(r.lastKey) }}</td>
                  <td><a style="color: var(--app-primary)">{{ t('pp.crm.view') }}</a></td>
                </tr>
                <tr v-if="!rows.length">
                  <td colspan="8" class="pp-sub" style="text-align: center; padding: 30px">{{ t('pp.crm.empty') }}</td>
                </tr>
              </tbody>
            </table>

            <div class="pp-row pp-between" style="margin-top: 14px">
              <span class="pp-sub">{{ t('pp.crm.pageInfo', { from: rows.length ? 1 : 0, to: rows.length, n: rows.length }) }}</span>
              <div class="pp-row" style="gap: 6px">
                <UButton size="sm" disabled>{{ t('pp.crm.prev') }}</UButton>
                <UButton size="sm" color="primary">1</UButton>
                <UButton size="sm">2</UButton>
                <UButton size="sm">3</UButton>
                <UButton size="sm">{{ t('pp.crm.next') }}</UButton>
              </div>
            </div>
          </UCard>
        </div>
      </div>
    </div>
  </div>
</template>