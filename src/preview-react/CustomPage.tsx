// The「自定义」canvas for the React sandboxes — the mirror of
// `src/preview/presets/CustomPreset.vue`: compile the pushed template against
// the adapter's registry, inject its `<style>`, and report the result back to
// the studio (`compiled` / `compileError`, matched by pageId) so the chat can
// auto-fix a broken template exactly like it does on the Vue side.

import { useEffect, useMemo } from 'react'
import { PROTOCOL_VERSION, type PagePayload } from '../core/protocol'
import { t } from './i18n'
import { compilePage, type PageRegistry } from './page-compiler'

const STYLE_ID = 'pp-generated-style'

export function CustomPage({ page, registry }: { page: PagePayload; registry: PageRegistry }) {
  const source = page.sfc
  const res = useMemo(() => compilePage(source, registry), [source, registry])

  useEffect(() => {
    const existing = document.getElementById(STYLE_ID)
    if (!res.css) {
      existing?.remove()
      return
    }
    let el = existing as HTMLStyleElement | null
    if (!el) {
      el = document.createElement('style')
      el.id = STYLE_ID
      document.head.appendChild(el)
    }
    el.textContent = res.css
  }, [res.css])

  // Leaving the canvas must not leave the page's CSS behind.
  useEffect(() => () => document.getElementById(STYLE_ID)?.remove(), [])

  useEffect(() => {
    const reply = (msg: Record<string, unknown>) => window.parent?.postMessage({ v: PROTOCOL_VERSION, pageId: page.pageId, ...msg }, '*')
    if (!source.trim() || res.blank) reply({ type: 'compiled' })
    else if (!res.ok) reply({ type: 'compileError', message: res.error ?? 'unknown compile error' })
    else reply({ type: 'compiled' })
  }, [res, source, page.pageId])

  useEffect(() => {
    for (const warning of res.warnings ?? []) console.warn(`[page] ${warning}`)
  }, [res])

  if (!source.trim() || res.blank) {
    return (
      <div className="pp-custom">
        <div className="pp-custom__blank">
          <span className="pp-custom__glyph" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3z" />
              <path d="M18.5 16.5 19.3 18.7 21.5 19.5 19.3 20.3 18.5 22.5 17.7 20.3 15.5 19.5 17.7 18.7z" />
            </svg>
          </span>
          <strong>{t('pp.custom.title')}</strong>
          <p>{t('pp.custom.hint')}</p>
        </div>
      </div>
    )
  }

  if (!res.ok) {
    return (
      <div className="pp-custom">
        <div className="pp-custom__error">
          <strong>{t('pp.custom.errTitle')}</strong>
          <p>{t('pp.custom.errHint')}</p>
          <pre>{res.error}</pre>
        </div>
      </div>
    )
  }

  return (
    <div className="pp-custom">
      <div className="pp-custom__body">
        {res.scriptDropped ? <p className="pp-custom__note">{t('pp.custom.scriptNote')}</p> : null}
        {res.node}
      </div>
    </div>
  )
}
