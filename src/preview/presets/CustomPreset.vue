<script setup lang="ts">
import { defineComponent, markRaw, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { usePage } from '../page-context'
import { PROTOCOL_VERSION } from '../../core/protocol'
import { t } from '../../i18n'

defineProps<{ animate?: boolean }>()

const page = usePage()

const state = ref<'blank' | 'ok' | 'error'>('blank')
const error = ref('')
const scriptDropped = ref(false)

/** Holder component: swapped whenever a new template is compiled. */
const Generated = shallowRef(markRaw(defineComponent({ name: 'AiGeneratedPage', render: () => null })))

const STYLE_ID = 'pp-generated-style'

function setStyle(css?: string) {
  const existing = document.getElementById(STYLE_ID)
  if (!css) {
    existing?.remove()
    return
  }
  let el = existing as HTMLStyleElement | null
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  el.textContent = css
}

/** Tell the studio whether the page compiled, so it can auto-fix on error. */
function report(type: 'compiled' | 'compileError', message?: string) {
  window.parent?.postMessage({ v: PROTOCOL_VERSION, type, message, pageId: page.value.pageId }, '*')
}

async function apply(source: string) {
  if (!source.trim()) {
    state.value = 'blank'
    error.value = ''
    scriptDropped.value = false
    setStyle(undefined)
    report('compiled')
    return
  }

  // The compiler is only pulled in once a page exists, so the gallery and the
  // preset pages never pay for it.
  const { compilePage } = await import('../page-compiler')
  const res = compilePage(source)
  scriptDropped.value = res.scriptDropped

  if (res.blank) {
    state.value = 'blank'
    error.value = ''
    setStyle(undefined)
    report('compiled')
    return
  }

  if (!res.ok || !res.render) {
    state.value = 'error'
    error.value = res.error ?? 'unknown compile error'
    setStyle(res.css)
    report('compileError', res.error)
    return
  }

  Generated.value = markRaw(defineComponent({ name: 'AiGeneratedPage', render: res.render }))
  setStyle(res.css)
  error.value = ''
  state.value = 'ok'
  report('compiled')
}

watch(() => page.value.sfc, (src) => void apply(src), { immediate: true })
onBeforeUnmount(() => setStyle(undefined))
</script>

<template>
  <div class="pp-custom">
    <div v-if="state === 'blank'" class="pp-custom__blank">
      <span class="pp-custom__glyph" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3z" />
          <path d="M18.5 16.5 19.3 18.7 21.5 19.5 19.3 20.3 18.5 22.5 17.7 20.3 15.5 19.5 17.7 18.7z" />
        </svg>
      </span>
      <strong>{{ t('pp.custom.title') }}</strong>
      <p>{{ t('pp.custom.hint') }}</p>
    </div>

    <div v-else-if="state === 'error'" class="pp-custom__error">
      <strong>{{ t('pp.custom.errTitle') }}</strong>
      <p>{{ t('pp.custom.errHint') }}</p>
      <pre>{{ error }}</pre>
    </div>

    <div v-else class="pp-custom__body">
      <p v-if="scriptDropped" class="pp-custom__note">{{ t('pp.custom.scriptNote') }}</p>
      <component :is="Generated" />
    </div>
  </div>
</template>
