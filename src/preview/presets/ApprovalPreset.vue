<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '../../i18n'

const steps = ['pp.approval.step1', 'pp.approval.step2', 'pp.approval.step3', 'pp.approval.step4']
const depts = ['rd', 'design', 'product', 'ops', 'finance']
const types = ['purchase', 'reimburse', 'leave', 'seal', 'other']
const currencies = ['CNY', 'USD', 'EUR']

const step = ref(0)
const submitted = ref(false)
const files = ref<{ name: string; size: string }[]>([])

const form = ref({
  applicant: '陈晓',
  dept: 'rd',
  type: 'purchase',
  reason: '',
  amount: '',
  currency: 'CNY',
  start: '',
  end: '',
  detail: '',
})

const currencySymbol = computed(() => ({ CNY: '¥', USD: '$', EUR: '€' } as Record<string, string>)[form.value.currency] ?? '')
const amountNumber = computed(() => Number(form.value.amount) || 0)

const canNext = computed(() => {
  if (step.value === 0) return !!form.value.dept && !!form.value.type && form.value.reason.trim().length > 0
  if (step.value === 1) return amountNumber.value > 0 && !!form.value.start && !!form.value.end
  return true
})

function next() {
  if (step.value < steps.length - 1 && canNext.value) step.value++
}
function prev() {
  if (step.value > 0) step.value--
}
function onFiles(e: Event) {
  const input = e.target as HTMLInputElement
  if (!input.files) return
  for (const f of Array.from(input.files)) {
    files.value.push({ name: f.name, size: (f.size / 1024).toFixed(1) + ' KB' })
  }
  input.value = ''
}
function removeFile(i: number) {
  files.value.splice(i, 1)
}
function submit() {
  submitted.value = true
}
function restart() {
  submitted.value = false
  step.value = 0
  files.value = []
}
</script>

