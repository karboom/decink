import { computed, reactive, watch } from 'vue'
import { defaultDoc, resolveDoc, sparseOf, mergePatch, type ThemeDoc } from '../core/ir'
import { setPath } from '../core/path'
import { newPageId, type PagePayload } from '../core/protocol'
import type { ChatAction, ChatTurn } from '../ai/chat'
import { STORAGE_PREFIX, migrateLegacyStorage } from '../storage'
import { adapterList } from '../adapter'

export type { ChatAction, ChatTurn }

migrateLegacyStorage()

const STORAGE_KEY = `${STORAGE_PREFIX}v1`

function loadSparse(): ThemeDoc {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { version: 1 }
    const parsed = JSON.parse(raw)
    return parsed && parsed.version === 1 ? (parsed as ThemeDoc) : { version: 1 }
  } catch {
    return { version: 1 }
  }
}

/** A generated page: static template for one framework, stored in the browser. */
export interface GeneratedPage {
  framework: string
  title: string
  source: string
  pageId: string
  updatedAt: number
  /** Who produced it: LLM endpoint or the offline rule composer. */
  origin: 'endpoint' | 'rule'
  /** Block ids the composer used (shown in the chat card). */
  blocks?: string[]
}

/** Reversible point for「撤销」in the chat cards. */
export interface Snapshot {
  id: string
  doc: ThemeDoc
  page: GeneratedPage | null
}

export interface StudioState {
  framework: string | null
  doc: ThemeDoc
  dark: boolean
  preset: string
  animate: boolean
  /** Bumped to re-mount the current page so its demo scripts replay. */
  replay: number
  /** Generated pages are per framework (REQUIREMENTS §5.6). */
  pages: Record<string, GeneratedPage | null>
  /** One conversation per framework so context never crosses adapters. */
  chats: Record<string, ChatTurn[]>
  /** Last compile feedback from the sandbox, matched by pageId. */
  compileError: { pageId: string; message: string; seq: number } | null
  /**
   * The offline rule engine never fabricates a design on its own: without an
   * endpoint the chat asks you to configure one. This switch is the explicit
   * opt-in for the deterministic demo fallback (keyboards, block composer).
   */
  rulesFallback: boolean
  /** The chat needs to be able to open the settings dialog. */
  settingsOpen: boolean
}

/** Pages and chats are isolated per adapter; the list follows the registry. */
const FRAMEWORKS = adapterList.map((a) => a.id)

function loadPage(fw: string): GeneratedPage | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}.page.${fw}`)
    if (!raw) return null
    const p = JSON.parse(raw) as GeneratedPage
    return p && typeof p.source === 'string' ? p : null
  } catch {
    return null
  }
}

function loadChat(fw: string): ChatTurn[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}.chat.${fw}`)
    if (!raw) return []
    const list = JSON.parse(raw) as ChatTurn[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/** Start in a working framework: a stale id from a removed adapter falls back. */
function initialFramework(): string {
  const saved = localStorage.getItem(`${STORAGE_KEY}.framework`)
  return saved && FRAMEWORKS.includes(saved) ? saved : (FRAMEWORKS[0] ?? 'nuxtui')
}

export const state = reactive<StudioState>({
  framework: initialFramework(),
  doc: resolveDoc(loadSparse()),
  dark: false,
  preset: localStorage.getItem(`${STORAGE_KEY}.preset`) || 'gallery',
  animate: localStorage.getItem(`${STORAGE_KEY}.animate`) !== 'false',
  replay: 0,
  pages: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, loadPage(fw)])),
  chats: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, loadChat(fw)])),
  compileError: null,
  rulesFallback: localStorage.getItem(`${STORAGE_KEY}.rules`) === 'true',
  settingsOpen: false,
})

// A stored view may belong to a framework that never ported it (React sandboxes
// start with the wall only); fall back to the wall instead of a blank stage.
{
  const supported = adapterList.find((a) => a.id === state.framework)?.capabilities.presets
  if (supported && !supported.includes(state.preset)) state.preset = 'gallery'
}

/** Opt in/out of the offline rule engine (persisted; default off). */
export function setRulesFallback(on: boolean) {
  state.rulesFallback = on
  localStorage.setItem(`${STORAGE_KEY}.rules`, String(on))
}

/** Undo points are session-scoped: they reference in-memory IR copies. */
const snapshots = new Map<string, Snapshot>()

