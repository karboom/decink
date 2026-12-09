<script setup lang="ts">
import { reactive, ref } from 'vue'
import { aiSettings, saveAiSettings, clearAiKey } from '../ai-settings'
import { listModels, isConfigured, type AiSettings } from '../../ai/openai'
import { t } from '../../i18n'
import Icon from './Icon.vue'

const emit = defineEmits<{ close: [] }>()

const draft = reactive<AiSettings>({ ...aiSettings })
const showKey = ref(false)
const testing = ref(false)
const status = ref<{ kind: 'ok' | 'err' | ''; text: string }>({ kind: '', text: '' })
const models = ref<string[]>([])

async function testConnection() {
  status.value = { kind: '', text: '' }
  models.value = []
  testing.value = true
  try {
    const list = await listModels(draft)
    models.value = list
    status.value = {
      kind: 'ok',
      text: draft.model
        ? t('settings.okModel', { n: list.length, model: draft.model })
        : t('settings.ok', { n: list.length }),
    }
  } catch (err) {
    status.value = { kind: 'err', text: (err as Error).message }
  } finally {
    testing.value = false
  }
}

function save() {
  saveAiSettings({
    baseUrl: draft.baseUrl.trim(),
    apiKey: draft.apiKey.trim(),
    model: draft.model.trim(),
    temperature: draft.temperature,
  })
  emit('close')
}

function clearKey() {
  draft.apiKey = ''
  clearAiKey()
}
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="dialog dialog--settings">
      <div class="dialog__head">
        <strong>{{ t('settings.title') }}</strong>
        <button class="icon-btn" :title="t('settings.close')" :aria-label="t('settings.close')" @click="emit('close')">
          <Icon name="close" />
        </button>
      </div>

      <p class="settings__hint">{{ t('settings.hint') }}</p>

      <label class="settings__field">
        <span>{{ t('settings.baseUrl') }}</span>
        <input v-model="draft.baseUrl" type="url" placeholder="https://api.openai.com/v1" autocomplete="off" spellcheck="false" />
      </label>

      <label class="settings__field">
        <span>{{ t('settings.apiKey') }}</span>
        <div class="key-row">
          <input
            v-model="draft.apiKey"
            :type="showKey ? 'text' : 'password'"
            :placeholder="t('settings.keyPlaceholder')"
            autocomplete="off"
            spellcheck="false"
          />
          <button class="mini-btn" type="button" @click="showKey = !showKey">{{ showKey ? t('settings.hide') : t('settings.show') }}</button>
        </div>
      </label>

      <label class="settings__field">
        <span>{{ t('settings.model') }}</span>
        <div class="key-row">
          <input
            v-model="draft.model"
            type="text"
            :list="models.length ? 'model-list' : undefined"
            :placeholder="t('settings.modelPlaceholder')"
            autocomplete="off"
            spellcheck="false"
          />
          <button class="mini-btn" type="button" :disabled="testing || !draft.baseUrl" @click="testConnection">
            {{ testing ? t('settings.testing') : t('settings.test') }}
          </button>
        </div>
        <datalist v-if="models.length" id="model-list">
          <option v-for="m in models" :key="m" :value="m" />
        </datalist>
      </label>

      <label class="settings__field">
        <span>{{ t('settings.temperature') }} · {{ draft.temperature.toFixed(2) }}</span>
        <input v-model.number="draft.temperature" type="range" min="0" max="1" step="0.05" />
      </label>

      <div v-if="status.text" class="settings__status" :class="status.kind">{{ status.text }}</div>

      <div class="settings__warn">{{ t('settings.warn') }}</div>

      <div class="dialog__foot">
        <button class="mini-btn" @click="clearKey">{{ t('settings.clearKey') }}</button>
        <span class="spacer" />
        <span class="cfg-badge" :class="{ on: isConfigured(draft) }">{{ isConfigured(draft) ? t('settings.configured') : t('settings.unconfigured') }}</span>
        <button class="primary-btn" @click="save">{{ t('settings.save') }}</button>
      </div>
    </div>
  </div>
</template>