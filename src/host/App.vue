<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import ControlPanel from './components/ControlPanel.vue'
import AiChat from './components/AiChat.vue'
import PreviewFrame from './components/PreviewFrame.vue'
import ExportDialog from './components/ExportDialog.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import SelectMenu from './components/SelectMenu.vue'
import Icon from './components/Icon.vue'
import { adapterList, getAdapter } from '../adapter'
import { PRESETS, CUSTOM_ID } from '../preview/presets/meta'
import { state, selectFramework, replayAnimations, pagePayload, hasPage } from './store'
import { t, tPreset, locale, setLocale, LOCALES, type Locale } from '../i18n'

const showExport = ref(false)
// Settings can also be opened from the AI chat when no endpoint is configured.
const showSettings = computed({
  get: () => state.settingsOpen,
  set: (v: boolean) => {
    state.settingsOpen = v
  },
})
const adapter = computed(() => getAdapter(state.framework))

type SideTab = 'config' | 'ai'
const SIDE_TAB_KEY = 'decink.sideTab'
const sideTab = ref<SideTab>(localStorage.getItem(SIDE_TAB_KEY) === 'ai' ? 'ai' : 'config')
function setSideTab(next: SideTab) {
  sideTab.value = next
  localStorage.setItem(SIDE_TAB_KEY, next)
}

/* Sliding highlight that follows the active top view tab. */
const viewTabsEl = ref<HTMLElement | null>(null)
const sliderStyle = ref<Record<string, string>>({ width: '0px', transform: 'translateX(0px)', opacity: '0' })
let tabResize: ResizeObserver | null = null

function updateTabSlider() {
  const wrap = viewTabsEl.value
  if (!wrap) return
  const active = wrap.querySelector<HTMLElement>('.view-tab.active')
  if (!active) {
    sliderStyle.value = { width: '0px', transform: 'translateX(0px)', opacity: '0' }
    return
  }
  sliderStyle.value = {
    width: `${active.offsetWidth}px`,
    transform: `translateX(${active.offsetLeft}px)`,
    opacity: '1',
  }
}

watch([() => state.preset, () => state.framework], () => nextTick(updateTabSlider))

onMounted(() => {
  tabResize = new ResizeObserver(updateTabSlider)
  if (viewTabsEl.value) tabResize.observe(viewTabsEl.value)
  window.addEventListener('resize', updateTabSlider)
  document.fonts?.ready.then(updateTabSlider).catch(() => {})
  nextTick(updateTabSlider)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateTabSlider)
  tabResize?.disconnect()
})

/** Repository link shown in the top bar. */
const GITHUB_URL = 'https://github.com/karboom/decink'

/** Runtime families, in picker order. Each gets a brand mark + section heading. */
const FAMILIES = [
  { id: 'vue' as const, label: 'Vue', icon: 'vue' },
  { id: 'react' as const, label: 'React', icon: 'react' },
]

// The picker is sectioned by runtime: shadcn and Ant Design each ship a Vue and
// a React port, and a flat list reads as if every entry were a duplicate.
const frameworkGroups = computed(() =>
  FAMILIES.map((family) => ({
    label: family.label,
    icon: family.icon,
    options: adapterList
      .filter((a) => (a.capabilities.runtime ?? 'vue') === family.id)
      .map((a) => ({
        value: a.id,
        label: `${a.capabilities.label} · ${a.capabilities.libraryVersion}`,
      })),
  })).filter((group) => group.options.length),
)

/** The trigger carries the active family's mark instead of a generic glyph. */
const runtimeIcon = computed(
  () => FAMILIES.find((f) => f.id === (adapter.value.capabilities.runtime ?? 'vue'))?.icon ?? 'cube',
)
const localeOptions = computed(() => LOCALES.map((l) => ({ value: l.id, label: l.label })))

// Sandboxes declare which views they can actually render; a framework that has
// only ported the component wall must not offer eight blank tabs.
const visiblePresets = computed(() => {
  const supported = adapter.value.capabilities.presets
  return supported ? PRESETS.filter((p) => supported.includes(p.id)) : PRESETS
})
</script>

