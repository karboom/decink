import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { adapterList } from '../src/adapter'
import { defaultDoc } from '../src/core/ir'
import { componentCheatSheet, composePage } from '../src/ai/page-composer'
import { compilePage } from '../src/preview/page-compiler'

/** The tag each kit must emit for a plain page header. */
// The React adapters alias their library twin's kit (src/ai/kits/index.ts), so
// the emitted tags — and thus the expectations — are identical.
const TAG: Record<string, RegExp> = {
  nuxtui: /<UButton/,
  element: /<el-button/,
  prime: /<Button/,
  tdesign: /<t-button/,
  shadcn: /<ScButton/,
  antd: /<a-button/,
  'react-shadcn': /<ScButton/,
  'react-antd': /<a-button/,
}

// Guards the "frameworks stay decoupled" contract: every adapter compiles and
// composes on its own, and every declared sandbox entry actually exists.
describe('framework adapters', () => {
  it('discovers the full set', () => {
    expect(adapterList.map((a) => a.id)).toEqual(
      expect.arrayContaining(['nuxtui', 'element', 'prime', 'tdesign', 'shadcn', 'antd']),
    )
  })

  it('points each adapter at a real sandbox entry', () => {
    for (const adapter of adapterList) {
      const entry = resolve(__dirname, '..', adapter.capabilities.sandbox)
      expect(existsSync(entry), `${adapter.id} → ${adapter.capabilities.sandbox}`).toBe(true)
    }
  })

  for (const adapter of adapterList) {
    it(`compiles ${adapter.id} without importing another adapter`, () => {
      const out = adapter.compile(defaultDoc)
      expect(out.css.length).toBeGreaterThan(100)
      expect(() => adapter.runtimeApply(defaultDoc, { dark: true })).not.toThrow()
      expect(() => adapter.runtimeApply(defaultDoc, { dark: false })).not.toThrow()
    })

    it(`composes pages for ${adapter.id}`, () => {
      const page = composePage(adapter.id, '客户列表')
      expect(page.template.length).toBeGreaterThan(80)
      expect(page.blocks.length).toBeGreaterThan(0)
      expect(componentCheatSheet(adapter.id).length).toBeGreaterThan(20)
      expect(page.template).toMatch(TAG[adapter.id])
      const compiled = compilePage(page.template)
      expect(compiled.error ?? '').toBe('')
      expect(compiled.ok).toBe(true)
    })
  }
})