function snapId(): string {
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function takeSnapshot(): string {
  const id = snapId()
  const current = state.framework ? (state.pages[state.framework] ?? null) : null
  snapshots.set(id, {
    id,
    // Copy out of the reactive proxies: a Proxy cannot be structured-cloned, and
    // keeping a reference would let later edits leak into the snapshot.
    doc: JSON.parse(JSON.stringify(state.doc)) as ThemeDoc,
    page: current ? { ...current, blocks: current.blocks ? [...current.blocks] : undefined } : null,
  })
  if (snapshots.size > 40) {
    const oldest = snapshots.keys().next().value
    if (oldest) snapshots.delete(oldest)
  }
  return id
}

export function restoreSnapshot(id: string): boolean {
  const snap = snapshots.get(id)
  if (!snap || !state.framework) return false
  // Hand over a fresh copy: assigning the snapshot object itself would let the
  // reactive proxy write through into the stored snapshot.
  state.doc = JSON.parse(JSON.stringify(snap.doc)) as ThemeDoc
  state.pages[state.framework] = snap.page ? { ...snap.page } : null
  return true
}

export const activePage = computed<GeneratedPage | null>(() =>
  state.framework ? (state.pages[state.framework] ?? null) : null,
)

export const activeChat = computed<ChatTurn[]>(() =>
  state.framework ? (state.chats[state.framework] ?? []) : [],
)

/** What the sandbox renders for「自定义」. */
export const pagePayload = computed<PagePayload>(() => {
  const p = activePage.value
  return {
    title: p?.title ?? '',
    sfc: p?.source ?? '',
    pageId: p?.pageId ?? '',
    framework: state.framework ?? undefined,
  }
})

export function replayAnimations() {
  if (!state.animate) return
  state.replay++
}

export function selectFramework(id: string) {
  state.framework = id
  localStorage.setItem(`${STORAGE_KEY}.framework`, id)
  if (!(id in state.pages)) state.pages[id] = loadPage(id)
  if (!(id in state.chats)) state.chats[id] = loadChat(id)

  // A sandbox that has not ported every view must not open on a blank tab.
  const supported = adapterList.find((a) => a.id === id)?.capabilities.presets
  if (supported && !supported.includes(state.preset)) state.preset = 'gallery'
}

export function setControl(key: string, value: unknown) {
  state.doc = setPath(state.doc as unknown as Record<string, unknown>, key, value) as unknown as ThemeDoc
}

export function applyPatch(patch: ThemeDoc) {
  state.doc = mergePatch(state.doc, patch)
}

/**
 * Apply a design-language preset. Unlike `applyPatch` this replaces the doc
 * instead of layering onto it: a preset declares a whole language (seeds,
 * stroke, elevation, density, type), so leftovers from the previous preset
 * would muddy it. Undo is available through the chat snapshots.
 */
export function applyPreset(patch: ThemeDoc) {
  state.doc = resolveDoc(patch)
}

export function resetDoc() {
  state.doc = structuredClone(defaultDoc)
}

export function sparse(): ThemeDoc {
  return sparseOf(state.doc)
}

export function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sparse()))
}

/** Store (or replace) the generated page for the active framework. */
export function setPage(next: { title?: string; source: string; origin?: 'endpoint' | 'rule'; blocks?: string[] }): GeneratedPage | null {
  if (!state.framework) return null
  const page: GeneratedPage = {
    framework: state.framework,
    title: next.title?.trim() || '自定义页面',
    source: next.source,
    pageId: newPageId(),
    updatedAt: Date.now(),
    origin: next.origin ?? 'rule',
    blocks: next.blocks,
  }
  state.pages[state.framework] = page
  return page
}

export function clearPage() {
  if (!state.framework) return
  state.pages[state.framework] = null
}

/** True once a template exists for the framework currently on screen. */
export function hasPage(framework = state.framework): boolean {
  return !!framework && !!state.pages[framework]?.source.trim()
}

const CHAT_LIMIT = 60

export function appendChat(turn: ChatTurn) {
  if (!state.framework) return
  const list = state.chats[state.framework] ?? (state.chats[state.framework] = [])
  list.push(turn)
  if (list.length > CHAT_LIMIT) list.splice(0, list.length - CHAT_LIMIT)
}

export function updateChat(id: string, patch: Partial<ChatTurn>) {
  const list = state.framework ? state.chats[state.framework] : undefined
  const at = list?.findIndex((m) => m.id === id) ?? -1
  if (list && at >= 0) list[at] = { ...list[at], ...patch }
}

export function clearChat() {
  if (!state.framework) return
  state.chats[state.framework] = []
}

/** The sandbox reports template compile results back through this. */
export function reportCompileResult(pageId: string, message?: string) {
  if (message) {
    state.compileError = { pageId, message, seq: (state.compileError?.seq ?? 0) + 1 }
  } else if (state.compileError?.pageId === pageId) {
    state.compileError = null
  }
}

watch(
  () => state.doc,
  () => persist(),
  { deep: true },
)

watch(
  () => [state.preset, state.animate],
  () => {
    localStorage.setItem(`${STORAGE_KEY}.preset`, state.preset)
    localStorage.setItem(`${STORAGE_KEY}.animate`, String(state.animate))
  },
)

watch(
  () => state.pages,
  () => {
    for (const [fw, page] of Object.entries(state.pages)) {
      const key = `${STORAGE_KEY}.page.${fw}`
      if (page?.source.trim()) localStorage.setItem(key, JSON.stringify(page))
      else localStorage.removeItem(key)
    }
  },
  { deep: true },
)

/** Replace image bytes with a text marker: transcript survives, quota does too. */
function withoutImages(turn: ChatTurn): ChatTurn {
  if (!turn.images?.length) return turn
  const { images, ...rest } = turn
  return { ...rest, text: `${turn.text}${turn.text ? '\n' : ''}[参考图 ×${images.length}]` }
}

/** Persist one transcript; images are dropped from older turns before giving up. */
function saveChat(key: string, turns: ChatTurn[]) {
  if (!turns.length) {
    localStorage.removeItem(key)
    return
  }
  try {
    localStorage.setItem(key, JSON.stringify(turns))
    return
  } catch {
    /* quota exceeded — try leaner copies below */
  }
  const newest = turns[turns.length - 1]
  const lean = turns.map((t) => (t === newest ? t : withoutImages(t)))
  try {
    localStorage.setItem(key, JSON.stringify(lean))
  } catch {
    try {
      localStorage.setItem(key, JSON.stringify(turns.map(withoutImages)))
    } catch {
      /* storage full for other reasons: keep the in-memory chat intact */
    }
  }
}

watch(
  () => state.chats,
  () => {
    for (const [fw, turns] of Object.entries(state.chats)) {
      saveChat(`${STORAGE_KEY}.chat.${fw}`, turns)
    }
  },
  { deep: true },
)
