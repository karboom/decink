import { ref } from 'vue'
import { STORAGE_PREFIX, migrateLegacyStorage } from '../storage'

import { messages, zh, type Locale } from './dict'

export type { Locale } from './dict'
export const LOCALES: { id: Locale; label: string }[] = [
  { id: 'zh-CN', label: '中文' },
  { id: 'en-US', label: 'English' },
]

migrateLegacyStorage()

const STORAGE_KEY = `${STORAGE_PREFIX}locale`

function detect(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Locale | null
    if (saved === 'zh-CN' || saved === 'en-US') return saved
  } catch {
    /* ignore */
  }
  return 'zh-CN'
}

export const locale = ref<Locale>(detect())

export function setLocale(next: Locale) {
  locale.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}


export function has(key: string): boolean {
  return !!messages[locale.value][key]
}

export function t(key: string, params?: Record<string, string | number>): string {
  const dict = messages[locale.value] ?? zh
  let s = dict[key] ?? zh[key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
  }
  return s
}

/** Translate a control label by IR key, falling back to the descriptor label. */
export function tControl(key: string, fallback: string): string {
  const k = `control.${key}`
  return has(k) ? t(k) : fallback
}

export function tPreset(id: string, fallback: string): string {
  const k = `preset.${id}`
  return has(k) ? t(k) : fallback
}

export function tGroup(group: string, fallback: string): string {
  const k = `group.${group}`
  return has(k) ? t(k) : fallback
}

export function tTheme(id: string, fallback: string): string {
  const k = `theme.${id}`
  return has(k) ? t(k) : fallback
}

export function tThemeMood(id: string, fallback: string): string {
  const k = `theme.${id}.mood`
  return has(k) ? t(k) : fallback
}
