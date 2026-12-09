<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '../../../i18n'

const billing = ref<'monthly' | 'yearly'>('monthly')
const selected = ref<string>('team')

const plans = [
  { id: 'free', name: 'Free', monthly: 0, yearly: 0, descKey: 'pp.pricing.desc.free', features: ['pp.pricing.feat.projects1', 'pp.pricing.feat.gallery', 'pp.pricing.feat.community'], featured: false },
  { id: 'team', name: 'Team', monthly: 49, yearly: 39, descKey: 'pp.pricing.desc.team', features: ['pp.pricing.feat.unlimited', 'pp.pricing.feat.export', 'pp.pricing.feat.ai', 'pp.pricing.feat.email'], featured: true },
  { id: 'business', name: 'Business', monthly: 99, yearly: 79, descKey: 'pp.pricing.desc.business', features: ['pp.pricing.feat.teamAll', 'pp.pricing.feat.sso', 'pp.pricing.feat.audit', 'pp.pricing.feat.success'], featured: false },
]
const compare: { labelKey: string; free: string; freeKey?: string; team: string; teamKey?: string; business: string; businessKey?: string }[] = [
  { labelKey: 'pp.pricing.row.projects', free: '1', team: '', teamKey: 'pp.pricing.val.unlimited', business: '', businessKey: 'pp.pricing.val.unlimited' },
  { labelKey: 'pp.pricing.row.frameworks', free: '—', team: '', teamKey: 'pp.pricing.val.all', business: '', businessKey: 'pp.pricing.val.all' },
  { labelKey: 'pp.pricing.row.ai', free: '—', team: '✓', business: '✓' },
  { labelKey: 'pp.pricing.row.sso', free: '—', team: '—', business: '✓' },
  { labelKey: 'pp.pricing.row.success', free: '—', team: '—', business: '✓' },
]
const faqs = [
  { qKey: 'pp.pricing.faq1q', aKey: 'pp.pricing.faq1a' },
  { qKey: 'pp.pricing.faq2q', aKey: 'pp.pricing.faq2a' },
  { qKey: 'pp.pricing.faq3q', aKey: 'pp.pricing.faq3a' },
]

const priceOf = (p: (typeof plans)[number]) => (billing.value === 'yearly' ? p.yearly : p.monthly)
const hint = computed(() => (billing.value === 'yearly' ? t('pp.pricing.hint.yearly') : t('pp.pricing.hint.monthly')))
</script>

<template>
  <div class="pp pp--full">
    <div style="text-align: center; margin-bottom: 22px">
      <UBadge color="success" variant="subtle">✨ {{ t('pp.pricing.badge') }}</UBadge>
      <h1 class="pp-title" style="font-size: 28px; margin: 12px 0 8px">{{ t('pp.pricing.title') }}</h1>
      <p class="pp-sub" style="margin: 0 0 16px">{{ hint }}</p>
      <div class="pp-switch">
        <UButton size="sm" :color="billing === 'monthly' ? 'primary' : 'neutral'" :variant="billing === 'monthly' ? 'solid' : 'ghost'" @click="billing = 'monthly'">{{ t('pp.pricing.monthly') }}</UButton>
        <UButton size="sm" :color="billing === 'yearly' ? 'primary' : 'neutral'" :variant="billing === 'yearly' ? 'solid' : 'ghost'" @click="billing = 'yearly'">{{ t('pp.pricing.yearly') }}</UButton>
      </div>
    </div>

    <div class="pp-grid pp-grid--3">
      <UCard
        v-for="p in plans"
        :key="p.id"
        class="pp-plan"
        :class="{ 'pp-plan--featured': p.featured, 'pp-fade-in': selected === p.id }"
      >
        <UBadge v-if="p.featured" color="success" variant="subtle" style="position: absolute; top: -10px; left: 16px">{{ t('pp.pricing.popular') }}</UBadge>
        <div>
          <div class="pp-h2">{{ p.name }}</div>
          <div class="pp-sub">{{ t(p.descKey) }}</div>
        </div>
        <div class="pp-plan__price">¥{{ priceOf(p) }}<small> {{ t('pp.pricing.perMonth') }}</small></div>
        <div class="pp-divider" style="margin: 4px 0" />
        <ul>
          <li v-for="f in p.features" :key="f">{{ t(f) }}</li>
        </ul>
        <UButton
          block
          style="margin-top: 4px"
          :color="selected === p.id ? 'primary' : 'neutral'"
          :variant="selected === p.id ? 'solid' : 'outline'"
          @click="selected = p.id"
        >
          {{ selected === p.id ? t('pp.pricing.selected') : t('pp.pricing.choose', { name: p.name }) }}
        </UButton>
      </UCard>
    </div>

    <UCard style="margin-top: 20px">
      <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.pricing.compare') }}</div>
      <table class="pp-table">
        <thead>
          <tr><th>{{ t('pp.pricing.col.feature') }}</th><th>Free</th><th>Team</th><th>Business</th></tr>
        </thead>
        <tbody>
          <tr v-for="row in compare" :key="row.labelKey">
            <td>{{ t(row.labelKey) }}</td>
            <td class="pp-sub">{{ row.freeKey ? t(row.freeKey) : row.free }}</td>
            <td>{{ row.teamKey ? t(row.teamKey) : row.team }}</td>
            <td>{{ row.businessKey ? t(row.businessKey) : row.business }}</td>
          </tr>
        </tbody>
      </table>
    </UCard>

    <UCard style="margin-top: 16px">
      <div class="pp-h2" style="margin-bottom: 8px">{{ t('pp.pricing.faqTitle') }}</div>
      <details v-for="f in faqs" :key="f.qKey" style="padding: 10px 0; border-bottom: 1px solid var(--app-border)">
        <summary style="cursor: pointer; font-size: 14px; font-weight: 600">{{ t(f.qKey) }}</summary>
        <p class="pp-sub" style="margin: 8px 0 0">{{ t(f.aKey) }}</p>
      </details>
    </UCard>
  </div>
</template>