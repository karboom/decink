// Locale lookups for the React sandbox.
//
// `src/i18n` cannot be imported here: it binds a Vue `ref` and pulls in
// `storage.ts`, which touches localStorage — unavailable in this document
// (`isolated: true` → opaque origin). Only the plain dictionary is shared.
//
// No subscription is needed: `boot()` re-renders the tree on every host message,
// so a locale switch arrives with the message that triggers the render.

import { messages, type Locale } from '../i18n/dict'

let current: Locale = 'zh-CN'

export type { Locale }

export function setLocale(next: Locale): void {
  current = next
}

export function getLocale(): Locale {
  return current
}

export function t(key: string, params?: Record<string, string | number>): string {
  const zh = messages['zh-CN']
  const dict = messages[current] ?? zh
  let s = dict[key] ?? zh[key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
  }
  return s
}
