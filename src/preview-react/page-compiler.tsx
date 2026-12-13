// Runtime template compiler for AI-generated pages — React edition.
//
// Both sandbox families consume one page dialect: HTML + `v-for` over inline
// literals + `{{ interpolation }}` + `:prop="literal"`. On the Vue side
// `src/preview/page-compiler.ts` hands that to Vue's own runtime compiler; here
// the same source is parsed with `@vue/compiler-dom` (a pure parser: it pulls
// no Vue runtime into the React bundle, which `tests/isolation.test.ts` guards)
// and *interpreted* into React elements against a per-adapter component
// registry (`page-registry-*.tsx`).
//
// Consequences of sharing the dialect:
// - page-composer, the kits and the chat system prompt stay untouched;
// - `<script>`, v-model and event handlers are dropped by design, exactly like
//   the Vue pipeline (§6.1: 模板编译，不允许副作用脚本);
// - expressions are evaluated with `new Function`, the same trust level the
//   Vue page pipeline already runs with inside the sandbox document.

import { createElement, type ComponentType, type ReactNode } from 'react'
import {
  NodeTypes,
  parse,
  type AttributeNode,
  type DirectiveNode,
  type ElementNode,
  type ExpressionNode,
  type InterpolationNode,
  type RootNode,
  type SimpleExpressionNode,
  type TemplateChildNode,
} from '@vue/compiler-dom'
import { MAX_PAGE_SOURCE, sanitizeCss, splitSource } from '../preview/page-source'

/** Registry keys are looked up through `normalizeTag`, so any spelling works. */
export type PageRegistry = Record<string, ComponentType<Record<string, unknown>>>

/** `Sc-Button` / `sc-button` / `ScButton` all resolve to the same entry. */
export const normalizeTag = (tag: string) => tag.replace(/-/g, '').toLowerCase()

export interface CompiledReactPage {
  ok: boolean
  blank: boolean
  node?: ReactNode
  css?: string
  error?: string
  scriptDropped: boolean
  /** Model-invented tags and other recoverable problems, shown as a console note. */
  warnings?: string[]
}

// ---------- expression evaluation ----------------------------------------------

type Scope = Record<string, unknown>

const fnCache = new Map<string, (scope: Scope) => unknown>()
const MAX_EXPRESSION = 4000

/**
 * Literal / member-access evaluation, scoped like Vue's own render functions:
 * `with(scope)` behind a Proxy that answers `true` for every `in` check, so an
 * identifier the page forgot to define resolves to `undefined` instead of a
 * ReferenceError (Vue achieves the same via `_ctx.x` codegen).
 */
function evalExpr(exp: string, scope: Scope): unknown {
  const trimmed = exp.trim()
  if (!trimmed || trimmed.length > MAX_EXPRESSION) return undefined
  let fn = fnCache.get(trimmed)
  if (!fn) {
    try {
      // eslint-disable-next-line no-new-func
      fn = new Function('$s', `with ($s) { return (${trimmed}) }`) as (s: Scope) => unknown
    } catch {
      fn = () => undefined
    }
    fnCache.set(trimmed, fn)
  }
  try {
    return fn(
      new Proxy(scope, {
        has: () => true,
        get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k as string] : undefined),
      }),
    )
  } catch {
    return undefined
  }
}

const truthy = (v: unknown) => !(v === false || v == null || v === '' || (typeof v === 'number' && Number.isNaN(v)))

// `forParseResult` slots are typed `ExpressionNode`: compound expressions
// (template-literal aliases) carry no single `content`, so they yield ''.
const expText = (e?: ExpressionNode | SimpleExpressionNode) =>
  e && e.type === NodeTypes.SIMPLE_EXPRESSION ? (e as SimpleExpressionNode).content : ''

// ---------- class / style normalisation ------------------------------------------

const classValue = (v: unknown): string => {
  if (v == null || v === false) return ''
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.map(classValue).filter(Boolean).join(' ')
  if (typeof v === 'object') {
    return Object.entries(v as Record<string, unknown>)
      .filter(([, on]) => truthy(on))
      .map(([k]) => k)
      .join(' ')
  }
  return String(v)
}

const camel = (prop: string) => (/^(data|aria)-/.test(prop) || prop.startsWith('-') ? prop : prop.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()))

/**
 * Component prop names: unlike DOM attributes, antd React props are camelCase
 * even for dashes that read as `data-`/`aria-` prefixes in the Vue dialect
 * (`:data-source` → `dataSource`, `row-key` → `rowKey`). `aria-*` stays
 * verbatim — antd forwards those to the DOM.
 */
