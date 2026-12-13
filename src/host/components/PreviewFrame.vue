<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import type { ThemeDoc } from '../../core/ir'
import { PROTOCOL_VERSION, isPreviewMessage, type PagePayload } from '../../core/protocol'
import { getAdapter } from '../../adapter'
import { locale, t } from '../../i18n'
import { reportCompileResult } from '../store'
import Icon from './Icon.vue'

const props = defineProps<{
  doc: ThemeDoc
  dark: boolean
  framework: string | null
  preset: string
  animate: boolean
  replay: number
  /** Generated template for the「自定义」canvas. */
  page: PagePayload
}>()

const iframe = ref<HTMLIFrameElement | null>(null)
const frame = ref<HTMLDivElement | null>(null)
const ready = ref(false)
const loading = ref(true)
const isFullscreen = ref(false)
/** Guards the reveal timer against a newer reload superseding it. */
let loadToken = 0

// Each framework declares its own isolated sandbox entry so one library's
// CSS reset / global styles never leak into another's document. BASE_URL
// carries the deploy prefix (vite `base`), so the iframe still resolves when
// the studio is served under a path such as /studio/.
const sandboxBase = import.meta.env.BASE_URL
const capabilities = computed(() => getAdapter(props.framework).capabilities)
const src = computed(() => `${sandboxBase}${capabilities.value.sandbox}`)

// Sandboxes that run model-authored code (React/JSX) are served without
// `allow-same-origin`, which turns the document into an opaque origin: the page
// can then neither read the studio's localStorage (where the API key lives) nor
// reach into the parent document.
const sandboxAttr = computed(() =>
  capabilities.value.isolated ? 'allow-scripts' : 'allow-scripts allow-same-origin',
)

watch(src, () => {
  ready.value = false
  // A fresh sandbox document opens on its default (white) canvas; keep the
  // host overlay up until the theme has been pushed and painted.
  loading.value = true
  loadToken++
})

function post(msg: unknown) {
  iframe.value?.contentWindow?.postMessage(msg, '*')
}

function pushTheme() {
  if (!ready.value) return
  // Clone to a plain object so postMessage gets a clean structured-clone payload.
  const ir = JSON.parse(JSON.stringify(props.doc)) as ThemeDoc
  post({
    v: PROTOCOL_VERSION,
    type: 'applyTheme',
    ir,
    dark: props.dark,
    framework: props.framework ?? undefined,
    preset: props.preset,
    animate: props.animate,
    replay: props.replay,
    locale: locale.value,
  })
}

/** Push the generated template separately: it changes far less often than the IR. */
function pushPage() {
  if (!ready.value) return
  post({ v: PROTOCOL_VERSION, type: 'applyPage', ...JSON.parse(JSON.stringify(props.page)) })
}

/** Fade the loading overlay out once the pushed theme has had time to paint. */
function reveal() {
  const token = loadToken
  window.setTimeout(() => {
    if (token === loadToken) loading.value = false
  }, 200)
}

function onMessage(e: MessageEvent) {
  if (!isPreviewMessage(e.data)) return
  if (e.data.v !== PROTOCOL_VERSION) return
  if (e.data.type === 'ready') {
    ready.value = true
    pushTheme()
    pushPage()
    reveal()
  } else if (e.data.type === 'compileError') {
    reportCompileResult(e.data.pageId ?? '', e.data.message)
  } else if (e.data.type === 'compiled') {
    reportCompileResult(e.data.pageId ?? '')
  }
}

watch(
  () => [props.doc, props.dark, props.framework, props.preset, props.animate, props.replay, locale.value],
  pushTheme,
  { deep: true },
)

watch(() => [props.page.sfc, props.page.title, props.framework], pushPage, { deep: true })

function onFullscreenChange() {
  isFullscreen.value = document.fullscreenElement === frame.value
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await frame.value?.requestFullscreen()
  } catch {
    // Browsers can deny fullscreen (permissions/embedding); fail quietly.
  }
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})

function onLoad() {
  // If 'ready' already fired before listener attached, push anyway.
  if (ready.value) pushTheme()
}
</script>

<template>
  <div ref="frame" class="preview-frame">
    <!-- Browser chrome: decorative except the fullscreen control. -->
    <div class="preview-frame__chrome">
      <span class="preview-frame__dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="preview-frame__address" aria-hidden="true">preview.local</span>
      <button
        class="preview-frame__fullscreen"
        type="button"
        :title="t(isFullscreen ? 'preview.exitFullscreen' : 'preview.fullscreen')"
        :aria-label="t(isFullscreen ? 'preview.exitFullscreen' : 'preview.fullscreen')"
        @click="toggleFullscreen"
      >
        <Icon :name="isFullscreen ? 'collapse' : 'expand'" :size="15" />
      </button>
    </div>
    <div class="preview-frame__stage">
      <iframe
        ref="iframe"
        class="preview-frame__iframe"
        :src="src"
        :sandbox="sandboxAttr"
        title="预览沙箱"
        @load="onLoad"
      />
      <Transition name="frame-reveal">
        <div v-if="loading" class="preview-frame__loading" aria-busy="true">
          <span class="spinner" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle class="spinner__track" cx="12" cy="12" r="10" stroke-width="2" />
              <circle class="spinner__arc" cx="12" cy="12" r="10" stroke-width="2" stroke-linecap="round" />
            </svg>
          </span>
        </div>
      </Transition>
    </div>
  </div>
</template>