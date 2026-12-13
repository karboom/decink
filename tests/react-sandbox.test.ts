// Render smoke test for the React sandboxes.
//
// A gallery that throws on mount is invisible to `vite build` — it only shows up
// as a blank iframe in production. `renderToString` exercises the same component
// trees the sandbox mounts (no DOM needed) and turns a crash into a test failure.
//
// The second suite covers the generated-page pipeline: the composer's real
// output compiled by the React interpreter (`preview-react/page-compiler.tsx`)
// against each adapter's registry.

import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import ShadcnGallery from '../src/preview-react/gallery/shadcn'
import AntdGallery from '../src/preview-react/gallery/antd'
import { AntdThemeProvider } from '../src/preview-react/components/antd-provider'
import { compilePage } from '../src/preview-react/page-compiler'
import { shadcnPageRegistry } from '../src/preview-react/page-registry-shadcn'
import { antdPageRegistry } from '../src/preview-react/page-registry-antd'
import { composePage } from '../src/ai/page-composer'

const state = { dark: false, preset: 'gallery', animate: true, replay: 0, nonce: 0, page: { title: '', sfc: '', pageId: '' } }

// React SSR separates adjacent text nodes with comment markers; drop them so
// the assertions read like the template itself.
const render = (node: unknown) => renderToString(createElement('div', null, node as never)).replace(/<!--.*?-->/g, '')

describe('react sandboxes', () => {
  it('shadcn wall renders the shared vocabulary', () => {
    const html = renderToString(createElement(ShadcnGallery, state))
    expect(html).toContain('gallery wall sc-gallery')
    expect(html).toContain('sc-btn')
    expect(html).toContain('sc-table')
  })

  it('antd wall renders through its ConfigProvider', () => {
    const html = renderToString(createElement(AntdThemeProvider, null, createElement(AntdGallery, state)))
    expect(html).toContain('gallery wall ant-gallery')
    expect(html).toContain('ant-btn')
  })
})

describe('react page pipeline', () => {
  it('renders a composed react-shadcn page through the Sc* registry', () => {
    const page = composePage('react-shadcn', '客户列表 表格 表单')
    const res = compilePage(page.template, shadcnPageRegistry)
    expect(res.error ?? '').toBe('')
    expect(res.ok).toBe(true)
    const html = render(res.node)
    expect(html).toContain('pp pp--full')
    expect(html).toContain('sc-btn')
    expect(html).toContain('pp-table') // neutralTable rows
    expect(html).toContain('sc-input') // kit field controls
  })

  it('renders a composed react-antd page through the a-* registry', () => {
    const page = composePage('react-antd', '审批流程 步骤 表格')
    const res = compilePage(page.template, antdPageRegistry)
    expect(res.error ?? '').toBe('')
    expect(res.ok).toBe(true)
    const html = render(res.node)
    expect(html).toContain('ant-btn')
    expect(html).toContain('ant-steps') // a-steps children → items prop
    expect(html).toContain('ant-table') // :data-source → dataSource
  })

  it('resolves the template dialect: v-for, v-if/v-else, interpolation, literals', () => {
    const source = `<div class="pp">
      <span v-for="(k, i) in [{ a: 1 }, { a: 2 }]">
        <b v-if="k.a === 2">two-{{ k.a }}</b>
        <em v-else>one</em>
      </span>
      <span :class="{ 'pp-badge': true, 'pp-badge--hidden': nope }">x</span>
      <ScSwitch checked />
    </div>`
    const res = compilePage(source, shadcnPageRegistry)
    expect(res.ok).toBe(true)
    const html = render(res.node)
    expect(html).toContain('one')
    expect(html).toContain('two-2')
    expect(html).toContain('pp-badge')
    expect(html).toContain('sc-switch')
  })

  it('degrades unknown components to a div but keeps their content', () => {
    const res = compilePage('<div><ScTable><tr><td>keep-me</td></tr></ScTable></div>', shadcnPageRegistry)
    expect(res.ok).toBe(true)
    expect(res.warnings?.join(' ')).toContain('ScTable')
    expect(render(res.node)).toContain('keep-me')
  })

  it('drops <script> and reports it, keeps the template', () => {
    const res = compilePage('<template><div>hello</div><script>steal(localStorage)</script></template>', shadcnPageRegistry)
    expect(res.ok).toBe(true)
    expect(res.scriptDropped).toBe(true)
    expect(render(res.node)).toContain('hello')
  })

  it('reports broken templates as compile errors', () => {
    const res = compilePage('<div>{{ x</div>', shadcnPageRegistry)
    expect(res.ok).toBe(false)
    expect(res.error).toContain('Interpolation')
  })

  it('skips v-for without a usable expression instead of rendering junk', () => {
    const res = compilePage('<div><span v-for="x in">nope</span>tail</div>', shadcnPageRegistry)
    expect(res.ok).toBe(true)
    const html = render(res.node)
    expect(html).not.toContain('nope')
    expect(html).toContain('tail')
    expect(res.warnings?.join(' ')).toContain('v-for')
  })
})