const propCamel = (name: string) => (name.startsWith('aria-') ? name : name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()))

function styleValue(v: unknown, into: Record<string, string | number>): void {
  if (!v) return
  if (typeof v === 'string') {
    for (const part of v.split(';')) {
      const i = part.indexOf(':')
      if (i > 0) into[camel(part.slice(0, i).trim())] = part.slice(i + 1).trim()
    }
    return
  }
  if (Array.isArray(v)) {
    for (const item of v) styleValue(item, into)
    return
  }
  if (typeof v === 'object') {
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      if (truthy(x)) into[camel(k)] = typeof x === 'number' ? x : String(x)
    }
  }
}

// ---------- tag classification ---------------------------------------------------

// Only these tags render as DOM elements; everything else goes through the
// registry, and unknown tags fall back to a `div` so model-invented components
// still show their content instead of an empty iframe.
const NATIVE = new Set(
  ('a abbr article aside b blockquote br button code col colgroup dd div dl dt em fieldset figcaption figure ' +
    'form h1 h2 h3 h4 h5 h6 header hr i img input kbd label legend li main mark nav ol option output p picture ' +
    'pre s section small span strong sub summary sup table tbody td textarea tfoot th thead time tr u ul video ' +
    'svg path rect circle g line polyline polygon').split(' '),
)

/** HTML attributes whose presence (empty string) means `true`. */
const BOOLEAN_ATTRS = new Set(['disabled', 'checked', 'readonly', 'required', 'selected', 'hidden', 'autofocus', 'multiple', 'open'])

const DOM_PROPS: Record<string, string> = {
  tabindex: 'tabIndex',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  autocomplete: 'autoComplete',
  autocapitalize: 'autoCapitalize',
  autofocus: 'autoFocus',
  contenteditable: 'contentEditable',
  maxlength: 'maxLength',
  minlength: 'minLength',
  novalidate: 'noValidate',
  spellcheck: 'spellCheck',
}

// Directives the static page contract refuses: they need state or effects.
const IGNORED_DIRECTIVES = new Set(['model', 'on', 'cloak', 'once', 'pre', 'slot', 'memo', 'else', 'else-if', 'if'])

// ---------- AST accessors ----------------------------------------------------------

interface Pe {
  node: ElementNode
  dir: (name: string) => DirectiveNode | undefined
}

const wrap = (node: ElementNode): Pe => ({
  node,
  dir: (name) => node.props.find((p): p is DirectiveNode => p.type === NodeTypes.DIRECTIVE && p.name === name),
})

function aliasesOf(forDir: DirectiveNode): string[] {
  const fpr = forDir.forParseResult
  if (!fpr) return []
  return [expText(fpr.value), expText(fpr.key), expText(fpr.index)].filter(Boolean)
}

/** v-for iteration, mirroring Vue's semantics for arrays / objects / numbers. */
function listItems(source: unknown): Array<[value: unknown, second: unknown, index: number]> {
  if (Array.isArray(source)) return source.map((v, i) => [v, i, i])
  if (typeof source === 'number' && Number.isFinite(source)) {
    return Array.from({ length: Math.max(0, Math.min(200, Math.trunc(source))) }, (_, i) => [i + 1, i, i])
  }
  if (typeof source === 'string') return [...source].map((v, i) => [v, i, i])
  if (source && typeof source === 'object') return Object.entries(source as Record<string, unknown>).map(([k, v], i) => [v, k, i])
  return []
}

// ---------- the interpreter ---------------------------------------------------------

class Interpreter {
  readonly warnings: string[] = []
  private seenUnknown = new Set<string>()
  private counter = 0

  constructor(private registry: PageRegistry) {}

