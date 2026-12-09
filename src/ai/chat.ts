// Conversation orchestration for the studio's AI chat.
//
// One turn = one model call that may produce *both* kinds of output the product
// needs (REQUIREMENTS §5.4 + §5.6):
//   · a sparse IR patch   → adjusted theme   (sanitized by ai/sanitize)
//   · a static template   → generated page   (compiled by the sandbox)
// Without an endpoint the same contract is served deterministically, so the chat
// stays usable offline: nl-patch for themes, page-composer for pages.

import type { ControlDescriptor } from '../adapter/types'
import type { ThemeDoc } from '../core/ir'
import { expandDotted } from '../core/path'
import { chatCompletion, extractJsonObject, isConfigured, type AiSettings, type ChatMessage } from './openai'
import { controlLines } from './remote-patch'
import { nlToPatch } from './nl-patch'
import { composePage, componentCheatSheet } from './page-composer'
import { locale, t } from '../i18n'

export type ChatIntent = 'theme' | 'page' | 'both' | 'none'

export interface ChatAction {
  kind: ChatIntent
  origin: 'endpoint' | 'rule'
  applied?: string[]
  clamped?: string[]
  adjusted?: string[]
  rejected?: string[]
  pageId?: string
  pageTitle?: string
  blocks?: string[]
  error?: string
  /** Undo handle captured before the turn was applied. */
  snapshotId?: string
  /** No endpoint configured: the turn is a reminder, not a generated result. */
  unconfigured?: boolean
}

export interface ChatTurn {
  id: string
  role: 'user' | 'assistant'
  text: string
  at: number
  action?: ChatAction
  fixRound?: number
}

export interface ChatContext {
  framework: string
  frameworkLabel: string
  libraryVersion: string
  controls: ControlDescriptor[]
  doc: ThemeDoc
  page?: { title: string; source: string } | null
}

export interface AssistantResult {
  intent: ChatIntent
  reply: string
  patch?: Record<string, unknown>
  page?: { title: string; template: string; blocks?: string[] }
  error?: string
  origin: 'endpoint' | 'rule'
}

const HISTORY_LIMIT = 12

// ---------- prompt ----------

function themeSummary(doc: ThemeDoc): string {
  const bits: string[] = []
  if (doc.colors?.primary) bits.push(`primary=${doc.colors.primary}`)
  if (doc.colors?.neutral) bits.push(`neutral=${doc.colors.neutral}`)
  bits.push(`radius=${doc.radius?.base ?? 8}px`)
  bits.push(`shadow=${doc.shadow ?? 'md'}`)
  bits.push(`fontSize=${doc.typography?.fontSizeBase ?? 16}px`)
  return bits.join(', ')
}

const LAYOUT_RULES = [
  '根节点必须是 <div class="pp pp--full">（登录/居中页可用 <div class="pp pp--center">）。',
  '布局类：.pp-grid / .pp-grid--2|--3|--4、.pp-card、.pp-stack、.pp-row、.pp-between、.pp-wrap、.pp-mt、.pp-title、.pp-h2、.pp-sub、.pp-label、.pp-table、.pp-stat(+__label/__value/__delta)、.pp-badge(+--success/--warning/--danger/--muted)、.pp-avatar、.pp-bars + .pp-bar、.pp-divider、.pp-tabs + .pp-tab、.pp-chip、.pp-plan、.pp-checklist。',
  '颜色/圆角/阴影只能用 var(--app-primary|--app-surface|--app-surface-2|--app-bg|--app-border|--app-text|--app-text-muted|--app-radius|--app-radius-lg|--app-shadow|--app-success|--app-warning|--app-danger|--app-info)，不要写死十六进制。',
  '沙箱只为源码里出现过的 Tailwind 原子类生成 CSS，因此不要用原子类，只用上面的 .pp-* 与内联 style。',
  '数据必须内联：v-for 的数组写成字面量，如 v-for="r in [{ name: \'张三\', ok: true }]"，禁止引用外部变量或方法。',
  '禁止 <script>、import、require、fetch、事件处理里的副作用；交互只能来自组件自身状态。',
].join('\n')

export function buildChatSystemPrompt(ctx: ChatContext): string {
  const zh = locale.value === 'zh-CN'
  return [
    `你是 theme-preview Studio 的 UI 设计助手。当前框架：${ctx.frameworkLabel}（${ctx.libraryVersion}）。`,
    `当前主题：${themeSummary(ctx.doc)}。`,
    ctx.page?.source.trim()
      ? `当前「自定义」页已有一版：标题《${ctx.page.title}》，约 ${ctx.page.source.length} 字符（可整体替换或微调）。`
      : '当前「自定义」页为空。',
    '',
    '每次回复只输出一个 JSON 对象，不要 markdown 代码块，不要额外文字：',
    '{',
    '  "reply": "面向用户的简短说明（与用户同语言）",',
    '  "intent": "theme" | "page" | "both" | "none",',
    '  "patch": { 仅 intent 含 theme 时给出：稀疏 IR，键名用下面的点路径 },',
    '  "page": { "title": "页面名", "template": "Vue 模板字符串" }  // 仅 intent 含 page 时给出',
    '}',
    '',
    `主题可用字段（其余一律不要输出）：\n${controlLines(ctx.controls).join('\n')}`,
    '',
    `页面模板规则：\n${LAYOUT_RULES}`,
    '',
    `${ctx.frameworkLabel} 可用组件：`,
    componentCheatSheet(ctx.framework),
    '',
    '意图判断：用户描述界面/页面/区块（如“做一个订单列表页”）→ page；描述颜色/圆角/阴影/字号等主题 → theme；两者都要 → both；纯提问 → none（只给 reply，不要输出 patch/page）。',
    zh ? '请用中文回复 reply 字段。' : 'Write the reply field in English.',
  ].join('\n')
}

