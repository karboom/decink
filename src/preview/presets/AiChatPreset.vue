<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '../../i18n'

const props = defineProps<{ animate?: boolean }>()

interface Msg {
  role: 'user' | 'assistant'
  text?: string
  key?: string
  code?: string
}

const messages = ref<Msg[]>([
  { role: 'assistant', key: 'pp.chat.m1' },
  { role: 'user', key: 'pp.chat.m2' },
  {
    role: 'assistant',
    key: 'pp.chat.m3',
    code: '--ui-primary: hsl(217 91% 60%);\n--ui-radius: 14px;',
  },
])
const input = ref('')
const pending = ref(false)
const bodyRef = ref<HTMLElement | null>(null)
let timers: number[] = []

const convs = [
  { key: 'pp.chat.c1', timeKey: 'pp.chat.t1', active: true },
  { key: 'pp.chat.c2', timeKey: 'pp.chat.t2' },
  { key: 'pp.chat.c3', timeKey: 'pp.chat.t3' },
  { key: 'pp.chat.c4', timeKey: 'pp.chat.t4' },
]
const samples = ['pp.chat.s1', 'pp.chat.s2', 'pp.chat.s3']

const replies = ['pp.chat.r1', 'pp.chat.r2', 'pp.chat.r3']

function schedule(fn: () => void, ms: number) {
  timers.push(window.setTimeout(fn, ms))
}
function scrollBottom() {
  nextTick(() => {
    if (bodyRef.value) bodyRef.value.scrollTop = bodyRef.value.scrollHeight
  })
}
function send(text?: string) {
  const content = (text ?? input.value).trim()
  if (!content || pending.value) return
  messages.value.push({ role: 'user', text: content })
  input.value = ''
  pending.value = true
  scrollBottom()
  schedule(() => {
    messages.value.push({ role: 'assistant', key: replies[messages.value.length % replies.length] })
    pending.value = false
    scrollBottom()
  }, props.animate === false ? 0 : 1100)
}

onMounted(() => {
  if (props.animate !== false) schedule(() => send(t('pp.chat.auto')), 700)
})
onBeforeUnmount(() => timers.forEach((t) => clearTimeout(t)))
</script>

<template>
  <div class="pp pp--chat">
    <div class="pp-chat-shell">
      <aside class="pp-chat-side">
        <button class="pp-btn pp-btn--primary pp-btn--sm" style="margin-bottom: 8px">+ {{ t('pp.chat.new') }}</button>
        <div
          v-for="c in convs"
          :key="c.key"
          class="pp-conv"
          :class="{ active: c.active }"
        >
          <span>{{ t(c.key) }}</span>
          <span>{{ t(c.timeKey) }}</span>
        </div>
      </aside>

      <div class="pp-chat-main">
        <div class="pp-row pp-between" style="border-bottom: 1px solid var(--app-border); padding-bottom: 12px; margin-bottom: 12px">
          <div class="pp-row" style="gap: 10px">
            <div class="pp-avatar">AI</div>
            <div>
              <div class="pp-h2">{{ t('pp.chat.title') }}</div>
              <div class="pp-sub">{{ t('pp.chat.status') }}</div>
            </div>
          </div>
          <div class="pp-row" style="gap: 8px">
            <span class="pp-badge pp-badge--success">{{ t('pp.chat.connected') }}</span>
            <button class="pp-btn pp-btn--sm">{{ t('pp.chat.clear') }}</button>
          </div>
        </div>

        <div ref="bodyRef" class="pp-chat__body" style="height: auto; flex: 1; min-height: 0; overflow-y: auto">
          <div v-for="(m, i) in messages" :key="i" class="pp-msg pp-fade-in" :class="{ 'pp-msg--user': m.role === 'user' }">
            <div v-if="m.role === 'assistant'" class="pp-avatar">AI</div>
            <div>
              <div class="pp-bubble">
                {{ m.key ? t(m.key) : m.text }}
                <pre v-if="m.code" class="pp-code" style="margin: 8px 0 0">{{ m.code }}</pre>
              </div>
              <div v-if="m.role === 'assistant'" class="pp-row" style="gap: 12px; margin-top: 6px; font-size: 12px; color: var(--app-text-muted)">
                <span style="cursor: pointer">{{ t('pp.chat.copy') }}</span>
                <span style="cursor: pointer">{{ t('pp.chat.regen') }}</span>
              </div>
            </div>
          </div>
          <div v-if="pending" class="pp-msg pp-fade-in">
            <div class="pp-avatar">AI</div>
            <div class="pp-bubble"><span class="pp-typing"><span /><span /><span /></span></div>
          </div>
        </div>

        <div class="pp-row pp-wrap" style="gap: 6px; margin-top: 10px">
          <button v-for="s in samples" :key="s" class="pp-btn pp-btn--sm pp-btn--ghost" style="border: 1px solid var(--app-border)" @click="send(t(s))">{{ t(s) }}</button>
        </div>

        <div class="pp-chat__input">
          <input v-model="input" class="pp-input" :placeholder="t('pp.chat.inputPh')" @keyup.enter="send()" />
          <button class="pp-btn pp-btn--primary" :disabled="pending || !input.trim()" @click="send()">
            <span v-if="pending" class="pp-spinner" /> {{ t('pp.chat.send') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>