<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '../../i18n'

interface CartItem {
  id: number
  nameKey: string
  specKey: string
  price: number
  qty: number
  emoji: string
}

const items = ref<CartItem[]>([
  { id: 1, nameKey: 'pp.cart.p1', specKey: 'pp.cart.p1spec', price: 899, qty: 1, emoji: '🎧' },
  { id: 2, nameKey: 'pp.cart.p2', specKey: 'pp.cart.p2spec', price: 459, qty: 2, emoji: '⌨️' },
  { id: 3, nameKey: 'pp.cart.p3', specKey: 'pp.cart.p3spec', price: 349, qty: 1, emoji: '🔌' },
])

const coupon = ref('')
const couponApplied = ref(false)
const couponError = ref(false)
const pay = ref('alipay')
const submitted = ref(false)

const money = (n: number) => '¥' + n.toLocaleString('en-US')

const count = computed(() => items.value.reduce((s, it) => s + it.qty, 0))
const subtotal = computed(() => items.value.reduce((s, it) => s + it.price * it.qty, 0))
const shipping = computed(() => (subtotal.value === 0 || subtotal.value >= 599 ? 0 : 20))
const discount = computed(() => (couponApplied.value ? Math.round(subtotal.value * 0.1) : 0))
const total = computed(() => Math.max(0, subtotal.value + shipping.value - discount.value))

function inc(it: CartItem) {
  it.qty++
}
function dec(it: CartItem) {
  if (it.qty > 1) it.qty--
}
function removeItem(id: number) {
  items.value = items.value.filter((it) => it.id !== id)
}
function applyCoupon() {
  couponError.value = false
  if (coupon.value.trim().toUpperCase() === 'SAVE10') couponApplied.value = true
  else couponError.value = true
}
</script>

