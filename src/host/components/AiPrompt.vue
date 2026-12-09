<script setup lang="ts">
import { ref } from 'vue'
import { getAdapter } from '../../adapter'
import { nlToPatch } from '../../ai/nl-patch'
import { sanitizePatch } from '../../ai/sanitize'
import { remotePatch } from '../../ai/remote-patch'
import { isConfigured } from '../../ai/openai'
import { aiSettings } from '../ai-settings'
import { applyPatch, state } from '../store'
import { t } from '../../i18n'

const activeControls = () => getAdapter(state.framework).capabilities.controls

const text = ref('')
const running = ref(false)
const error = ref('')
const log = ref<{
  source: 'endpoint' | 'rule'
  applied: string[]
  rejected: string[]
  clamped: string[]
  adjusted: string[]
} | null>(null)

function leafPaths(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object') return prefix ? [prefix] : []
  const out: string[] = []
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) out.push(...leafPaths(v, path))
    else out.push(path)
  }
  return out
}

async function run() {
  error.value = ''
  log.value = null

  if (isConfigured(aiSettings)) {
    running.value = true
    try {
      const controls = activeControls()
      const { patch } = await remotePatch(aiSettings, controls, text.value)
      const result = sanitizePatch(patch, controls)
      applyPatch(result.doc)
      log.value = {
        source: 'endpoint',
        applied: leafPaths(result.doc).filter((k) => k !== 'version'),
        rejected: result.rejected,
        clamped: result.clamped,
        adjusted: result.adjusted,
      }
    } catch (err) {
      error.value = (err as Error).message
    } finally {
      running.value = false
    }
    return
  }

  const { patch, explanation } = nlToPatch(text.value)
  const result = sanitizePatch(patch, activeControls())
  applyPatch(result.doc)
  log.value = {
    source: 'rule',
    applied: explanation,
    rejected: result.rejected,
    clamped: result.clamped,
    adjusted: result.adjusted,
  }
}
</script>

<template>
  <div class="ai">
    <div class="panel__head">
      <strong>{{ t('ai.title') }}</strong>
      <span class="support" :class="isConfigured(aiSettings) ? 'support--ok' : 'support--approx'">
        {{ isConfigured(aiSettings) ? t('ai.badge.endpoint') : t('ai.badge.rule') }}
      </span>
    </div>
    <p class="ai__hint">
      {{ t('ai.hint') }}
      <template v-if="!isConfigured(aiSettings)">{{ t('ai.hint.noendpoint') }}</template>
      <template v-else>{{ t('ai.hint.endpoint', { model: aiSettings.model }) }}</template>
    </p>
    <textarea v-model="text" class="ai__input" rows="3" :placeholder="t('ai.placeholder')" />
    <button class="primary-btn" :disabled="!text.trim() || running" @click="run">
      {{ running ? t('ai.generating') : t('ai.generate') }}
    </button>

    <div v-if="error" class="ai__log">
      <div class="err"><b>{{ t('ai.err') }}</b>{{ error }}</div>
    </div>

    <div v-if="log" class="ai__log">
      <div class="src-tag">{{ t(log.source === 'endpoint' ? 'ai.src.endpoint' : 'ai.src.rule') }}</div>
      <div v-if="log.applied.length"><b>{{ t('ai.applied') }}</b>{{ log.applied.join('；') }}</div>
      <div v-if="log.clamped.length" class="warn"><b>{{ t('ai.clamped') }}</b>{{ log.clamped.join('；') }}</div>
      <div v-if="log.adjusted.length" class="warn"><b>{{ t('ai.adjusted') }}</b>{{ log.adjusted.join('；') }}</div>
      <div v-if="log.rejected.length" class="err"><b>{{ t('ai.rejected') }}</b>{{ log.rejected.join('；') }}</div>
    </div>
  </div>
</template>