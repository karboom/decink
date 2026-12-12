import type { AiSettings } from '../../src/ai/openai'
import type { ChatContext } from '../../src/ai/chat'
import type { ThemeDoc } from '../../src/core/ir'
import { getAdapter } from '../../src/adapter'
import { defaultDoc } from '../../src/core/ir'

// Endpoint defaults are not secrets; the key never lives in the repo.
export const AI_BASE_URL =
  process.env.AI_BASE_URL?.trim() ||
  'https://ws-gk5i5ogbho24z55d.cn-beijing.maas.aliyuncs.com/compatible-mode/v1'
export const AI_MODEL = process.env.AI_MODEL?.trim() || 'qwen3.8-flash'

/** Settings for a real endpoint. Throws loudly when the key is missing. */
export function liveSettings(): AiSettings {
  const apiKey = process.env.AI_KEY?.trim()
  if (!apiKey) {
    throw new Error(
      '缺少 AI_KEY：AI 能力测试会调用真实模型，必须提供密钥。\n' +
        '运行：AI_KEY=sk-... npm test\n' +
        '可选覆盖：AI_BASE_URL、AI_MODEL（默认 qwen3.8-flash）。',
    )
  }
  return { baseUrl: AI_BASE_URL, apiKey, model: AI_MODEL, temperature: 0 }
}

/** Chat context exactly as the host builds it for a given framework. */
export function contextFor(framework: string, doc: ThemeDoc = defaultDoc): ChatContext {
  const adapter = getAdapter(framework)
  return {
    framework: adapter.id,
    frameworkLabel: adapter.capabilities.label,
    libraryVersion: adapter.capabilities.libraryVersion,
    controls: adapter.capabilities.controls,
    doc,
    page: null,
  }
}
