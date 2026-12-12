// Minimal OpenAI-compatible client (chat/completions + models).
// Talks directly to any endpoint that follows the OpenAI REST shape
// (api.openai.com, Azure-style gateways, Ollama/vLLM/LM Studio, etc.).

export interface AiSettings {
  baseUrl: string
  apiKey: string
  model: string
  temperature: number
}

export const defaultAiSettings: AiSettings = {
  baseUrl: '',
  apiKey: '',
  model: '',
  temperature: 0.3,
}

export function isConfigured(s: AiSettings): boolean {
  return !!s.baseUrl.trim() && !!s.model.trim()
}

function joinUrl(base: string, path: string): string {
  return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '')
}

/** OpenAI-style multimodal part: text, or a data URL the model can look at. */
export type ChatContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string; detail?: 'auto' | 'low' | 'high' } }

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string | ChatContentPart[]
}

interface ChatOptions {
  json?: boolean
  signal?: AbortSignal
}

async function postChat(settings: AiSettings, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const url = joinUrl(settings.baseUrl, 'chat/completions')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (settings.apiKey.trim()) headers.Authorization = `Bearer ${settings.apiKey.trim()}`

  const body: Record<string, unknown> = {
    model: settings.model,
    messages,
    temperature: settings.temperature,
  }
  if (opts.json) body.response_format = { type: 'json_object' }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: opts.signal,
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status} ${res.statusText}${detail ? ` — ${detail.slice(0, 300)}` : ''}`)
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
  return data.choices?.[0]?.message?.content ?? ''
}

/**
 * Call chat/completions once. Retry policy (e.g. dropping response_format for
 * endpoints that don't implement it) belongs to the caller: ai/graph owns the
 * conversation loops, remotePatch does its own single fallback.
 */
export async function chatCompletion(
  settings: AiSettings,
  messages: ChatMessage[],
  opts: ChatOptions = {},
): Promise<string> {
  if (!isConfigured(settings)) throw new Error('端点未配置：请先在“设置”中填写 Base URL 与模型')
  return postChat(settings, messages, opts)
}

export interface ModelInfo {
  id: string
}

export async function listModels(settings: AiSettings, signal?: AbortSignal): Promise<string[]> {
  if (!settings.baseUrl.trim()) throw new Error('请先填写 Base URL')
  const headers: Record<string, string> = {}
  if (settings.apiKey.trim()) headers.Authorization = `Bearer ${settings.apiKey.trim()}`
  const res = await fetch(joinUrl(settings.baseUrl, 'models'), { headers, signal })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status} ${res.statusText}${detail ? ` — ${detail.slice(0, 200)}` : ''}`)
  }
  const data = (await res.json()) as { data?: ModelInfo[] }
  return (data.data ?? []).map((m) => m.id).filter(Boolean)
}

/** Extract a JSON object from a model reply (tolerates ```json fences and prose). */
export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim()
  if (!trimmed) throw new Error('模型返回为空')
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1] : trimmed
  try {
    return JSON.parse(candidate)
  } catch {
    const start = candidate.indexOf('{')
    const end = candidate.lastIndexOf('}')
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1))
    }
    throw new Error('无法解析模型返回的 JSON')
  }
}