function toChatMessage(turn: ChatTurn): ChatMessage {
  if (turn.role === 'user') return { role: 'user', content: turn.text }
  const a = turn.action
  const state = a && a.kind !== 'none' ? `\n[上一轮已应用：intent=${a.kind}${a.pageTitle ? `, page=${a.pageTitle}` : ''}]` : ''
  return { role: 'assistant', content: `${turn.text}${state}` }
}

// ---------- shared helpers ----------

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

function normalizeEnvelope(obj: unknown, raw: string): AssistantResult {
  if (!obj || typeof obj !== 'object') {
    return { intent: 'none', reply: raw.trim() || t('ai.chat.empty'), origin: 'endpoint' }
  }
  const o = obj as Record<string, unknown>
  const pageObj = o.page && typeof o.page === 'object' ? (o.page as Record<string, unknown>) : undefined
  const template = typeof pageObj?.template === 'string' ? pageObj.template : typeof o.sfc === 'string' ? o.sfc : ''
  const patch = o.patch && typeof o.patch === 'object' ? (o.patch as Record<string, unknown>) : undefined
  const hasPage = !!template.trim()
  const hasTheme = !!patch && Object.keys(patch).length > 0

  let intent = String(o.intent ?? '') as ChatIntent
  if (!['theme', 'page', 'both', 'none'].includes(intent)) {
    intent = hasPage && hasTheme ? 'both' : hasPage ? 'page' : hasTheme ? 'theme' : 'none'
  }
  if (intent === 'none' && (hasPage || hasTheme)) intent = hasPage && hasTheme ? 'both' : hasPage ? 'page' : 'theme'

  // Nested { patch: {...}, page: {...} } wrapping, or a bare IR object.
  const themePatch = hasTheme ? expandDotted(patch as Record<string, unknown>) : barePatch(o)

  return {
    intent,
    reply: typeof o.reply === 'string' ? o.reply : typeof o.explanation === 'string' ? o.explanation : t('ai.chat.applied'),
    patch: themePatch,
    page: hasPage
      ? {
          title: typeof pageObj?.title === 'string' ? pageObj.title : typeof o.title === 'string' ? o.title : t('ai.chat.page'),
          template,
        }
      : undefined,
    origin: 'endpoint',
  }
}

/** IR group names a model may emit at the top level of a bare patch object. */
const IR_GROUPS = new Set([
  'colors',
  'radius',
  'shadow',
  'typography',
  'surface',
  'motion',
  'tokens',
  'border',
  'elevation',
  'density',
  'palettes',
  'components',
])

/** A reply that *is* the patch (`{"colors":{...}}`) instead of wrapping one. */
function barePatch(o: Record<string, unknown>): Record<string, unknown> | undefined {
  const keys = Object.keys(o).filter((k) => !['reply', 'intent', 'page', 'explanation', 'notes', 'summary'].includes(k))
  if (!keys.length || !keys.every((k) => IR_GROUPS.has(k))) return undefined
  return expandDotted(Object.fromEntries(keys.map((k) => [k, o[k]])))
}

// ---------- offline reply text ----------

function ruleReply(result: { intent: ChatIntent; applied?: string[]; blocks?: string[]; pageTitle?: string }): string {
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

// ---------- entry point ----------

/** No endpoint and no explicit opt-in: the chat must remind, not fabricate. */
export class UnconfiguredError extends Error {
  readonly unconfigured = true
  constructor() {
    super(t('ai.chat.unconfigured'))
    this.name = 'UnconfiguredError'
  }
}

export function isUnconfigured(err: unknown): boolean {
  return (err as { unconfigured?: boolean } | null)?.unconfigured === true
}

export async function askAssistant(
  settings: AiSettings,
  ctx: ChatContext,
  history: ChatTurn[],
  userText: string,
  opts: { signal?: AbortSignal; autofixError?: string; allowOffline?: boolean } = {},
): Promise<AssistantResult> {
  if (!isConfigured(settings) && !opts.allowOffline) throw new UnconfiguredError()

  if (isConfigured(settings)) {
    const messages: ChatMessage[] = [
      { role: 'system', content: buildChatSystemPrompt(ctx) },
      ...history.slice(-HISTORY_LIMIT).map(toChatMessage),
      {
        role: 'user',
        content: opts.autofixError
          ? `${userText}\n\n${t('ai.chat.autofix')}\n${opts.autofixError}`
          : userText,
      },
    ]
    const raw = await chatCompletion(settings, messages, { json: true, signal: opts.signal })
    let parsed: unknown
    try {
      parsed = extractJsonObject(raw)
    } catch {
      // Some models answer in prose; treat it as a plain reply with no action.
      return { intent: 'none', reply: raw.trim(), origin: 'endpoint' }
    }
    return normalizeEnvelope(parsed, raw)
  }

  // ---- explicit offline demo fallback (opt-in only) ----
  const intent = detectIntent(userText)
  const out: AssistantResult = { intent, reply: '', origin: 'rule' }
  const applied: string[] = []

  if (intent === 'theme' || intent === 'both') {
    const { patch, explanation } = nlToPatch(userText)
    out.patch = patch
    applied.push(...explanation.filter((e) => !e.includes('未识别')))
  }

  if (intent === 'page' || intent === 'both') {
    const page = composePage(ctx.framework, userText)
    out.page = { title: page.title, template: page.template, blocks: page.blocks }
    out.reply = ruleReply({ intent, pageTitle: page.title, blocks: page.blocks, applied })
    return out
  }

  out.reply = ruleReply({ intent, applied })
  return out
}
