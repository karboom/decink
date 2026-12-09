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

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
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
 * Call chat/completions. When `json` is requested we first try
 * response_format=json_object and fall back once if the server rejects it
 * (many local/proxy endpoints don't implement structured output).
 */
export async function chatCompletion(
  settings: AiSettings,
  messages: ChatMessage[],
  opts: ChatOptions = {},
): Promise<string> {
  if (!isConfigured(settings)) throw new Error('端点未配置：请先在“设置”中填写 Base URL 与模型')
  try {
    return await postChat(settings, messages, opts)
  } catch (err) {
    if (opts.json) {
      // Retry without structured output.
      return await postChat(settings, messages, { ...opts, json: false })
    }
    throw err
  }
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