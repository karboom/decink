<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import Gallery from './Gallery.vue'
import ElementGallery from './ElementGallery.vue'
import { getPreset } from './presets'
import RenderBoundary from './RenderBoundary.vue'
import { providePage } from './page-context'
import { getAdapter } from '../adapter'
import { PROTOCOL_VERSION, isHostMessage, type PagePayload } from '../core/protocol'
import { defaultDoc, type ThemeDoc } from '../core/ir'
import { THEME_PRESETS } from '../host/themePresets'
import { setLocale, type Locale } from '../i18n'

const dark = ref(false)
const framework = ref('nuxtui')
const preset = ref('gallery')
const animate = ref(true)
const replay = ref(0)
/** Bumped by the crash panel's retry to force a clean remount. */
const nonce = ref(0)
/** Template pushed by the studio for the「自定义」canvas. */
const page = ref<PagePayload>({ title: '', sfc: '', pageId: '', framework: undefined })
providePage(page)

const isElement = computed(() => framework.value === 'element')
const activePreset = computed(() => (preset.value && preset.value !== 'gallery' ? getPreset(preset.value, framework.value) : undefined))

function onMessage(e: MessageEvent) {
  if (!isHostMessage(e.data)) return
  const msg = e.data
  if (msg.v !== PROTOCOL_VERSION) return

  if (msg.type === 'applyTheme') {
    framework.value = msg.framework || 'nuxtui'
    preset.value = msg.preset || 'gallery'
    animate.value = msg.animate !== false
    replay.value = msg.replay ?? 0
    dark.value = !!msg.dark
    if (msg.locale === 'zh-CN' || msg.locale === 'en-US') setLocale(msg.locale as Locale)
    getAdapter(framework.value).runtimeApply(msg.ir as ThemeDoc, { dark: dark.value })
  } else if (msg.type === 'applyPage') {
    page.value = { title: msg.title ?? '', sfc: msg.sfc ?? '', pageId: msg.pageId ?? '', framework: msg.framework }
  } else if (msg.type === 'ping') {
    reply({ v: PROTOCOL_VERSION, type: 'pong' })
  }
}

function reply(msg: unknown) {
  parent.postMessage(msg, '*')
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  reply({ v: PROTOCOL_VERSION, type: 'ready' })

  // Standalone preview convenience (?preset=dashboard&framework=nuxtui&dark=1):
  // when opened directly instead of embedded in the studio iframe, apply the
  // default theme so the page is viewable on its own.
  if (window.parent === window) {
    const params = new URLSearchParams(window.location.search)
    const p = params.get('preset')
    if (p) {
      const fw = params.get('framework') || 'nuxtui'
      framework.value = fw
      preset.value = p
      dark.value = params.get('dark') === '1'
      const lang = params.get('lang')
      if (lang === 'zh-CN' || lang === 'en-US') setLocale(lang)
      // ?theme=clay renders a preset bundle standalone (handy for screenshots).
      const theme = THEME_PRESETS.find((p) => p.id === params.get('theme'))
      getAdapter(fw).runtimeApply(theme?.patch ?? defaultDoc, { dark: dark.value })
    }
  }
})
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<template>
  <!-- `is-dark` instead of `dark`: framework stylesheets re-declare --ui-* on
       `.dark` elements, which would shadow the tokens applied to <html>. -->
  <div class="preview-root" :class="[isElement ? 'mode-element' : 'mode-ui', { 'is-dark': dark, 'no-animation': !animate }]">
    <RenderBoundary :branch="`${framework}-${preset}-${replay}`" @retry="nonce++">
      <component :is="activePreset" v-if="activePreset" :key="`${preset}-${replay}-${nonce}`" :animate="animate" />
      <ElementGallery v-else-if="isElement" :key="`element-${nonce}`" />
      <Gallery v-else :key="`gallery-${nonce}`" :dark="dark" />
    </RenderBoundary>
  </div>
</template>