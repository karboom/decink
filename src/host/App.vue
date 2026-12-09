<script setup lang="ts">
import { computed, ref } from 'vue'
import FrameworkSelect from './components/FrameworkSelect.vue'
import ControlPanel from './components/ControlPanel.vue'
import AiChat from './components/AiChat.vue'
import PreviewFrame from './components/PreviewFrame.vue'
import ExportDialog from './components/ExportDialog.vue'
import SettingsDialog from './components/SettingsDialog.vue'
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
const SIDE_TAB_KEY = 'theme-preview.sideTab'
const sideTab = ref<SideTab>(localStorage.getItem(SIDE_TAB_KEY) === 'ai' ? 'ai' : 'config')
function setSideTab(next: SideTab) {
  sideTab.value = next
  localStorage.setItem(SIDE_TAB_KEY, next)
}

function onSwitchFramework(e: Event) {
  selectFramework((e.target as HTMLSelectElement).value)
}
function onSwitchLang(e: Event) {
  setLocale((e.target as HTMLSelectElement).value as Locale)
}
</script>

<template>
  <FrameworkSelect v-if="!state.framework" @select="selectFramework" />

  <div v-else class="studio">
    <header class="topbar">
      <div class="topbar__left">
        <span class="brand">
          <span class="brand__mark"><Icon name="grid" :size="13" :stroke="2" /></span>
          <span class="brand__name">theme-preview</span>
        </span>

        <span class="topbar__div" />

        <label class="select-chip" :title="t('bar.framework')">
          <Icon name="cube" :size="14" />
          <select :value="state.framework ?? ''" :aria-label="t('bar.framework')" @change="onSwitchFramework">
            <option v-for="a in adapterList" :key="a.id" :value="a.id">
              {{ a.capabilities.label }} · {{ a.capabilities.libraryVersion }}
            </option>
          </select>
        </label>
      </div>

      <nav class="view-tabs" :aria-label="t('bar.views')">
        <button
          v-for="p in PRESETS"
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

        <span class="topbar__div" />

        <label class="select-chip" :title="t('bar.language')">
          <Icon name="globe" :size="14" />
          <select :value="locale" :aria-label="t('bar.language')" @change="onSwitchLang">
            <option v-for="l in LOCALES" :key="l.id" :value="l.id">{{ l.label }}</option>
          </select>
        </label>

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

        <button class="icon-btn" :title="t('bar.settings')" :aria-label="t('bar.settings')" @click="showSettings = true">
          <Icon name="sliders" />
        </button>
        <button class="icon-btn" :title="t('bar.export')" :aria-label="t('bar.export')" @click="showExport = true">
          <Icon name="download" />
        </button>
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
        <ControlPanel v-show="sideTab === 'config'" />
        <AiChat v-show="sideTab === 'ai'" />
      </aside>
    </div>

    <ExportDialog v-if="showExport" @close="showExport = false" />
    <SettingsDialog v-if="showSettings" @close="showSettings = false" />
  </div>
</template>