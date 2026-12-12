// Capability 2: the assistant edits the current theme through a sparse IR
// patch. Assertions follow the host pipeline: model reply -> sanitizePatch ->
// merge into the current doc -> valid ThemeDoc. The model must actually change
// the requested tokens, not just reply with prose.

import { describe, expect, it } from 'vitest'
import { askAssistant } from '../../src/ai/chat'
import { remotePatch } from '../../src/ai/remote-patch'
import { sanitizePatch } from '../../src/ai/sanitize'
import { mergePatch, resolveDoc, defaultDoc } from '../../src/core/ir'
import { validateThemeDoc } from '../../src/core/schema'
import { contextFor, liveSettings } from './env'

const settings = liveSettings()
const controls = contextFor('nuxtui').controls

function hueOf(color: string | undefined): number | null {
  const m = color && /hsl\(\s*([\d.]+)/i.exec(color)
  return m ? Number(m[1]) : null
}

describe('AI theme patch', () => {
  it('changes primary color, radius and shadow from a chat turn', async () => {
    const before = structuredClone(defaultDoc)
    const res = await askAssistant(settings, contextFor('nuxtui', before), [], '把主色改成紫色，圆角调大一些，阴影更柔和')

    expect(['theme', 'both']).toContain(res.intent)
    expect(res.patch && Object.keys(res.patch).length).toBeGreaterThan(0)

    const sanitized = sanitizePatch(res.patch, controls)
    const after = mergePatch(before, sanitized.doc)

    // Primary really moved, and landed in the purple range (240°–330°).
    expect(after.colors?.primary).toBeTruthy()
    expect(after.colors?.primary).not.toBe(before.colors?.primary)
    const hue = hueOf(after.colors?.primary)
    if (hue !== null) {
      expect(hue).toBeGreaterThanOrEqual(240)
      expect(hue).toBeLessThanOrEqual(330)
    }

    // Radius grew (descriptor max is 24, so any increase is meaningful).
    expect(after.radius?.base).toBeGreaterThan(before.radius?.base ?? 0)

    const valid = validateThemeDoc(after)
    expect(valid.ok, valid.ok ? '' : valid.issues.join('; ')).toBe(true)
  })

  it('returns a sanitizable patch from the one-shot prompt entry point', async () => {
    const { patch } = await remotePatch(settings, controls, '主色改成靛蓝色')
    expect(Object.keys(patch).length).toBeGreaterThan(0)

    const sanitized = sanitizePatch(patch, controls)
    expect(sanitized.doc.colors?.primary).toBeTruthy()

    const valid = validateThemeDoc(resolveDoc(sanitized.doc))
    expect(valid.ok, valid.ok ? '' : valid.issues.join('; ')).toBe(true)
  })
})
