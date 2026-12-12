import type { ControlDescriptor } from '../adapter/types'
import { chatCompletion, extractJsonObject, type AiSettings, type ChatMessage } from './openai'

/** The exact IR fields a model may emit, as prompt lines (manifest-driven). */
export function controlLines(controls: ControlDescriptor[]): string[] {
  return controls.map((c) => {
    if (c.kind === 'color') return `- ${c.key}: 颜色，默认用 hsl()，如 hsl(217 91% 60%)（也接受 hex / rgb()）`
    if (c.kind === 'range') {
      const def = typeof c.default === 'number' ? `默认 ${c.default}` : ''
      return `- ${c.key}: 数字，范围 ${c.min}~${c.max}${def ? `（${def}）` : ''}`
    }
    if (c.kind === 'select' || c.kind === 'toggle') {
      const opts = c.options?.map((o) => o.value).join(' | ') ?? ''
      return `- ${c.key}: 取值之一 ${opts}`
    }
    return `- ${c.key}: 字符串`
  })
}

/** Build a system prompt that enumerates the exact IR fields the model may emit. */
export function buildPatchSystemPrompt(controls: ControlDescriptor[]): string {
  const lines = controlLines(controls)

  return [
    '你是 UI 主题设计助手。根据用户的描述，生成一个稀疏的 JSON 主题 patch。',
    '只输出 JSON 对象，不要输出任何解释或 markdown。',
    '只包含需要修改的字段，键名必须使用下面的点路径（dotted path）：',
    ...lines,
    '',
    '示例输出：{"colors":{"primary":"hsl(258 90% 66%)"},"radius":{"base":16},"shadow":"sm"}',
  ].join('\n')
}

export interface RemoteResult {
  patch: Record<string, unknown>
  raw: string
}

/** Ask an OpenAI-compatible endpoint for an IR patch. Throws on transport/parse error. */
export async function remotePatch(
  settings: AiSettings,
  controls: ControlDescriptor[],
  userText: string,
): Promise<RemoteResult> {
  const messages: ChatMessage[] = [
    { role: 'system', content: buildPatchSystemPrompt(controls) },
    { role: 'user', content: userText },
  ]
  // Many local/proxy endpoints don't implement response_format=json_object.
  const raw = await chatCompletion(settings, messages, { json: true }).catch(() =>
    chatCompletion(settings, messages, { json: false }),
  )
  const parsed = extractJsonObject(raw)
  if (!parsed || typeof parsed !== 'object') throw new Error('模型未返回 JSON 对象')
  const obj = parsed as Record<string, unknown>
  // Tolerate { patch: {...} } wrapping.
  const patch = obj.patch && typeof obj.patch === 'object' ? (obj.patch as Record<string, unknown>) : obj
  return { patch, raw }
}