<template>
  <div class="pp pp--full">
    <div class="pp-sub" style="margin-bottom: 6px">{{ t('pp.approval.breadcrumb') }}</div>
    <div class="pp-row pp-between" style="margin-bottom: 16px">
      <div>
        <h1 class="pp-title">{{ t('pp.approval.title') }}</h1>
        <p class="pp-sub">{{ t('pp.approval.subtitle') }}</p>
      </div>
      <span class="pp-badge pp-badge--muted">{{ t('pp.approval.no') }} AP-2024-0001</span>
    </div>

    <div class="pp-card">
      <div v-if="submitted" style="text-align: center; padding: 40px 10px">
        <div style="width: 64px; height: 64px; margin: 0 auto 16px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 30px; color: #fff; background: var(--app-success)">✓</div>
        <h2 style="font-size: 20px; margin: 0 0 8px">{{ t('pp.approval.success.title') }}</h2>
        <p class="pp-sub" style="margin-bottom: 6px">{{ t('pp.approval.success.desc') }}</p>
        <p class="pp-sub" style="margin-bottom: 20px">{{ t('pp.approval.success.id') }} AP-2024-0001</p>
        <div class="pp-row" style="justify-content: center; gap: 8px">
          <button class="pp-btn pp-btn--sm">{{ t('pp.approval.success.view') }}</button>
          <button class="pp-btn pp-btn--sm pp-btn--primary" @click="restart">{{ t('pp.approval.success.again') }}</button>
        </div>
      </div>

      <template v-else>
        <!-- step indicator -->
        <div class="pp-row" style="gap: 0; margin-bottom: 24px; flex-wrap: wrap">
          <template v-for="(s, i) in steps" :key="i">
            <div class="pp-row" style="gap: 8px">
              <div
                style="width: 28px; height: 28px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600"
                :style="i <= step ? 'background: var(--app-primary); color: var(--app-on-primary)' : 'background: var(--app-bg); color: var(--app-text-muted); border: 1px solid var(--app-border)'"
              >{{ i < step ? '✓' : i + 1 }}</div>
              <span :style="i <= step ? 'font-weight: 600' : 'color: var(--app-text-muted)'" style="font-size: 13px">{{ t(s) }}</span>
            </div>
            <div v-if="i < steps.length - 1" style="flex: 1; min-width: 16px; height: 2px; margin: 0 12px" :style="i < step ? 'background: var(--app-primary)' : 'background: var(--app-border)'" />
          </template>
        </div>

        <!-- step 1: basic info -->
        <div v-if="step === 0" class="pp-stack pp-fade-in" style="gap: 16px">
          <div class="pp-grid pp-grid--2">
            <div>
              <label class="pp-label">{{ t('pp.approval.field.applicant') }}</label>
              <input class="pp-input" :value="form.applicant" disabled />
            </div>
            <div>
              <label class="pp-label">{{ t('pp.approval.field.dept') }}</label>
              <select v-model="form.dept" class="pp-select" style="width: 100%; padding: 9px 11px">
                <option v-for="d in depts" :key="d" :value="d">{{ t('pp.approval.dept.' + d) }}</option>
              </select>
            </div>
          </div>
          <div>
            <label class="pp-label">{{ t('pp.approval.field.type') }}</label>
            <div class="pp-row pp-wrap" style="gap: 8px">
              <button
                v-for="ty in types"
                :key="ty"
                class="pp-chip"
                :class="{ active: form.type === ty }"
                @click="form.type = ty"
              >{{ t('pp.approval.type.' + ty) }}</button>
            </div>
          </div>
          <div>
            <label class="pp-label">{{ t('pp.approval.field.reason') }}</label>
            <textarea v-model="form.reason" class="pp-input" rows="4" :placeholder="t('pp.approval.field.reasonPh')" />
          </div>
        </div>

        <!-- step 2: details -->
        <div v-if="step === 1" class="pp-stack pp-fade-in" style="gap: 16px">
          <div class="pp-grid pp-grid--2">
            <div>
              <label class="pp-label">{{ t('pp.approval.field.amount') }}</label>
              <div class="pp-row" style="gap: 8px">
                <select v-model="form.currency" class="pp-select" style="width: 96px; padding: 9px 11px">
                  <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
                </select>
                <input v-model="form.amount" class="pp-input" type="number" min="0" :placeholder="t('pp.approval.field.amountPh')" />
              </div>
            </div>
            <div>
              <label class="pp-label">{{ t('pp.approval.field.period') }}</label>
              <div class="pp-row" style="gap: 8px">
                <input v-model="form.start" class="pp-input" type="date" />
                <span class="pp-sub">→</span>
                <input v-model="form.end" class="pp-input" type="date" />
              </div>
            </div>
          </div>
          <div>
            <label class="pp-label">{{ t('pp.approval.field.detail') }}</label>
            <textarea v-model="form.detail" class="pp-input" rows="4" :placeholder="t('pp.approval.field.detailPh')" />
          </div>
        </div>

        <!-- step 3: attachments -->
        <div v-if="step === 2" class="pp-stack pp-fade-in" style="gap: 16px">
          <label
            style="display: block; border: 1.5px dashed var(--app-border); border-radius: var(--app-radius-lg); padding: 32px; text-align: center; cursor: pointer; background: var(--app-surface-2)"
          >
            <div style="font-size: 28px; margin-bottom: 8px">📎</div>
            <div style="font-size: 14px; font-weight: 600">{{ t('pp.approval.upload.title') }}</div>
            <div class="pp-sub" style="margin-top: 4px">{{ t('pp.approval.upload.hint') }}</div>
            <input type="file" multiple style="display: none" @change="onFiles" />
          </label>

          <div v-if="files.length" class="pp-stack" style="gap: 8px">
            <div
              v-for="(f, i) in files"
              :key="i"
              class="pp-row pp-between"
              style="padding: 10px 12px; border: 1px solid var(--app-border); border-radius: var(--app-radius)"
            >
              <div class="pp-row" style="gap: 10px">
                <span style="font-size: 18px">📄</span>
                <div>
                  <div style="font-size: 13.5px">{{ f.name }}</div>
                  <div class="pp-cell-sub">{{ f.size }}</div>
                </div>
              </div>
              <button class="pp-action" @click="removeFile(i)">{{ t('pp.approval.upload.remove') }}</button>
            </div>
          </div>
          <p v-else class="pp-sub">{{ t('pp.approval.upload.empty') }}</p>
        </div>

        <!-- step 4: review -->
        <div v-if="step === 3" class="pp-stack pp-fade-in" style="gap: 16px">
          <div class="pp-card" style="background: var(--app-surface-2); box-shadow: none">
            <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.approval.review.title') }}</div>
            <div class="pp-grid pp-grid--2" style="gap: 12px">
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.applicant') }}</span><span>{{ form.applicant }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.dept') }}</span><span>{{ t('pp.approval.dept.' + form.dept) }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.type') }}</span><span>{{ t('pp.approval.type.' + form.type) }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.amount') }}</span><span>{{ currencySymbol }}{{ amountNumber.toLocaleString('en-US') }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.period') }}</span><span>{{ form.start || '—' }} → {{ form.end || '—' }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.files') }}</span><span>{{ files.length }}</span></div>
            </div>
            <div class="pp-divider" />
            <div style="font-size: 13px; line-height: 1.7">
              <div><b>{{ t('pp.approval.field.reason') }}</b>：{{ form.reason || '—' }}</div>
              <div style="margin-top: 6px"><b>{{ t('pp.approval.field.detail') }}</b>：{{ form.detail || '—' }}</div>
            </div>
          </div>
          <label class="pp-row" style="gap: 8px; font-size: 13px; cursor: pointer">
            <input type="checkbox" class="pp-check" checked />
            <span class="pp-sub">{{ t('pp.approval.review.agree') }}</span>
          </label>
        </div>

        <!-- footer actions -->
        <div class="pp-row pp-between" style="margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--app-border)">
          <button class="pp-btn pp-btn--sm" :disabled="step === 0" @click="prev">{{ t('pp.approval.prev') }}</button>
          <div class="pp-row" style="gap: 8px">
            <button class="pp-btn pp-btn--sm pp-btn--ghost">{{ t('pp.approval.draft') }}</button>
            <button v-if="step < 3" class="pp-btn pp-btn--sm pp-btn--primary" :disabled="!canNext" @click="next">{{ t('pp.approval.next') }}</button>
            <button v-else class="pp-btn pp-btn--sm pp-btn--primary" @click="submit">{{ t('pp.approval.submit') }}</button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>