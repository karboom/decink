// Capability 1: the assistant produces code for the *currently selected*
// framework. Each case asks for the same page and checks the template compiles
// and uses that framework's components (Nuxt UI `U*` vs Element Plus `el-*`).

import { describe, expect, it } from 'vitest'
import { askAssistant } from '../../src/ai/chat'
import { compilePage } from '../../src/preview/page-compiler'
import { contextFor, liveSettings } from './env'

const settings = liveSettings()

const cases = [
  { id: 'nuxtui', component: /<U[A-Z]/, notComponent: /<el-[a-z]/ },
  { id: 'element', component: /<el-[a-z]/, notComponent: /<U[A-Z]/ },
]

describe('AI page generation per framework', () => {
  it.each(cases)('generates a compilable $id page', async ({ id, component, notComponent }) => {
    const res = await askAssistant(settings, contextFor(id), [], '做一个订单列表页，包含搜索框、状态筛选和订单表格')

    expect(['page', 'both']).toContain(res.intent)
    expect(res.page?.title.trim()).toBeTruthy()

    const template = res.page?.template ?? ''
    expect(template.length).toBeGreaterThan(200)

    // Framework fidelity: only the selected framework's components appear.
    // Include a template excerpt in the failure so prompt drift is debuggable.
    const excerpt = template.slice(0, 600)
    expect(template, excerpt).toMatch(component)
    expect(template, excerpt).not.toMatch(notComponent)

    // Sandbox contract: no script, no hard-coded hex (theme must flow through vars).
    expect(template, excerpt).not.toMatch(/<script\b/i)
    expect(template, excerpt).not.toMatch(/#[0-9a-fA-F]{6}\b/)

    const compiled = compilePage(template)
    expect(compiled.ok, compiled.error).toBe(true)
    expect(compiled.blank).toBe(false)
    expect(compiled.scriptDropped).toBe(false)
  })
})
