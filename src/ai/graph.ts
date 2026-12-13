// Conversation orchestration for the studio's AI chat, modelled as a small
// LangGraph state machine instead of an imperative if/else chain.
//
//   START ─┬─ offline ──────────────────────────────────────────→ END
//          └─ generate ─┬─ (endpoint rejected) ─→ generate
//                       ├─ (still failing) ─────→ fail ────────→ END
//                       └─ parse ─┬─ (not valid JSON) ─→ generate
//                                 └──────────────────────────→ END
//
// `generate` is the model call (or the deterministic rule engine offline);
// `parse` normalises the envelope into an AssistantResult. Transport retries
// stop after MAX_JSON_ATTEMPTS, JSON repair after MAX_CALLS, so a misbehaving
// endpoint cannot spin forever.

import { Annotation, END, START, StateGraph } from '@langchain/langgraph'
import { chatCompletion, extractJsonObject, type AiSettings, type ChatMessage } from './openai'
import {
  HISTORY_LIMIT,
  buildChatSystemPrompt,
  normalizeEnvelope,
  toChatMessage,
  type AssistantResult,
  type ChatContext,
  type ChatImage,
  type ChatIntent,
  type ChatTurn,
} from './chat'
import { nlToPatch } from './nl-patch'
import { composePage } from './page-composer'
import { locale, t } from '../i18n'

/** Hard ceiling on model calls for one turn (json fallback + JSON repair). */
const MAX_CALLS = 3
/** Structured output may be retried once without response_format. */
const MAX_JSON_ATTEMPTS = 2

const PAGE_HINT =
  /页面|页\b|界面|模板|生成一个|做一个|做个|搭一个|画一个|设计一?[个张]|加一?[个张]|板块|区块|page|screen|view\b|layout|template|generate|build|create|design/i
const THEME_HINT =
  /主色|配色|颜色|色号|圆角|阴影|字号|字体|行高|字距|字重|背景|边框|间距|过渡|动效|主题|暗色|令牌|token|color|colour|radius|round|shadow|font|typography|theme|spacing|contrast/i

/** Which half of the product a request targets (used offline, and as a hint). */
export function detectIntent(text: string): ChatIntent {
  const page = PAGE_HINT.test(text)
  const theme = THEME_HINT.test(text)
  if (page && theme) return 'both'
  if (page) return 'page'
  if (theme) return 'theme'
  return 'theme'
}

function ruleReply(result: {
  intent: ChatIntent
  applied?: string[]
  blocks?: string[]
  pageTitle?: string
}): string {
  if (result.intent === 'page') {
    return t('ai.chat.rulePage', { title: result.pageTitle ?? '', blocks: (result.blocks ?? []).join(' · ') })
  }
  if (result.intent === 'both') {
    return t('ai.chat.ruleBoth', {
      theme: (result.applied ?? []).join(' · '),
      title: result.pageTitle ?? '',
      blocks: (result.blocks ?? []).join(' · '),
    })
  }
  if (result.intent === 'theme') {
    return (result.applied ?? []).length
      ? t('ai.chat.ruleTheme', { keys: result.applied!.join(' · ') })
      : t('ai.chat.ruleNone')
  }
  return t('ai.chat.ruleNone')
}

export interface AssistantGraphInput {
  settings: AiSettings
  ctx: ChatContext
  history: ChatTurn[]
  text: string
  mode: 'endpoint' | 'offline'
  autofixError?: string | null
  signal?: AbortSignal | null
  /** Reference images for the current turn (sent as multimodal parts). */
  images?: ChatImage[]
}

const GraphState = Annotation.Root({
  settings: Annotation<AiSettings>(),
  ctx: Annotation<ChatContext>(),
  history: Annotation<ChatTurn[]>(),
  text: Annotation<string>(),
  mode: Annotation<'endpoint' | 'offline'>(),
  autofixError: Annotation<string | null>(),
  signal: Annotation<AbortSignal | null>(),
  images: Annotation<ChatImage[]>({ reducer: (_prev, next) => next, default: () => [] }),
  /** Model calls spent on this turn. */
  calls: Annotation<number>({ reducer: (_prev, next) => next, default: () => 0 }),
  /** Whether the next model call should ask for structured output. */
  json: Annotation<boolean>({ reducer: (_prev, next) => next, default: () => true }),
  /** Transport/HTTP error from the last generation attempt, if any. */
  error: Annotation<string | null>({ reducer: (_prev, next) => next, default: () => null }),
  /** The original error object, re-thrown by `fail` to keep AbortError intact. */
  failure: Annotation<unknown>({ reducer: (_prev, next) => next, default: () => null }),
  /** Extra instruction appended to the user message after a failed parse. */
  feedback: Annotation<string | null>({ reducer: (_prev, next) => next, default: () => null }),
  raw: Annotation<string | null>({ reducer: (_prev, next) => next, default: () => null }),
  retry: Annotation<boolean>({ reducer: (_prev, next) => next, default: () => false }),
  result: Annotation<AssistantResult | null>({ reducer: (_prev, next) => next, default: () => null }),
})

type GraphStateType = typeof GraphState.State
type GraphUpdate = typeof GraphState.Update

