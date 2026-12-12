// Image input: the chat sends reference images as OpenAI-style image_url parts.
// The fixture is a 64×64 solid crimson PNG — small enough to embed inline, big
// enough that a vision model can reliably name its colour.

import { describe, expect, it } from 'vitest'
import { askAssistant } from '../../src/ai/chat'
import { sanitizePatch } from '../../src/ai/sanitize'
import { mergePatch, defaultDoc } from '../../src/core/ir'
import { contextFor, liveSettings } from './env'

const settings = liveSettings()
const controls = contextFor('nuxtui').controls

const RED_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAe0lEQVR4nO3PUQkAIBTAwBfCOPZPYRhD+HEIgwW4zVn764YLGtCCBrSgAS1oQAsa0IIGtKABLWhACxrQgga0oAEtaEALGtCCBrSgAS1oQAsa0IIGtKABLWhACxrQgga0oAEtaEALGtCCBrSgAS1oQAsa0IIGtKABLXjsArOEwQ+yJPYGAAAAAElFTkSuQmCC'
const ref = { url: RED_PNG, name: 'red.png' }

function hueOf(color: string | undefined): number | null {
  const m = color && /hsl\(\s*([\d.]+)/i.exec(color)
  return m ? Number(m[1]) : null
}

describe('AI vision input', () => {
  it('sees the attached image', async () => {
    const res = await askAssistant(settings, contextFor('nuxtui'), [], '这张图片是什么颜色？只回答一个颜色词。', {
      images: [ref],
    })
    expect(res.reply).toMatch(/红|red/i)
  })

  it('turns a reference image into a theme patch', async () => {
    const res = await askAssistant(settings, contextFor('nuxtui'), [], '参考这张图片的主色，把主题主色改成相近的颜色', {
      images: [ref],
    })

    const sanitized = sanitizePatch(res.patch ?? {}, controls)
    const after = mergePatch(structuredClone(defaultDoc), sanitized.doc)

    expect(after.colors?.primary).toBeTruthy()
    expect(after.colors?.primary).not.toBe(defaultDoc.colors?.primary)

    // Crimson sits at the red end of the wheel (wrapping through 0°).
    const hue = hueOf(after.colors?.primary)
    if (hue !== null) expect(hue <= 30 || hue >= 330).toBe(true)
  })

  it('keeps image turns as text markers in later history', async () => {
    const first = await askAssistant(settings, contextFor('nuxtui'), [], '这张图片是什么颜色？', { images: [ref] })
    const history = [
      { id: 'u1', role: 'user' as const, text: '这张图片是什么颜色？', at: 1, images: [ref] },
      { id: 'a1', role: 'assistant' as const, text: first.reply, at: 2 },
    ]
    const res = await askAssistant(settings, contextFor('nuxtui'), history, '那把它用作主色。')
    expect(res.reply.trim().length).toBeGreaterThan(0)
  })
})