<template>
  <div class="studio">
    <header class="topbar">
      <div class="topbar__left">
        <span class="brand">
          <span class="brand__mark"><Icon name="grid" :size="13" :stroke="2" /></span>
          <span class="brand__name">decink</span>
        </span>

        <span class="topbar__div" />

        <SelectMenu
          :model-value="state.framework ?? ''"
          :groups="frameworkGroups"
          variant="chip"
          :icon="runtimeIcon"
          :title="t('bar.framework')"
          :aria-label="t('bar.framework')"
          @update:model-value="(v) => selectFramework(String(v))"
        />
      </div>

      <nav ref="viewTabsEl" class="view-tabs" :aria-label="t('bar.views')">
        <span class="view-tabs__slider" :style="sliderStyle" aria-hidden="true" />
        <button
          v-for="p in visiblePresets"
          :key="p.id"
          class="view-tab"
          :class="{ active: state.preset === p.id }"
          :title="tPreset(p.id, p.label)"
          :aria-pressed="state.preset === p.id"
          @click="state.preset = p.id"
        >
          <Icon class="view-tab__icon" :name="p.icon" :size="15" />
          <span class="view-tab__label">{{ tPreset(p.id, p.label) }}</span>
          <span v-if="p.id === CUSTOM_ID && hasPage()" class="view-tab__dot" :title="t('tab.custom.dot')" />
        </button>
      </nav>

      <div class="topbar__right">
        <div class="btn-group" role="group">
          <button
            class="icon-btn"
            :class="{ active: state.animate }"
            :title="t('bar.animate')"
            :aria-label="t('bar.animate')"
            :aria-pressed="state.animate"
            @click="state.animate = !state.animate"
          >
            <Icon name="motion" />
          </button>
          <button
            class="icon-btn"
            :disabled="!state.animate"
            :title="t('bar.replay')"
            :aria-label="t('bar.replay')"
            @click="replayAnimations"
          >
            <Icon name="replay" />
          </button>
        </div>

        <button class="export-btn" :title="t('bar.export')" :aria-label="t('bar.export')" @click="showExport = true">
          <Icon name="download" :size="14" />
          <span class="export-btn__label">{{ t('bar.export') }}</span>
        </button>

        <span class="topbar__div" />

        <SelectMenu
          :model-value="locale"
          :options="localeOptions"
          variant="chip"
          icon="globe"
          :title="t('bar.language')"
          :aria-label="t('bar.language')"
          @update:model-value="(v) => setLocale(String(v) as Locale)"
        />

        <button
          class="icon-btn"
          :class="{ active: state.dark }"
          :title="t('bar.dark')"
          :aria-label="t('bar.dark')"
          :aria-pressed="state.dark"
          @click="state.dark = !state.dark"
        >
          <Icon :name="state.dark ? 'sun' : 'moon'" />
        </button>

        <span class="topbar__div" />

        <a
          class="icon-btn"
          :href="GITHUB_URL"
          target="_blank"
          rel="noopener noreferrer"
          :title="t('bar.github')"
          :aria-label="t('bar.github')"
        >
          <Icon name="github" />
        </a>
      </div>
    </header>

    <div class="body">
      <main class="stage">
        <PreviewFrame
          :doc="state.doc"
          :dark="state.dark"
          :framework="state.framework"
          :preset="state.preset"
          :animate="state.animate"
          :replay="state.replay"
          :page="pagePayload"
        />
      </main>
      <aside class="sidebar" :class="{ 'sidebar--chat': sideTab === 'ai' }">
        <div class="side-tabs" role="tablist">
          <button
            class="side-tab"
            :class="{ active: sideTab === 'config' }"
            role="tab"
            :aria-selected="sideTab === 'config'"
            @click="setSideTab('config')"
          >
            <Icon name="sliders" :size="14" />
            {{ t('side.config') }}
          </button>
          <button
            class="side-tab"
            :class="{ active: sideTab === 'ai' }"
            role="tab"
            :aria-selected="sideTab === 'ai'"
            @click="setSideTab('ai')"
          >
            <Icon name="chat" :size="14" />
            {{ t('side.ai') }}
          </button>
        </div>
        <button
          v-if="sideTab === 'ai'"
          class="side-settings"
          :title="t('bar.settings')"
          :aria-label="t('bar.settings')"
          @click="showSettings = true"
        >
          <Icon name="sliders" :size="14" />
          {{ t('bar.settings') }}
        </button>
        <ControlPanel v-show="sideTab === 'config'" />
        <AiChat v-show="sideTab === 'ai'" />
      </aside>
    </div>

    <ExportDialog v-if="showExport" @close="showExport = false" />
    <SettingsDialog v-if="showSettings" @close="showSettings = false" />
  </div>
</template>