<script setup lang="ts">
import { computed, ref } from 'vue'
import { getAdapter } from '../../adapter'
import { state, sparse } from '../store'
import { has, t } from '../../i18n'
import { createZip } from '../zip'
import Icon from './Icon.vue'

const adapter = getAdapter(state.framework)

const emit = defineEmits<{ close: [] }>()

const tab = ref<'json' | 'css' | 'config'>('json')
const copied = ref('')

const compiled = computed(() => adapter.compile(sparse()))

const contents = computed(() => ({
  json: JSON.stringify(sparse(), null, 2) + '\n',
  css: compiled.value.css,
  config: compiled.value.config ?? '',
}))

const active = computed(() => contents.value[tab.value])

// Each adapter names its own config payload (app.config.ts, theme.scss,
// globals.css, a token module…), so this dialog stays framework-agnostic.
const configFile = computed(() => compiled.value.configFile ?? 'app.config.ts')

// A prompt + every exported file, so the user can paste the whole bundle into
// an AI assistant (Cursor, Claude, …) and have it wire the theme into a project.
const aiPayload = computed(() => {
  const key = `export.ai.steps.${adapter.id}`
  const steps = has(key) ? t(key) : t('export.ai.steps.generic')
  const prompt = [
    t('export.ai.intro', { framework: adapter.capabilities.label }),
    steps,
    t('export.ai.outro'),
  ].join('\n\n')

  const blocks = [
    `===== theme.json =====\n${contents.value.json.trimEnd()}`,
    `===== main.css =====\n${contents.value.css.trimEnd()}`,
  ]
  if (contents.value.config) {
    blocks.push(`===== ${configFile.value} =====\n${contents.value.config.trimEnd()}`)
  }
  return `${prompt}\n\n${blocks.join('\n\n')}\n`
})

async function copy() {
  await navigator.clipboard.writeText(active.value)
  copied.value = tab.value
  setTimeout(() => (copied.value = ''), 1200)
}

async function sendToAi() {
  await navigator.clipboard.writeText(aiPayload.value)
  copied.value = 'ai'
  setTimeout(() => (copied.value = ''), 1600)
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function download() {
  const ext = tab.value === 'json' ? 'json' : tab.value === 'css' ? 'css' : 'ts'
  const name = tab.value === 'config' ? configFile.value : `theme.${ext}`
  saveBlob(new Blob([active.value], { type: 'text/plain' }), name)
}

function downloadAll() {
  const files = [
    { name: 'theme.json', content: contents.value.json },
    { name: 'main.css', content: contents.value.css },
  ]
  if (contents.value.config) files.push({ name: configFile.value, content: contents.value.config })
  saveBlob(createZip(files), `${adapter.id}-theme.zip`)
}
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="dialog">
      <div class="dialog__head">
        <strong>{{ t('export.title', { name: adapter.capabilities.label }) }}</strong>
        <button class="icon-btn" :title="t('export.close')" :aria-label="t('export.close')" @click="emit('close')">
          <Icon name="close" />
        </button>
      </div>

      <div class="tabs">
        <button :class="{ active: tab === 'json' }" @click="tab = 'json'">theme.json</button>
        <button :class="{ active: tab === 'css' }" @click="tab = 'css'">main.css</button>
        <button :class="{ active: tab === 'config' }" @click="tab = 'config'">{{ configFile }}</button>
      </div>

      <pre class="code"><code>{{ active }}</code></pre>

      <div v-if="compiled.notes?.length" class="notes">
        <div v-for="(n, i) in compiled.notes" :key="i">· {{ n }}</div>
      </div>

      <div class="dialog__foot">
        <button class="mini-btn" @click="copy">{{ copied === tab ? t('export.copied') : t('export.copy') }}</button>
        <button class="mini-btn" @click="sendToAi">{{ copied === 'ai' ? t('export.sentAi') : t('export.sendAi') }}</button>
        <span class="spacer" />
        <button class="mini-btn" @click="download">{{ t('export.download') }} {{ tab === 'config' ? configFile : 'theme.' + tab }}</button>
        <button class="primary-btn" @click="downloadAll">{{ t('export.bundle') }}</button>
      </div>
    </div>
  </div>
</template>