  /** Whitespace-condensed children, resolving v-if / v-else-if / v-else chains. */
  renderChildren(nodes: TemplateChildNode[], scope: Scope): ReactNode[] {
    const out: ReactNode[] = []
    let chain: Array<{ node: ElementNode; kind: 'if' | 'else-if' | 'else' }> = []

    const flush = () => {
      if (!chain.length) return
      let chosen: ElementNode | null = null
      for (const branch of chain) {
        const pe = wrap(branch.node)
        const exp = branch.kind === 'else' ? undefined : pe.dir(branch.kind === 'if' ? 'if' : 'else-if')?.exp
        if (!exp || truthy(evalExpr(expText(exp), scope))) {
          chosen = branch.node
          break
        }
      }
      if (chosen) {
        const el = this.render(chosen, scope)
        if (el != null) out.push(el)
      }
      chain = []
    }

    for (const node of nodes) {
      const kind =
        node.type === NodeTypes.ELEMENT && !wrap(node).dir('for')
          ? wrap(node).dir('if')
            ? ('if' as const)
            : wrap(node).dir('else-if')
              ? ('else-if' as const)
              : wrap(node).dir('else')
                ? ('else' as const)
                : null
          : null

      if (kind === 'if' || (kind && chain.length && chain[chain.length - 1].kind !== 'else')) {
        chain.push({ node: node as ElementNode, kind })
        continue
      }
      // Whitespace never breaks a chain; real content does.
      if (node.type === NodeTypes.TEXT && !(node as TextNodeLike).content.trim()) continue
      flush()
      if (kind) {
        this.warnings.push(`v-${kind} 没有对应的 v-if，已忽略`)
        continue
      }
      const el = this.render(node, scope)
      if (el != null) out.push(el)
    }
    flush()
    return out
  }

  render(node: TemplateChildNode, scope: Scope): ReactNode {
    switch (node.type) {
      case NodeTypes.TEXT:
        return (node as TextNodeLike).content.replace(/[\t\n\r ]+/g, ' ') || null
      case NodeTypes.INTERPOLATION: {
        const value = evalExpr(expText((node as InterpolationNode).content), scope)
        return value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value)
      }
      case NodeTypes.COMMENT:
        return null
      case NodeTypes.ELEMENT:
        return this.renderElement(node, scope)
      default:
        return null
    }
  }

  private renderElement(node: ElementNode, scope: Scope): ReactNode {
    const pe = wrap(node)
    const forDir = pe.dir('for')
    if (forDir) {
      // `parse()` alone does not validate directives (Vue reports those during
      // transform), so a source-less `v-for="x in"` must be caught here.
      const source = expText(forDir.forParseResult?.source).trim()
      if (!source) {
        this.warnings.push(`v-for 表达式无效，已跳过 <${pe.node.tag}>`)
        return null
      }
      const items = listItems(evalExpr(source, scope))
      const aliases = aliasesOf(forDir)
      const ifDir = pe.dir('if')
      const out: ReactNode[] = []
      items.forEach(([value, second, index], i) => {
        const inner: Scope = { ...scope }
        if (aliases[0]) inner[aliases[0]] = value
        if (aliases[1]) inner[aliases[1]] = second
        if (aliases[2]) inner[aliases[2]] = index
        // Vue 3 puts v-if *above* v-for on the same tag, which cannot see the
        // loop item; a page that needs both per row filters per iteration.
        if (ifDir && !truthy(evalExpr(expText(ifDir.exp), inner))) return
        out.push(this.renderOne(node, inner, `k${(this.counter++).toString(36)}-${i}`))
      })
      return out
    }
    return this.renderOne(node, scope, `k${(this.counter++).toString(36)}`)
  }

  private renderOne(node: ElementNode, scope: Scope, key: string): ReactNode {
    const pe = wrap(node)
    const children = this.renderChildren(pe.node.children, scope)

    // `<template>` groups (slots, conditional wrappers) need no DOM node.
    if (pe.node.tag === 'template') {
      return children.length === 1 ? children[0] : children
    }

    const isNative = NATIVE.has(pe.node.tag.toLowerCase())
    const Component = isNative ? undefined : this.registry[normalizeTag(pe.node.tag)]
    if (!isNative && !Component) {
      const norm = normalizeTag(pe.node.tag)
      if (!this.seenUnknown.has(norm)) {
        this.seenUnknown.add(norm)
        this.warnings.push(`未知组件 <${pe.node.tag}>，已降级为 div`)
      }
    }

    const { props, html, text } = this.buildProps(pe, scope, !isNative && !!Component, isNative)
    const type = Component ?? (isNative ? pe.node.tag.toLowerCase() : 'div')
    const cfg = { ...props, key }

    if (text !== undefined) return createElement(type, cfg, String(text))
    if (html !== undefined) return createElement(type, { ...cfg, dangerouslySetInnerHTML: { __html: html } })
    return children.length ? createElement(type, cfg, children) : createElement(type, cfg)
  }

  private buildProps(pe: Pe, scope: Scope, isComponent: boolean, isNative: boolean): { props: Record<string, unknown>; html?: string; text?: unknown } {
    const props: Record<string, unknown> = {}
    const classes: string[] = []
    const style: Record<string, string | number> = {}
    let html: string | undefined
    let text: unknown

    const setAttr = (name: string, value: unknown) => {
      if (value == null) return
      if (name === 'class') classes.push(classValue(value))
      else if (name === 'style') styleValue(value, style)
      else if (name === 'key' || name === 'ref') return
      else if (isComponent) props[propCamel(name)] = value
      else {
        const dom = DOM_PROPS[name] ?? name
        if (BOOLEAN_ATTRS.has(name)) props[dom] = value === '' || value === true || value === 'true'
        else props[dom] = value
      }
    }

    for (const p of pe.node.props) {
      if (p.type === NodeTypes.ATTRIBUTE) {
        const raw = (p as AttributeNode).value?.content ?? ''
        // `<a-switch checked>` means true for components; DOM attrs keep their
        // string form (boolean attrs are coerced in setAttr).
        setAttr((p as AttributeNode).name, raw === '' ? (isComponent ? true : '') : raw)
      } else if (p.type === NodeTypes.DIRECTIVE) {
        const d = p as DirectiveNode
        if (IGNORED_DIRECTIVES.has(d.name)) continue
        if (d.name === 'bind') {
          if (!d.arg) {
            const spread = evalExpr(expText(d.exp), scope)
            if (spread && typeof spread === 'object') {
              for (const [k, v] of Object.entries(spread as Record<string, unknown>)) setAttr(k, v)
            }
            continue
          }
          setAttr(expText(d.arg), evalExpr(expText(d.exp), scope))
        } else if (d.name === 'show') {
          if (!truthy(evalExpr(expText(d.exp), scope))) style.display = 'none'
        } else if (d.name === 'text') {
          text = evalExpr(expText(d.exp), scope)
        } else if (d.name === 'html') {
          html = String(evalExpr(expText(d.exp), scope) ?? '')
        }
      }
    }

    if (classes.length) props.className = classes.filter(Boolean).join(' ')
    if (Object.keys(style).length) props.style = style

    // Uncontrolled inputs: a bare `value=` would freeze the field in React.
    const tag = pe.node.tag.toLowerCase()
    if (isNative && (tag === 'input' || tag === 'textarea')) {
      if ('value' in props) props.defaultValue = props.value
      delete props.value
      if ('checked' in props) props.defaultChecked = props.checked
      delete props.checked
    }
    if (isNative && tag === 'option' && 'selected' in props) {
      props.defaultSelected = props.selected
      delete props.selected
    }
    if (isNative && tag === 'label' && 'for' in props) {
      props.htmlFor = props.for
      delete props.for
    }

    return { props, html, text }
  }
}

