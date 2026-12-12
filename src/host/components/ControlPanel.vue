<script setup lang="ts">
import { computed, reactive } from 'vue'
import { getAdapter } from '../../adapter'
import type { ControlDescriptor } from '../../adapter/types'
import { getPath } from '../../core/path'
import { formatHsl, parseColor, toHex } from '../../core/contrast'
import { state, setControl, resetDoc, applyPreset } from '../store'
import { THEME_PRESETS, type ThemePreset } from '../themePresets'
import { t, tControl, tGroup, tTheme, tThemeMood } from '../../i18n'
import Icon from './Icon.vue'
import SelectMenu from './SelectMenu.vue'

const adapter = computed(() => getAdapter(state.framework))
const controls = computed(() => adapter.value.capabilities.controls)

const groups = computed(() => {
  const map = new Map<string, ControlDescriptor[]>()
  for (const c of controls.value) {
    if (!map.has(c.group)) map.set(c.group, [])
    map.get(c.group)!.push(c)
  }
  return [...map.entries()]
})

const GROUP_META: Record<string, { label: string; icon: string }> = {
  Colors: { label: '色彩', icon: 'colors' },
  Surface: { label: '背景与边框', icon: 'surface' },
  Shape: { label: '形状', icon: 'shape' },
  Elevation: { label: '高度 / 阴影', icon: 'elevation' },
  Typography: { label: '排版', icon: 'type' },
  Motion: { label: '动效', icon: 'motion' },
  Density: { label: '密度 / 间距', icon: 'density' },
  Components: { label: '组件', icon: 'cube' },
}
const meta = (g: string) => GROUP_META[g] ?? { label: g, icon: 'sliders' }

const open = reactive<Record<string, boolean>>({})
const isOpen = (g: string) => open[g] !== false
function toggle(g: string) {
  open[g] = !isOpen(g)
}

function fieldValue(c: ControlDescriptor): unknown {
  const v = getPath(state.doc as unknown as Record<string, unknown>, c.key)
  return v === undefined ? c.default : v
}

/* The doc speaks hsl(); `<input type="color">` only speaks hex, so the swatch is
   converted for the picker and the picked value is converted back on input. */
function swatch(c: ControlDescriptor): string {
  const rgb = parseColor(String(fieldValue(c)))
  return rgb ? toHex(rgb) : '#000000'
}
function onColorInput(c: ControlDescriptor, event: Event) {
  const rgb = parseColor((event.target as HTMLInputElement).value)
  if (rgb) setControl(c.key, formatHsl(rgb))
}

function supportTag(control: ControlDescriptor): string {
  const s = control.support[adapter.value.id] ?? 'native'
  if (s === 'approx') return t('support.approx')
  if (s === 'unsupported') return t('support.unsupported')
  return ''
}
function supportClass(control: ControlDescriptor): string {
  const s = control.support[adapter.value.id] ?? 'native'
  return s === 'approx' ? 'support--approx' : 'support--unsupported'
}
function needBadge(control: ControlDescriptor): boolean {
  const s = control.support[adapter.value.id] ?? 'native'
  return s !== 'native'
}

const FAMILY_ORDER: ThemePreset['family'][] = ['movement', 'system', 'trend']

const presetGroups = computed(() =>
  FAMILY_ORDER.map((family) => ({
    family,
    label: t(`panel.family.${family}`),
    items: THEME_PRESETS.filter((p) => p.family === family),
  })).filter((g) => g.items.length > 0),
)

function applyThemePreset(p: ThemePreset) {
  applyPreset(p.patch)
}
</script>

<template>
  <div class="panel">
    <div class="panel__head">
      <strong>{{ t('panel.title') }}</strong>
      <button class="mini-btn" @click="resetDoc">{{ t('panel.reset') }}</button>
    </div>
    <div class="panel__hint">{{ t('panel.hint', { n: controls.length }) }}</div>

    <div class="presets">
      <div class="presets__title">{{ t('panel.presets') }}</div>
      <div v-for="g in presetGroups" :key="g.family" class="presets__group">
        <div class="presets__family">{{ g.label }}</div>
        <div class="presets__grid">
          <button
            v-for="p in g.items"
            :key="p.id"
            type="button"
            class="preset"
            :title="`${tTheme(p.id, p.name)} · ${p.era} — ${tThemeMood(p.id, p.mood)}`"
            @click="applyThemePreset(p)"
          >
            <span class="preset__dot" :style="{ background: p.swatch }" />
            <span class="preset__name">{{ tTheme(p.id, p.name) }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-for="[group, items] in groups" :key="group" class="group">
      <button type="button" class="group__head" @click="toggle(group)">
        <span class="group__title">
          <Icon class="group__icon" :name="meta(group).icon" :size="15" />{{ tGroup(group, meta(group).label) }}
        </span>
        <span class="group__count">{{ items.length }}</span>
        <span class="group__chev" :class="{ open: isOpen(group) }"><Icon name="chevron" :size="14" /></span>
      </button>

      <div v-show="isOpen(group)" class="group__body">
        <div v-for="c in items" :key="c.key" class="field">
          <div class="field__label">
            <span>{{ tControl(c.key, c.label) }}</span>
            <span v-if="needBadge(c)" class="support" :class="supportClass(c)">{{ supportTag(c) }}</span>
          </div>

          <div v-if="c.kind === 'color'" class="control-row">
            <input
              type="color"
              :value="swatch(c)"
              @input="onColorInput(c, $event)"
            />
            <code>{{ fieldValue(c) }}</code>
          </div>

          <div v-else-if="c.kind === 'range'" class="control-row">
            <input
              type="range"
              :min="c.min" :max="c.max" :step="c.step ?? 1"
              :value="Number(fieldValue(c))"
              @input="setControl(c.key, Number(($event.target as HTMLInputElement).value))"
            />
            <code>{{ fieldValue(c) }}</code>
          </div>

          <div v-else-if="c.kind === 'select'" class="control-row">
            <SelectMenu
              :model-value="fieldValue(c) as string"
              :options="c.options ?? []"
              :aria-label="tControl(c.key, c.label)"
              @update:model-value="(v) => setControl(c.key, v)"
            />
          </div>

          <div v-else class="control-row">
            <input
              type="text"
              :value="String(fieldValue(c))"
              @input="setControl(c.key, ($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>