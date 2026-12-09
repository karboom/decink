<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '../../../i18n'

const step = ref(0)
const submitted = ref(false)
const fileList = ref<any[]>([])

const depts = ['rd', 'design', 'product', 'ops', 'finance']
const types = ['purchase', 'reimburse', 'leave', 'seal', 'other']
const currencies = ['CNY', 'USD', 'EUR']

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
  fileList.value = []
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
      <el-tag type="info">{{ t('pp.approval.no') }} AP-2024-0001</el-tag>
    </div>

    <el-card shadow="never">
      <div v-if="submitted" style="text-align: center; padding: 40px 10px">
        <div style="width: 64px; height: 64px; margin: 0 auto 16px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 30px; color: #fff; background: var(--app-success)">✓</div>
        <h2 style="font-size: 20px; margin: 0 0 8px">{{ t('pp.approval.success.title') }}</h2>
        <p class="pp-sub" style="margin-bottom: 6px">{{ t('pp.approval.success.desc') }}</p>
        <p class="pp-sub" style="margin-bottom: 20px">{{ t('pp.approval.success.id') }} AP-2024-0001</p>
        <div class="pp-row" style="justify-content: center; gap: 8px">
          <el-button size="small">{{ t('pp.approval.success.view') }}</el-button>
          <el-button size="small" type="primary" @click="restart">{{ t('pp.approval.success.again') }}</el-button>
        </div>
      </div>

      <template v-else>
        <el-steps :active="step" finish-status="success" align-center style="margin-bottom: 24px">
          <el-step :title="t('pp.approval.step1')" />
          <el-step :title="t('pp.approval.step2')" />
          <el-step :title="t('pp.approval.step3')" />
          <el-step :title="t('pp.approval.step4')" />
        </el-steps>

        <div v-if="step === 0" class="pp-fade-in">
          <el-form label-position="top">
            <div class="pp-grid pp-grid--2">
              <el-form-item :label="t('pp.approval.field.applicant')">
                <el-input :model-value="form.applicant" disabled />
              </el-form-item>
              <el-form-item :label="t('pp.approval.field.dept')">
                <el-select v-model="form.dept" style="width: 100%">
                  <el-option v-for="d in depts" :key="d" :label="t('pp.approval.dept.' + d)" :value="d" />
                </el-select>
              </el-form-item>
            </div>
            <el-form-item :label="t('pp.approval.field.type')">
              <div class="pp-row pp-wrap" style="gap: 8px">
                <el-button
                  v-for="ty in types"
                  :key="ty"
                  size="small"
                  :type="form.type === ty ? 'primary' : ''"
                  @click="form.type = ty"
                >{{ t('pp.approval.type.' + ty) }}</el-button>
              </div>
            </el-form-item>
            <el-form-item :label="t('pp.approval.field.reason')">
              <el-input v-model="form.reason" type="textarea" :rows="4" :placeholder="t('pp.approval.field.reasonPh')" />
            </el-form-item>
          </el-form>
        </div>

        <div v-if="step === 1" class="pp-fade-in">
          <el-form label-position="top">
            <div class="pp-grid pp-grid--2">
              <el-form-item :label="t('pp.approval.field.amount')">
                <div class="pp-row" style="gap: 8px; width: 100%">
                  <el-select v-model="form.currency" style="width: 96px">
                    <el-option v-for="c in currencies" :key="c" :label="c" :value="c" />
                  </el-select>
                  <el-input v-model="form.amount" type="number" :placeholder="t('pp.approval.field.amountPh')" style="flex: 1" />
                </div>
              </el-form-item>
              <el-form-item :label="t('pp.approval.field.period')">
                <div class="pp-row" style="gap: 8px; width: 100%">
                  <el-date-picker v-model="form.start" type="date" value-format="YYYY-MM-DD" style="flex: 1" />
                  <span class="pp-sub">→</span>
                  <el-date-picker v-model="form.end" type="date" value-format="YYYY-MM-DD" style="flex: 1" />
                </div>
              </el-form-item>
            </div>
            <el-form-item :label="t('pp.approval.field.detail')">
              <el-input v-model="form.detail" type="textarea" :rows="4" :placeholder="t('pp.approval.field.detailPh')" />
            </el-form-item>
          </el-form>
        </div>

        <div v-if="step === 2" class="pp-fade-in">
          <el-upload v-model:file-list="fileList" drag multiple action="#" :auto-upload="false">
            <div style="font-size: 28px; margin-bottom: 8px">📎</div>
            <div style="font-size: 14px; font-weight: 600">{{ t('pp.approval.upload.title') }}</div>
            <div class="pp-sub">{{ t('pp.approval.upload.hint') }}</div>
          </el-upload>
          <p v-if="!fileList.length" class="pp-sub" style="margin-top: 10px">{{ t('pp.approval.upload.empty') }}</p>
        </div>

        <div v-if="step === 3" class="pp-fade-in">
          <div style="border: 1px solid var(--app-border); border-radius: var(--app-radius-lg); padding: 16px; background: var(--app-surface-2)">
            <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.approval.review.title') }}</div>
            <div class="pp-grid pp-grid--2" style="gap: 12px">
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.applicant') }}</span><span>{{ form.applicant }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.dept') }}</span><span>{{ t('pp.approval.dept.' + form.dept) }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.type') }}</span><span>{{ t('pp.approval.type.' + form.type) }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.amount') }}</span><span>{{ currencySymbol }}{{ amountNumber.toLocaleString('en-US') }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.period') }}</span><span>{{ form.start || '—' }} → {{ form.end || '—' }}</span></div>
              <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.approval.field.files') }}</span><span>{{ fileList.length }}</span></div>
            </div>
            <el-divider />
            <div style="font-size: 13px; line-height: 1.7">
              <div><b>{{ t('pp.approval.field.reason') }}</b>：{{ form.reason || '—' }}</div>
              <div style="margin-top: 6px"><b>{{ t('pp.approval.field.detail') }}</b>：{{ form.detail || '—' }}</div>
            </div>
          </div>
          <el-checkbox v-model="agree" style="margin-top: 16px">{{ t('pp.approval.review.agree') }}</el-checkbox>
        </div>

        <div class="pp-row pp-between" style="margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--app-border)">
          <el-button size="small" :disabled="step === 0" @click="prev">{{ t('pp.approval.prev') }}</el-button>
          <div class="pp-row" style="gap: 8px">
            <el-button size="small" text>{{ t('pp.approval.draft') }}</el-button>
            <el-button v-if="step < 3" size="small" type="primary" :disabled="!canNext" @click="next">{{ t('pp.approval.next') }}</el-button>
            <el-button v-else size="small" type="primary" @click="submit">{{ t('pp.approval.submit') }}</el-button>
          </div>
        </div>
      </template>
    </el-card>
  </div>
</template>