interface TextNodeLike {
  content: string
}

// ---------- public entry ------------------------------------------------------------

export function compilePage(source: string, registry: PageRegistry): CompiledReactPage {
  if (source.length > MAX_PAGE_SOURCE) {
    return { ok: false, blank: false, scriptDropped: false, error: `页面过大（${source.length} 字符 > ${MAX_PAGE_SOURCE}）` }
  }

  const { template, css, scriptDropped } = splitSource(source)
  if (!template.trim()) return { ok: true, blank: true, css: sanitizeCss(css), scriptDropped }

  const parseErrors: string[] = []
  let ast: RootNode
  try {
    ast = parse(template, {
      onError: (err) => {
        const at = err.loc?.start?.line ? ` (line ${err.loc.start.line}, col ${err.loc.start.column})` : ''
        parseErrors.push(`${err.message}${at}`)
      },
    })
  } catch (err) {
    return { ok: false, blank: false, scriptDropped, css: sanitizeCss(css), error: `模板编译失败: ${(err as Error).message}` }
  }
  if (parseErrors.length) {
    return { ok: false, blank: false, scriptDropped, css: sanitizeCss(css), error: `模板编译失败: ${parseErrors.slice(0, 3).join('; ')}` }
  }

  try {
    const interp = new Interpreter(registry)
    const children = interp.renderChildren(ast.children, {})
    // A template whose every branch is hidden stays a *success* with an empty
    // body — the same contract the Vue pipeline gives the auto-fix loop.
    const flat = children.filter((c) => c != null && c !== '')
    const node = flat.length === 1 ? flat[0] : flat.length ? flat : null
    return { ok: true, blank: false, node, css: sanitizeCss(css), scriptDropped, warnings: interp.warnings.length ? interp.warnings : undefined }
  } catch (err) {
    return { ok: false, blank: false, scriptDropped, css: sanitizeCss(css), error: `页面渲染失败: ${(err as Error).message}` }
  }
}