<template>
  <div class="pp pp--full">
    <div class="pp-row pp-between" style="margin-bottom: 16px">
      <div class="pp-row" style="gap: 10px">
        <div style="width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: var(--app-primary); color: var(--app-on-primary)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
          </svg>
        </div>
        <strong style="font-size: 16px">{{ t('pp.cart.brand') }}</strong>
      </div>
      <button class="pp-btn pp-btn--sm">← {{ t('pp.cart.continue') }}</button>
    </div>

    <div class="pp-sub" style="margin-bottom: 6px">{{ t('pp.cart.breadcrumb') }}</div>
    <h1 class="pp-title" style="margin-bottom: 4px">{{ t('pp.cart.title') }}</h1>
    <p class="pp-sub" style="margin-bottom: 16px">{{ t('pp.cart.subtitle', { n: count }) }}</p>

    <div class="pp-grid pp-grid--sidebar">
      <div class="pp-stack">
        <div class="pp-card">
          <div class="pp-row pp-between" style="margin-bottom: 10px">
            <div class="pp-h2">{{ t('pp.cart.address.title') }}</div>
            <a style="font-size: 13px; color: var(--app-primary)">{{ t('pp.cart.address.edit') }}</a>
          </div>
          <div class="pp-row" style="gap: 8px; flex-wrap: wrap">
            <strong>{{ t('pp.cart.address.name') }}</strong>
            <span class="pp-sub">{{ t('pp.cart.address.phone') }}</span>
            <span class="pp-badge pp-badge--muted">{{ t('pp.cart.address.tag') }}</span>
          </div>
          <p class="pp-sub" style="margin-top: 6px">{{ t('pp.cart.address.line') }}</p>
        </div>

        <div class="pp-card">
          <div class="pp-row pp-between" style="margin-bottom: 6px">
            <div class="pp-h2">{{ t('pp.cart.itemsTitle') }}</div>
            <span class="pp-sub">{{ t('pp.cart.itemsCount', { n: count }) }}</span>
          </div>

          <div v-if="!items.length" style="text-align: center; padding: 30px 0">
            <p class="pp-sub" style="margin-bottom: 12px">{{ t('pp.cart.empty') }}</p>
            <button class="pp-btn pp-btn--sm">{{ t('pp.cart.goShop') }}</button>
          </div>

          <div
            v-for="it in items"
            :key="it.id"
            class="pp-row pp-between pp-fade-in"
            style="padding: 14px 0; border-bottom: 1px solid var(--app-border); gap: 12px; flex-wrap: wrap"
          >
            <div class="pp-row" style="gap: 12px; min-width: 220px">
              <div style="width: 54px; height: 54px; border-radius: var(--app-radius); display: flex; align-items: center; justify-content: center; font-size: 24px; background: linear-gradient(135deg, color-mix(in srgb, var(--app-primary) 65%, #fff), color-mix(in srgb, var(--app-primary) 28%, #fff))">{{ it.emoji }}</div>
              <div>
                <div style="font-weight: 600; font-size: 14px">{{ t(it.nameKey) }}</div>
                <div class="pp-sub">{{ t(it.specKey) }}</div>
                <div class="pp-price" style="font-size: 14px; margin-top: 4px">{{ money(it.price) }}</div>
              </div>
            </div>
            <div class="pp-row" style="gap: 16px">
              <div class="pp-row" style="gap: 0; border: 1px solid var(--app-border); border-radius: var(--app-radius); overflow: hidden">
                <button class="pp-btn pp-btn--sm" style="border: none; border-radius: 0" @click="dec(it)">−</button>
                <span style="min-width: 34px; text-align: center; font-size: 14px">{{ it.qty }}</span>
                <button class="pp-btn pp-btn--sm" style="border: none; border-radius: 0" @click="inc(it)">+</button>
              </div>
              <div style="width: 78px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums">{{ money(it.price * it.qty) }}</div>
              <button class="pp-action" @click="removeItem(it.id)">{{ t('pp.cart.remove') }}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="pp-stack">
        <div v-if="submitted" class="pp-card" style="border-color: var(--app-success); background: color-mix(in srgb, var(--app-success) 8%, var(--app-surface))">
          <div class="pp-h2" style="color: var(--app-success)">✓ {{ t('pp.cart.summary.success') }}</div>
        </div>

        <div class="pp-card pp-stack" style="gap: 10px">
          <div class="pp-h2">{{ t('pp.cart.summary.title') }}</div>
          <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.cart.summary.subtotal') }}</span><span>{{ money(subtotal) }}</span></div>
          <div class="pp-row pp-between"><span class="pp-sub">{{ t('pp.cart.summary.shipping') }}</span><span>{{ shipping === 0 ? t('pp.cart.summary.free') : money(shipping) }}</span></div>
          <div v-if="discount" class="pp-row pp-between"><span class="pp-sub">{{ t('pp.cart.summary.discount') }}</span><span style="color: var(--app-success)">−{{ money(discount) }}</span></div>

          <div class="pp-row" style="gap: 8px; margin-top: 4px">
            <input v-model="coupon" class="pp-input" :placeholder="t('pp.cart.summary.couponPh')" style="flex: 1" />
            <button class="pp-btn pp-btn--sm" @click="applyCoupon">{{ t('pp.cart.summary.apply') }}</button>
          </div>
          <div v-if="couponApplied" class="pp-sub" style="color: var(--app-success)">✓ {{ t('pp.cart.summary.applied') }}</div>
          <div v-if="couponError" class="pp-error">{{ t('pp.cart.summary.invalid') }}</div>

          <div class="pp-divider" style="margin: 6px 0" />
          <div class="pp-row pp-between">
            <span style="font-weight: 600">{{ t('pp.cart.summary.total') }}</span>
            <span class="pp-price" style="font-size: 22px">{{ money(total) }}</span>
          </div>
          <button class="pp-btn pp-btn--primary pp-btn--block" :disabled="!items.length || submitted" @click="submitted = true">
            {{ t('pp.cart.summary.placeOrder') }}
          </button>
          <p class="pp-sub" style="font-size: 12px; text-align: center">{{ t('pp.cart.summary.secure') }}</p>
        </div>

        <div class="pp-card">
          <div class="pp-h2" style="margin-bottom: 10px">{{ t('pp.cart.pay.title') }}</div>
          <div class="pp-stack" style="gap: 8px">
            <button
              v-for="p in ['alipay', 'wechat', 'card']"
              :key="p"
              class="pp-row pp-between"
              style="width: 100%; padding: 10px 12px; border-radius: var(--app-radius); border: 1px solid var(--app-border); background: var(--app-surface); cursor: pointer; font: inherit"
              :style="pay === p ? 'border-color: var(--app-primary); background: var(--app-primary-softer)' : ''"
              @click="pay = p"
            >
              <span style="font-size: 14px">{{ t('pp.cart.pay.' + p) }}</span>
              <span class="pp-badge" :class="pay === p ? '' : 'pp-badge--muted'">{{ pay === p ? '✓' : '' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>