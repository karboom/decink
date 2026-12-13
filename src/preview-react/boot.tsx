// Shared entry for the React sandboxes.
//
// The host protocol is unchanged (`src/core/protocol.ts`): the iframe is a plain
// postMessage client. Because `src/core/**` and `src/adapter/**` carry no Vue or
// React runtime, the sandbox talks to the *same* adapter contract the Vue
// sandboxes use — `runtimeApply(ir, { dark })` is DOM-only and identical for
// both sides of a library family (shadcn/ui ↔ shadcn-vue, antd 5 ↔
// ant-design-vue 4).

import { createRoot } from 'react-dom/client'
import type { ComponentType } from 'react'
import { defaultDoc, type ThemeDoc } from '../core/ir'
import { PROTOCOL_VERSION, isHostMessage, type PagePayload } from '../core/protocol'
import type { ThemeAdapter } from '../adapter/types'
import { THEME_PRESETS } from '../host/themePresets'
import { SandboxBoundary } from './SandboxBoundary'
import { setLocale, type Locale } from './i18n'

export interface SandboxState {
  dark: boolean
  preset: string
  animate: boolean
  replay: number
  /** Bumped by the crash panel's「重新挂载」to force a clean remount. */
  nonce: number
  /** Active generated page; rendered by `SandboxRoot` on the custom tab. */
  page: PagePayload
}

const EMPTY_PAGE: PagePayload = { title: '', sfc: '', pageId: '', framework: undefined }

export type SandboxGallery = ComponentType<SandboxState>

/**
 * Mount a React sandbox for one adapter.
 *
 * `modeClass` is the document chrome class the shared stylesheets key off
 * (`mode-shadcn` / `mode-antd` in `preview/styles.css`), i.e. the *library*, not
 * the adapter id.
 */
export function boot(adapter: ThemeAdapter, Gallery: SandboxGallery, modeClass: string): void {
  const host = document.getElementById('preview')
  if (!host) throw new Error('sandbox: missing #preview mount point')
  const root = createRoot(host)

  let state: SandboxState = { dark: false, preset: 'gallery', animate: true, replay: 0, nonce: 0, page: EMPTY_PAGE }

  const paint = () => {
    const { dark, animate, preset, replay, nonce } = state
    const className = ['preview-root', modeClass, dark && 'is-dark', !animate && 'no-animation'].filter(Boolean).join(' ')
    root.render(
      <div className={className}>
        <SandboxBoundary
          key={nonce}
          branch={`${adapter.id}-${preset}-${replay}-${nonce}`}
          onRetry={() => update({ nonce: state.nonce + 1 })}
        >
          <Gallery {...state} />
        </SandboxBoundary>
      </div>,
    )
  }

  const update = (patch: Partial<SandboxState>) => {
    state = { ...state, ...patch }
    paint()
  }

  const reply = (msg: unknown) => window.parent?.postMessage(msg, '*')

  function onMessage(event: MessageEvent) {
    if (!isHostMessage(event.data)) return
    const msg = event.data
    if (msg.v !== PROTOCOL_VERSION) return

    if (msg.type === 'applyTheme') {
      if (msg.locale === 'zh-CN' || msg.locale === 'en-US') setLocale(msg.locale as Locale)
      adapter.runtimeApply(msg.ir as ThemeDoc, { dark: !!msg.dark })
      update({
        dark: !!msg.dark,
        preset: msg.preset || 'gallery',
        animate: msg.animate !== false,
        replay: msg.replay ?? 0,
      })
    } else if (msg.type === 'applyPage') {
      // `SandboxRoot` swaps the wall for `CustomPage` when the custom tab is
      // active; the compile result itself is reported from inside CustomPage.
      update({
        page: { title: msg.title ?? '', sfc: msg.sfc ?? '', pageId: msg.pageId ?? '', framework: msg.framework },
      })
    } else if (msg.type === 'ping') {
      reply({ v: PROTOCOL_VERSION, type: 'pong' })
    }
  }

  window.addEventListener('message', onMessage)
  paint()
  reply({ v: PROTOCOL_VERSION, type: 'ready' })

  // Standalone convenience (?preset=dashboard&theme=clay&dark=1): when opened
  // directly instead of embedded in the studio, apply a theme so the wall is
  // viewable on its own.
  if (window.parent === window) {
    const params = new URLSearchParams(window.location.search)
    if (params.get('preset')) {
      const theme = THEME_PRESETS.find((p) => p.id === params.get('theme'))
      adapter.runtimeApply(theme?.patch ?? defaultDoc, { dark: params.get('dark') === '1' })
      update({
        preset: params.get('preset') || 'gallery',
        dark: params.get('dark') === '1',
      })
    }
  }
}
