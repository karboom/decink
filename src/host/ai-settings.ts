import { reactive, watch } from 'vue'
import { defaultAiSettings, type AiSettings } from '../ai/openai'
import { STORAGE_PREFIX, migrateLegacyStorage } from '../storage'

migrateLegacyStorage()

const STORAGE_KEY = `${STORAGE_PREFIX}ai`

function load(): AiSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultAiSettings }
    const parsed = JSON.parse(raw) as Partial<AiSettings>
    return { ...defaultAiSettings, ...parsed }
  } catch {
    return { ...defaultAiSettings }
  }
}

export const aiSettings = reactive<AiSettings>(load())

export function saveAiSettings(next: AiSettings) {
  Object.assign(aiSettings, next)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(aiSettings))
}

export function clearAiKey() {
  aiSettings.apiKey = ''
  localStorage.setItem(STORAGE_KEY, JSON.stringify(aiSettings))
}

watch(
  aiSettings,
  () => localStorage.setItem(STORAGE_KEY, JSON.stringify(aiSettings)),
  { deep: true },
)