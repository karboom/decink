// Ant Design 5 has no CSS-variable theme path: it computes styles in JS from a
// token object. The adapter therefore publishes tokens over the
// framework-agnostic `core/theme-bridge`, and this provider subscribes to them —
// the same arrangement `preview/antd-theme.ts` + `AntRoot.vue` use on the Vue
// side, with `useSyncExternalStore` standing in for Vue's `reactive`.

import { useSyncExternalStore, type ReactNode } from 'react'
import { ConfigProvider, theme as antdTheme, type ThemeConfig } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import { registerThemeHandler } from '../../core/theme-bridge'
import { getLocale } from '../i18n'

interface Snapshot {
  dark: boolean
  token: Record<string, unknown>
}

let snapshot: Snapshot = { dark: false, token: {} }
const listeners = new Set<() => void>()

registerThemeHandler('react-antd', (payload) => {
  snapshot = { dark: payload.dark, token: payload.tokens ?? {} }
  for (const listener of listeners) listener()
})

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = (): Snapshot => snapshot

export function AntdThemeProvider({ children }: { children: ReactNode }) {
  // Third argument = server snapshot: the module-level value is valid on both
  // sides, which also keeps the component renderable by `renderToString` in the
  // smoke test.
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const theme: ThemeConfig = {
    algorithm: snap.dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: snap.token as ThemeConfig['token'],
  }
  return (
    <ConfigProvider theme={theme} locale={getLocale() === 'en-US' ? enUS : zhCN}>
      {children}
    </ConfigProvider>
  )
}
