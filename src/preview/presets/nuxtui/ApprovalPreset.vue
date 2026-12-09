<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '../../../i18n'

const step = ref(0)
const submitted = ref(false)
const files = ref<File[]>([])

const depts = ['rd', 'design', 'product', 'ops', 'finance']
const types = ['purchase', 'reimburse', 'leave', 'seal', 'other']
const currencies = ['CNY', 'USD', 'EUR']

const stepItems = computed(() =>
  ['pp.approval.step1', 'pp.approval.step2', 'pp.approval.step3', 'pp.approval.step4'].map((k, i) => ({ value: i, title: t(k) })),
)
const deptItems = computed(() => depts.map((d) => ({ label: t('pp.approval.dept.' + d), value: d })))
const currencyItems = computed(() => currencies.map((c) => ({ label: c, value: c })))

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
const agree = ref(true)

const currencySymbol = computed(() => ({ CNY: '¥', USD: '$', EUR: '€' } as Record<string, string>)[form.value.currency] ?? '')
const amountNumber = computed(() => Number(form.value.amount) || 0)
const canNext = computed(() => {
  if (step.value === 0) return !!form.value.dept && !!form.value.type && form.value.reason.trim().length > 0
  if (step.value === 1) return amountNumber.value > 0 && !!form.value.start && !!form.value.end
  return true
})

function next() {
  if (step.value < 3 && canNext.value) step.value++
}
function prev() {
  if (step.value > 0) step.value--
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
      <UBadge color="neutral" variant="subtle">{{ t('pp.approval.no') }} AP-2024-0001</UBadge>
    </div>

    <UCard>
      <div v-if="submitted" style="text-align: center; padding: 40px 10px">
        <div style="width: 64px; height: 64px; margin: 0 auto 16px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 30px; color: #fff; background: var(--app-success)">✓</div>
        <h2 style="font-size: 20px; margin: 0 0 8px">{{ t('pp.approval.success.title') }}</h2>
        <p class="pp-sub" style="margin-bottom: 6px">{{ t('pp.approval.success.desc') }}</p>
        <p class="pp-sub" style="margin-bottom: 20px">{{ t('pp.approval.success.id') }} AP-2024-0001</p>
        <div class="pp-row" style="justify-content: center; gap: 8px">
          <UButton size="sm">{{ t('pp.approval.success.view') }}</UButton>
          <UButton size="sm" color="primary" @click="restart">{{ t('pp.approval.success.again') }}</UButton>
        </div>
      </div>

      <template v-else>
        <UStepper v-model="step" :items="stepItems" style="margin-bottom: 24px" />

        <div v-if="step === 0" class="pp-stack pp-fade-in" style="gap: 16px">
          <div class="pp-grid pp-grid--2">
            <UFormField :label="t('pp.approval.field.applicant')">
              <UInput :model-value="form.applicant" disabled class="w-full" />
            </UFormField>
            <UFormField :label="t('pp.approval.field.dept')">
              <USelect v-model="form.dept" :items="deptItems" class="w-full" />
            </UFormField>
          </div>
          <UFormField :label="t('pp.approval.field.type')">
            <div class="pp-row pp-wrap" style="gap: 8px">
              <UButton
                v-for="ty in types"
                :key="ty"
                size="sm"
                :color="form.type === ty ? 'primary' : 'neutral'"
                :variant="form.type === ty ? 'solid' : 'outline'"
                @click="form.type = ty"
              >{{ t('pp.approval.type.' + ty) }}</UButton>
            </div>
          </UFormField>
          <UFormField :label="t('pp.approval.field.reason')">
            <UTextarea v-model="form.reason" :rows="4" :placeholder="t('pp.approval.field.reasonPh')" class="w-full" />
          </UFormField>
        </div>

        <div v-if="step === 1" class="pp-stack pp-fade-in" style="gap: 16px">
          <div class="pp-grid pp-grid--2">
            <UFormField :label="t('pp.approval.field.amount')">
              <div class="pp-row" style="gap: 8px">
                <USelect v-model="form.currency" :items="currencyItems" style="width: 96px" />
                <UInput v-model="form.amount" type="number" :placeholder="t('pp.approval.field.amountPh')" class="w-full" />
              </div>
            </UFormField>
            <UFormField :label="t('pp.approval.field.period')">
              <div class="pp-row" style="gap: 8px">
                <UInput v-model="form.start" type="date" class="w-full" />
                <span class="pp-sub">→</span>
                <UInput v-model="form.end" type="date" class="w-full" />
              </div>
            </UFormField>
          </div>
          <UFormField :label="t('pp.approval.field.detail')">
            <UTextarea v-model="form.detail" :rows="4" :placeholder="t('pp.approval.field.detailPh')" class="w-full" />
          </UFormField>
        </div>

        <div v-if="step === 2" class="pp-stack pp-fade-in" style="gap: 16px">
          <UFileUpload
            v-model="files"
            multiple
            :label="t('pp.approval.upload.title')"
            :description="t('pp.approval.upload.hint')"
            icon="i-lucide-upload"
            class="w-full"
          />
          <p v-if="!files.length" class="pp-sub">{{ t('pp.approval.upload.empty') }}</p>
        </div>

        <div v-if="step === 3" class="pp-stack pp-fade-in" style="gap: 16px">
          <div style="border: 1px solid var(--app-border); border-radius: var(--app-radius-lg); padding: 16px; background: var(--app-surface-2)">
            <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.approval.review.title') }}</div>
            <div class="pp-grid pp-grid--2" style="gap: 12px">
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.applicant') }}</span><span>{{ form.applicant }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.dept') }}</span><span>{{ t('pp.approval.dept.' + form.dept) }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.type') }}</span><span>{{ t('pp.approval.type.' + form.type) }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.amount') }}</span><span>{{ currencySymbol }}{{ amountNumber.toLocaleString('en-US') }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.period') }}</span><span>{{ form.start || '—' }} → {{ form.end || '—' }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.files') }}</span><span>{{ files.length }}</span></div>
            </div>
            <USeparator style="margin: 12px 0" />
            <div style="font-size: 13px; line-height: 1.7">
              <div><b>{{ t('pp.approval.field.reason') }}</b>：{{ form.reason || '—' }}</div>
              <div style="margin-top: 6px"><b>{{ t('pp.approval.field.detail') }}</b>：{{ form.detail || '—' }}</div>
            </div>
          </div>
          <UCheckbox v-model="agree" :label="t('pp.approval.review.agree')" />
        </div>

        <div class="pp-row pp-between" style="margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--app-border)">
          <UButton size="sm" :disabled="step === 0" @click="prev">{{ t('pp.approval.prev') }}</UButton>
          <div class="pp-row" style="gap: 8px">
            <UButton size="sm" variant="ghost">{{ t('pp.approval.draft') }}</UButton>
            <UButton v-if="step < 3" size="sm" color="primary" :disabled="!canNext" @click="next">{{ t('pp.approval.next') }}</UButton>
            <UButton v-else size="sm" color="primary" @click="submit">{{ t('pp.approval.submit') }}</UButton>
          </div>
        </div>
      </template>
    </UCard>
  </div>
</template>