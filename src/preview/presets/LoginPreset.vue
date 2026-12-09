<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '../../i18n'

const props = defineProps<{ animate?: boolean }>()

const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')
let timers: number[] = []

function stop() {
  timers.forEach((t) => clearTimeout(t))
  timers = []
}
function reset() {
  stop()
  email.value = ''
  password.value = ''
  error.value = ''
  busy.value = false
}
function schedule(fn: () => void, ms: number) {
  timers.push(window.setTimeout(fn, ms))
}
function simulate() {
  reset()
  const target = 'alex@acme.com'
  ;[...target].forEach((ch, i) => schedule(() => (email.value += ch), 80 * i))
  const t = target.length * 80
  schedule(() => (password.value = 'secret123'), t + 120)
  schedule(() => (busy.value = true), t + 600)
  schedule(() => {
    busy.value = false
    error.value = t('pp.login.errInvalid')
  }, t + 1500)
}
function submit() {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = t('pp.login.errFill')
    return
  }
  busy.value = true
  schedule(() => {
    busy.value = false
    error.value = t('pp.login.errInvalid')
  }, 1000)
}

onMounted(() => {
  if (props.animate !== false) simulate()
})
onBeforeUnmount(stop)
</script>

<template>
  <div class="pp pp--center">
    <div class="pp-auth">
      <aside class="pp-auth__brand">
        <div class="pp-row" style="gap: 10px">
          <div class="pp-avatar" style="background: rgba(255,255,255,.22); color: #fff">A</div>
          <strong>{{ t('pp.login.brand') }}</strong>
        </div>
        <h1>{{ t('pp.login.heroTitle') }}</h1>
        <p>{{ t('pp.login.heroSub') }}</p>
        <ul class="pp-checklist">
          <li>{{ t('pp.login.feat1') }}</li>
          <li>{{ t('pp.login.feat2') }}</li>
          <li>{{ t('pp.login.feat3') }}</li>
        </ul>
        <div class="pp-auth__quote">{{ t('pp.login.quote') }}<br />{{ t('pp.login.quoteBy') }}</div>
      </aside>

      <section class="pp-auth__form">
        <h2>{{ t('pp.login.welcome') }}</h2>
        <p class="pp-sub" style="margin: 0">{{ t('pp.login.welcomeSub') }}</p>

        <div class="pp-social">
          <button class="pp-btn">{{ t('pp.login.wechat') }}</button>
          <button class="pp-btn">{{ t('pp.login.google') }}</button>
        </div>
        <div class="pp-divider--text">{{ t('pp.login.orEmail') }}</div>

        <label>
          <span class="pp-label">{{ t('pp.login.email') }}</span>
          <input v-model="email" class="pp-input" :class="{ 'pp-input--error': !!error }" :placeholder="t('pp.login.emailPh')" />
        </label>
        <label>
          <span class="pp-label">{{ t('pp.login.password') }}</span>
          <input v-model="password" class="pp-input" :class="{ 'pp-input--error': !!error }" type="password" placeholder="••••••••" />
        </label>

        <div v-if="error" class="pp-error pp-fade-in">⚠ {{ error }}</div>

        <div class="pp-row pp-between">
          <label class="pp-sub" style="display: inline-flex; gap: 6px; align-items: center">
            <input type="checkbox" /> {{ t('pp.login.remember') }}
          </label>
          <a class="pp-sub" style="color: var(--app-primary)">{{ t('pp.login.forgot') }}</a>
        </div>

        <button class="pp-btn pp-btn--primary pp-btn--block" :disabled="busy" @click="submit">
          <span v-if="busy" class="pp-spinner" /> {{ busy ? t('pp.login.submitting') : t('pp.login.submit') }}
        </button>

        <div class="pp-sub" style="text-align: center; margin-top: 2px">
          {{ t('pp.login.noAccount') }}<a style="color: var(--app-primary)">{{ t('pp.login.register') }}</a>
        </div>
      </section>
    </div>
  </div>
</template>