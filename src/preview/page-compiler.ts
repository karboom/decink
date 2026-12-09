// Runtime template compiler for AI-generated pages (REQUIREMENTS §10.In.6 / M4).
//
// The sandbox already mounts a Vue app with every framework component registered
// globally (`U*` via the Nuxt UI vue-plugin, `el-*` via ElementPlus), so a
// generated page only needs its template compiled into a render function —
// no bundler, no `<script>`, no network. That keeps the page a pure view of the
// current theme: it inherits `--app-*` / `--ui-*` / `--el-*` from the document
// root, so theme edits re-style it live without regeneration (§5.6, D7).

import * as Vue from 'vue'
import { compile } from '@vue/compiler-dom'

/** Upper bound for a generated page (REQUIREMENTS §6.1: 注入内容做大小上限). */
export const MAX_PAGE_SOURCE = 160_000

export interface CompiledPage {
  /** false only when the source is non-empty and failed to compile. */
  ok: boolean
  /** Nothing to render (blank canvas). */
  blank: boolean
  render?: (ctx: Record<string, unknown>, cache: unknown[]) => unknown
  css?: string
  error?: string
  /** Set when the model smuggled a `<script>` block in — dropped by design. */
  scriptDropped: boolean
}

function stripBlock(source: string, tag: string, content: string[]): string {
  const open = new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi')
  const close = new RegExp(`</${tag}>`, 'gi')
  let out = ''
  let cursor = 0
  let m: RegExpExecArray | null
  while ((m = open.exec(source))) {
    close.lastIndex = m.index
    const end = close.exec(source)
    if (!end) break
    out += source.slice(cursor, m.index)
    content.push(source.slice(m.index + m[0].length, end.index))
    cursor = end.index + end[0].length
    open.lastIndex = cursor
  }
  return out + source.slice(cursor)
}

/**
 * Find the body of the outermost `<template>` element, honouring nested
 * `<template>` (slot wrappers) which naive regexes clip.
 */
function outerTemplateBody(source: string): string | null {
  const open = /<template(\s[^>]*)?>/i.exec(source)
  if (!open || open.index === undefined) return null
  // Only treat it as a wrapper when it opens the document.
  if (source.slice(0, open.index).trim().length) return null
  const tag = /<template(\s[^>]*)?>|<\/template>/gi
  let depth = 0
  let m: RegExpExecArray | null
  while ((m = tag.exec(source))) {
    if (m[0][1] === '/') depth--
    else depth++
    if (depth === 0) return source.slice(open.index + open[0].length, m.index)
  }
  return source.slice(open.index + open[0].length)
}

/** Split an SFC-ish source into the parts the sandbox is willing to run. */
export function splitSource(source: string): { template: string; css: string; scriptDropped: boolean } {
  const styles: string[] = []
  const scripts: string[] = []
  let rest = stripBlock(source, 'script', scripts)
  rest = stripBlock(rest, 'style', styles)
  const body = outerTemplateBody(rest)
  return {
    template: (body ?? rest).trim(),
    css: styles.join('\n').trim(),
    scriptDropped: scripts.length > 0,
  }
}

function describeError(err: unknown, template: string): string {
  const e = err as { message?: string; loc?: { start?: { line?: number; column?: number } } }
  const message = e?.message ?? String(err)
  const at = e?.loc?.start?.line ? ` (line ${e.loc.start.line}, col ${e.loc.start.column})` : ''
  const snippet = e?.loc?.start?.line
    ? `\n${String(template).split('\n').slice(Math.max(0, e.loc.start.line - 2), e.loc.start.line + 1).join('\n')}`
    : ''
  return `模板编译失败${at}: ${message}${snippet}`
}

/** Compile a generated page into a render function plus its local CSS. */
export function compilePage(source: string): CompiledPage {
  if (source.length > MAX_PAGE_SOURCE) {
    return {
      ok: false,
      blank: false,
      scriptDropped: false,
      error: `页面过大（${source.length} 字符 > ${MAX_PAGE_SOURCE}）`,
    }
  }

  const { template, css, scriptDropped } = splitSource(source)
  if (!template) return { ok: true, blank: true, css, scriptDropped }

  try {
    const { code } = compile(template, {
      mode: 'function',
      hoistStatic: true,
      // Web components registered on the document must not be treated as Vue
      // components (same rule Vue's own runtime compiler applies).
      isCustomElement:
        typeof customElements !== 'undefined' ? (tag: string) => !!customElements.get(tag) : undefined,
    })
    const factory = new Function('Vue', code) as (v: typeof Vue) => CompiledPage['render']
    const render = factory(Vue)
    const resolved: CompiledPage = { ok: true, blank: false, render, css, scriptDropped }
    if (css) {
      // Strip anything that could close the style element early.
      resolved.css = css.replace(/<\/style>/gi, '')
    }
    return resolved
  } catch (err) {
    return { ok: false, blank: false, css, scriptDropped, error: describeError(err, template) }
  }
}
