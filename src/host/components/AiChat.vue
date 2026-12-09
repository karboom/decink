<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { getAdapter } from '../../adapter'
import { sanitizePatch } from '../../ai/sanitize'
import { askAssistant, isUnconfigured, type ChatAction, type ChatContext, type ChatTurn } from '../../ai/chat'
import { isConfigured } from '../../ai/openai'
import { CUSTOM_ID } from '../../preview/presets/meta'
import { aiSettings } from '../ai-settings'
import {
  activeChat,
  applyPatch,
  appendChat,
  clearChat,
  clearPage,
  restoreSnapshot,
  setPage,
  setRulesFallback,
  state,
  takeSnapshot,
  updateChat,
} from '../store'
import { t, tPreset } from '../../i18n'
import Icon from './Icon.vue'

let seq = 0
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${(seq++).toString(36)}`

const adapter = computed(() => getAdapter(state.framework))
const controls = computed(() => adapter.value.capabilities.controls)
const turns = computed<ChatTurn[]>(() => activeChat.value)
const online = computed(() => isConfigured(aiSettings))
/** No endpoint → the chat reminds instead of fabricating a mock answer. The
 *  deterministic rule engine stays available, but only once opted into. */
const rulesOn = computed(() => state.rulesFallback)
const canRun = computed(() => online.value || rulesOn.value)

const draft = ref('')
const running = ref(false)
const expanded = ref<Record<string, boolean>>({})
const streamEl = ref<HTMLElement | null>(null)
let controller: AbortController | null = null

const SUGGESTIONS = ['ai.chat.sug1', 'ai.chat.sug2', 'ai.chat.sug3', 'ai.chat.sug4']

function lastWhere<T>(list: T[], pred: (item: T) => boolean): T | undefined {
  for (let i = list.length - 1; i >= 0; i--) if (pred(list[i])) return list[i]
  return undefined
}

function lastWhereIndex<T>(list: T[], pred: (item: T) => boolean): number {
  for (let i = list.length - 1; i >= 0; i--) if (pred(list[i])) return i
  return -1
}

function leafPaths(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object') return prefix ? [prefix] : []
  const out: string[] = []
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) out.push(...leafPaths(v, path))
    else out.push(path)
  }
  return out
}

function context(): ChatContext {
  return {
    framework: state.framework ?? 'nuxtui',
    frameworkLabel: adapter.value.capabilities.label,
    libraryVersion: adapter.value.capabilities.libraryVersion,
    controls: controls.value,
    doc: state.doc,
    page: activePageForPrompt(),
  }
}

function activePageForPrompt() {
  const p = state.framework ? state.pages[state.framework] : null
  return p?.source.trim() ? { title: p.title, source: p.source } : null
}

function scrollBottom() {
  nextTick(() => {
    if (streamEl.value) streamEl.value.scrollTop = streamEl.value.scrollHeight
  })
}

/** Apply whatever the assistant produced: theme patch, page template, or both. */
function applyResult(res: Awaited<ReturnType<typeof askAssistant>>, snapshotId: string): ChatAction {
  const action: ChatAction = { kind: res.intent, origin: res.origin, snapshotId }

  if (res.patch && Object.keys(res.patch).length) {
    const result = sanitizePatch(res.patch, controls.value)
    applyPatch(result.doc)
    action.applied = leafPaths(result.doc).filter((k) => k !== 'version')
    action.clamped = result.clamped
    action.adjusted = result.adjusted
    action.rejected = result.rejected
  }

  if (res.page?.template.trim()) {
    const page = setPage({
      title: res.page.title,
      source: res.page.template,
      origin: res.origin,
      blocks: res.page.blocks,
    })
    action.pageId = page?.pageId
    action.pageTitle = page?.title
    action.blocks = page?.blocks
    state.preset = CUSTOM_ID
  }

  return action
}

async function send(preset?: string) {
  const text = (preset ?? draft.value).trim()
  if (!text || running.value || !state.framework) return

  appendChat({ id: uid('u'), role: 'user', text, at: Date.now() })
  draft.value = ''

  // Unconfigured: remind the user, and offer both ways out. Never mock a result.
  if (!canRun.value) {
    appendChat({
      id: uid('a'),
      role: 'assistant',
      text: t('ai.chat.unconfigured'),
      at: Date.now(),
      action: { kind: 'none', origin: 'endpoint', unconfigured: true },
    })
    scrollBottom()
    return
  }

  const history = turns.value.slice(0, -1)
  const snapshotId = takeSnapshot()
  const replyId = uid('a')
  appendChat({ id: replyId, role: 'assistant', text: '', at: Date.now() })
  running.value = true
  scrollBottom()

  controller = new AbortController()
  try {
    const res = await askAssistant(aiSettings, context(), history, text, {
      signal: controller.signal,
      allowOffline: rulesOn.value,
    })
    const action = applyResult(res, snapshotId)
    updateChat(replyId, { text: res.reply || t('ai.chat.applied'), action, at: Date.now() })
  } catch (err) {
    if (isUnconfigured(err)) {
      updateChat(replyId, {
        text: t('ai.chat.unconfigured'),
        action: { kind: 'none', origin: 'endpoint', unconfigured: true },
        at: Date.now(),
      })
    } else {
      const aborted = (err as Error)?.name === 'AbortError'
      updateChat(replyId, {
        text: aborted ? t('ai.chat.stopped') : `${t('ai.err')}${(err as Error).message}`,
        action: aborted ? undefined : { kind: 'none', origin: online.value ? 'endpoint' : 'rule' },
        at: Date.now(),
      })
    }
  } finally {
    running.value = false
    controller = null
    scrollBottom()
  }
}

function stop() {
  controller?.abort()
}

/** Sandbox reported a compile error: feed it back for one or two repair rounds. */
watch(
  () => state.compileError,
  (fault) => {
    if (!fault || !fault.pageId) return
    const index = lastWhereIndex(turns.value, (m) => m.action?.pageId === fault.pageId)
    if (index < 0) return
    const owner = turns.value[index]
    const round = owner.fixRound ?? 0
    if (owner.action?.origin === 'endpoint' && round < 2 && !running.value) {
      updateChat(owner.id, { fixRound: round + 1, text: t('ai.chat.autofix', { n: round + 1 }) })
      void autoFix(index, fault.message)
      return
    }
    updateChat(owner.id, { action: { ...owner.action, error: fault.message } })
  },
)

async function autoFix(index: number, message: string) {
  const owner = turns.value[index]
  if (!owner) return
  const prompt = lastWhere(turns.value.slice(0, index), (m) => m.role === 'user')
  running.value = true
  try {
    const res = await askAssistant(aiSettings, context(), turns.value.slice(0, index), prompt?.text ?? '', {
      autofixError: message,
    })
    const action = applyResult(res, owner.action?.snapshotId ?? takeSnapshot())
    updateChat(owner.id, { text: res.reply || t('ai.chat.applied'), action, at: Date.now() })
  } catch (err) {
    updateChat(owner.id, {
      text: `${t('ai.chat.autofixFailed')}\n${(err as Error).message}`,
      action: { ...owner.action, error: message },
      at: Date.now(),
    })
  } finally {
    running.value = false
    scrollBottom()
  }
}

function undo(action: ChatAction) {
  if (action.snapshotId) restoreSnapshot(action.snapshotId)
}

/** Only the newest empty assistant turn shows the typing indicator. */
const lastId = computed(() => turns.value[turns.value.length - 1]?.id)

// A reply interrupted by a reload leaves an empty bubble; drop it.
onMounted(() => {
  const list = state.framework ? state.chats[state.framework] : undefined
  const last = list?.[list.length - 1]
  if (last && last.role === 'assistant' && !last.text.trim() && !last.action) list.pop()
})

function cardIcon(a: ChatAction): string {
  if (a.unconfigured) return 'key'
  return a.kind === 'page' ? 'wand' : a.kind === 'theme' ? 'sliders' : 'sparkles'
}

function cardTitle(a: ChatAction): string {
  if (a.unconfigured) return t('ai.chat.cardUnconfigured')
  return t(a.kind === 'page' ? 'ai.chat.actPage' : a.kind === 'theme' ? 'ai.chat.actTheme' : 'ai.chat.actBoth')
}

function cardSrc(a: ChatAction): string {
  return t(a.unconfigured ? 'ai.chat.cardNone' : a.origin === 'endpoint' ? 'ai.src.endpoint' : 'ai.src.rule')
}

function toggleSource(id: string) {
  expanded.value = { ...expanded.value, [id]: !expanded.value[id] }
}

function sourceFor(action: ChatAction): string | null {
  const current = state.framework ? state.pages[state.framework] : null
  if (!current) return null
  if (action.pageId && current.pageId !== action.pageId) return null
  return current.source
}

function openSettings() {
  state.settingsOpen = true
}

watch(() => [state.framework, turns.value.length], scrollBottom)
onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <div class="chat">
    <div class="panel__head">
      <strong>{{ t('ai.chat.title') }}</strong>
      <div class="chat__tools">
        <span class="support" :class="online ? 'support--ok' : 'support--approx'">
          {{ online ? t('ai.badge.endpoint') : t('ai.badge.rule') }}
        </span>
        <button
          class="icon-btn icon-btn--sm"
          :title="t('ai.chat.clear')"
          :aria-label="t('ai.chat.clear')"
          :disabled="!turns.length"
          @click="clearChat()"
        >
          <Icon name="trash" :size="14" />
        </button>
      </div>
    </div>

    <div v-if="!online" class="chat__alert" :class="{ 'chat__alert--rule': rulesOn }">
      <span class="chat__alert-icon"><Icon :name="rulesOn ? 'rules' : 'key'" :size="14" /></span>
      <div class="chat__alert-body">
        <strong>{{ t(rulesOn ? 'ai.chat.rulesOnTitle' : 'ai.chat.notConfigured') }}</strong>
        <p>{{ t(rulesOn ? 'ai.chat.rulesOnHint' : 'ai.chat.unconfiguredHint') }}</p>
        <div class="chat__alert-actions">
          <button class="mini-btn" @click="openSettings">{{ t('ai.chat.openSettings') }}</button>
          <button class="link-btn" @click="setRulesFallback(!rulesOn)">
            {{ t(rulesOn ? 'ai.chat.rulesDisable' : 'ai.chat.rulesEnable') }}
          </button>
        </div>
      </div>
    </div>
    <p v-else class="chat__hint">{{ t('ai.chat.hint.endpoint', { model: aiSettings.model }) }}</p>

    <div ref="streamEl" class="chat__stream">
      <div v-if="!turns.length" class="chat__intro">
        <span class="chat__intro-mark"><Icon :name="canRun ? 'wand' : 'key'" :size="16" /></span>
        <p>{{ t(canRun ? 'ai.chat.intro' : 'ai.chat.introOffline') }}</p>
        <div class="chat__chips">
          <button v-for="k in SUGGESTIONS" :key="k" class="chat__chip" @click="send(t(k))">{{ t(k) }}</button>
        </div>
      </div>

      <div v-for="m in turns" :key="m.id" class="msg" :class="m.role === 'user' ? 'msg--user' : 'msg--bot'">
        <div class="msg__bubble">
          <span class="msg__text">{{ m.text }}</span>

          <div v-if="m.role === 'assistant' && !m.text && running && m.id === lastId" class="msg__dots" :aria-label="t('ai.chat.thinking')">
            <span /><span /><span />
          </div>

          <div v-if="m.action && (m.action.kind !== 'none' || m.action.unconfigured)" class="msg__card">
            <div class="msg__card-head">
              <Icon :name="cardIcon(m.action)" :size="13" />
              <span>{{ cardTitle(m.action) }}</span>
              <span class="msg__src">{{ cardSrc(m.action) }}</span>
            </div>

            <dl v-if="m.action.applied?.length || m.action.clamped?.length || m.action.adjusted?.length || m.action.rejected?.length" class="msg__rows">
              <div v-if="m.action.applied?.length">
                <dt>{{ t('ai.applied') }}</dt>
                <dd>{{ m.action.applied.join('；') }}</dd>
              </div>
              <div v-if="m.action.clamped?.length" class="warn">
                <dt>{{ t('ai.clamped') }}</dt>
                <dd>{{ m.action.clamped.join('；') }}</dd>
              </div>
              <div v-if="m.action.adjusted?.length" class="warn">
                <dt>{{ t('ai.adjusted') }}</dt>
                <dd>{{ m.action.adjusted.join('；') }}</dd>
              </div>
              <div v-if="m.action.rejected?.length" class="err">
                <dt>{{ t('ai.rejected') }}</dt>
                <dd>{{ m.action.rejected.join('；') }}</dd>
              </div>
            </dl>

            <div v-if="m.action.blocks?.length" class="msg__blocks">
              <span v-for="b in m.action.blocks" :key="b" class="msg__block">{{ b }}</span>
            </div>

            <p v-if="m.action.error" class="err msg__err">
              <b>{{ t('ai.chat.compileErr') }}</b>{{ m.action.error }}
            </p>

            <div v-if="m.action.unconfigured" class="msg__actions">
              <button class="link-btn" @click="openSettings">{{ t('ai.chat.openSettings') }}</button>
              <button v-if="!rulesOn" class="link-btn" @click="setRulesFallback(true)">
                {{ t('ai.chat.rulesEnable') }}
              </button>
            </div>
            <div v-else class="msg__actions">
              <button v-if="m.action.pageId" class="link-btn" @click="state.preset = CUSTOM_ID">
                {{ t('ai.chat.openPage') }}
              </button>
              <button
                v-if="m.action.pageId && sourceFor(m.action)"
                class="link-btn"
                @click="toggleSource(m.id)"
              >
                {{ expanded[m.id] ? t('ai.chat.hideSource') : t('ai.chat.viewSource') }}
              </button>
              <button v-if="m.action.pageId && !sourceFor(m.action) && m.action.kind !== 'theme'" class="link-btn" disabled>
                {{ t('ai.chat.staleSource') }}
              </button>
              <button v-if="m.action.pageId" class="link-btn" @click="clearPage()">{{ t('ai.chat.clearPage') }}</button>
              <button class="link-btn" @click="undo(m.action)">{{ t('ai.chat.undo') }}</button>
            </div>

            <pre v-if="expanded[m.id] && sourceFor(m.action)" class="msg__code">{{ sourceFor(m.action) }}</pre>
          </div>
        </div>
      </div>
    </div>

    <div class="chat__composer">
      <textarea
        v-model="draft"
        class="ai__input chat__input"
        rows="2"
        :placeholder="t('ai.chat.placeholder')"
        @keydown.enter.exact.prevent="send()"
      />
      <div class="chat__row">
        <span class="chat__meta">
          {{ tPreset(state.preset, state.preset) }} · {{ adapter.capabilities.label }}
        </span>
        <div class="chat__btns">
          <button v-if="running" class="mini-btn" @click="stop">{{ t('ai.chat.stop') }}</button>
          <button class="primary-btn" :disabled="!draft.trim() || running" @click="send()">
            <Icon name="send" :size="13" />
            {{ running ? t('ai.generating') : t('ai.chat.send') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