function jsonRetryNote(): string {
  return locale.value === 'zh-CN'
    ? '上一条回复不是合法 JSON。请只输出一个 JSON 对象（不要 markdown 代码块），键名严格使用 reply / intent / patch / page。'
    : 'Your previous reply was not valid JSON. Reply with exactly one JSON object (no markdown fences) using the keys reply / intent / patch / page.'
}

function userContent(state: GraphStateType): string {
  const repair = state.autofixError
    ? `${state.text}\n\n${t('ai.chat.autofix')}\n${state.autofixError}`
    : state.text
  return state.feedback ? `${repair}\n\n${state.feedback}` : repair
}

/** Current user message: text plus any reference images (OpenAI vision shape). */
function userMessage(state: GraphStateType): ChatMessage {
  const text = userContent(state)
  if (!state.images.length) return { role: 'user', content: text }
  return {
    role: 'user',
    content: [
      { type: 'text', text },
      ...state.images.map((img) => ({ type: 'image_url' as const, image_url: { url: img.url } })),
    ],
  }
}

/** Deterministic demo path: no endpoint, keyword rules only. */
function offlineNode(state: GraphStateType): GraphUpdate {
  const intent = detectIntent(state.text)
  const out: AssistantResult = { intent, reply: '', origin: 'rule' }
  const applied: string[] = []

  if (intent === 'theme' || intent === 'both') {
    const { patch, explanation } = nlToPatch(state.text)
    out.patch = patch
    applied.push(...explanation.filter((e) => !e.includes('未识别')))
  }

  // The rule composer emits Vue templates only; a sandbox without a page
  // runtime gets an explanation instead of markup it cannot render.
  if ((intent === 'page' || intent === 'both') && (state.ctx.pageSyntax ?? 'vue') === 'none') {
    out.reply = t('ai.chat.noPageRuntime', { framework: state.ctx.frameworkLabel })
    return { result: out }
  }

  if (intent === 'page' || intent === 'both') {
    const page = composePage(state.ctx.framework, state.text)
    out.page = { title: page.title, template: page.template, blocks: page.blocks }
    out.reply = ruleReply({ intent, pageTitle: page.title, blocks: page.blocks, applied })
    return { result: out }
  }

  out.reply = ruleReply({ intent, applied })
  return { result: out }
}

/** One model call. Failures are handed back to the graph as routing state. */
async function generateNode(state: GraphStateType): Promise<GraphUpdate> {
  const messages = [
    { role: 'system' as const, content: buildChatSystemPrompt(state.ctx) },
    ...state.history.slice(-HISTORY_LIMIT).map(toChatMessage),
    userMessage(state),
  ]
  try {
    const raw = await chatCompletion(state.settings, messages, {
      json: state.json,
      signal: state.signal ?? undefined,
    })
    return { raw, calls: state.calls + 1, error: null, failure: null, retry: false }
  } catch (err) {
    // Some local/proxy endpoints don't implement response_format=json_object:
    // drop structured output and let the edge take one more shot.
    return { calls: state.calls + 1, error: (err as Error).message, failure: err, json: false }
  }
}

/** Normalise a model reply; ask for a clean JSON object when parsing fails. */
function parseNode(state: GraphStateType): GraphUpdate {
  const raw = state.raw ?? ''
  let parsed: unknown
  try {
    parsed = extractJsonObject(raw)
  } catch {
    // Some models answer in prose; a bounded repair round beats discarding it.
    if (state.calls < MAX_CALLS) return { retry: true, feedback: jsonRetryNote() }
    return { retry: false, result: { intent: 'none', reply: raw.trim(), origin: 'endpoint' } }
  }
  return { retry: false, result: normalizeEnvelope(parsed, raw) }
}

/** Terminal node for transport failures that survived the retry policy. */
function failNode(state: GraphStateType): GraphUpdate {
  // Re-throw the original error so callers still see `name === 'AbortError'`.
  throw state.failure instanceof Error ? state.failure : new Error(state.error ?? t('ai.chat.empty'))
}

const assistantGraph = new StateGraph(GraphState)
  .addNode('offline', offlineNode)
  .addNode('generate', generateNode)
  .addNode('parse', parseNode)
  .addNode('fail', failNode)
  .addConditionalEdges(START, (state) => (state.mode === 'offline' ? 'offline' : 'generate'))
  .addConditionalEdges(
    'generate',
    (state) => {
      if (!state.error) return 'parse'
      // A cancelled request must not be retried.
      if (state.failure instanceof Error && state.failure.name === 'AbortError') return 'fail'
      return state.calls < MAX_JSON_ATTEMPTS ? 'generate' : 'fail'
    },
    { parse: 'parse', generate: 'generate', fail: 'fail' },
  )
  .addConditionalEdges('parse', (state) => (state.retry ? 'generate' : END), {
    generate: 'generate',
    [END]: END,
  })
  .addEdge('offline', END)
  .addEdge('fail', END)
  .compile()

/** Run one conversation turn through the graph and return its result. */
export async function runAssistant(input: AssistantGraphInput): Promise<AssistantResult> {
  const out = await assistantGraph.invoke({
    ...input,
    autofixError: input.autofixError ?? null,
    signal: input.signal ?? null,
    images: input.images ?? [],
  })
  if (!out.result) throw new Error(t('ai.chat.empty'))
  return out.result
}