import { defineAsyncComponent, type Component } from 'vue'
import LoginPreset from './LoginPreset.vue'
import DashboardPreset from './DashboardPreset.vue'
import ListPreset from './ListPreset.vue'
import AiChatPreset from './AiChatPreset.vue'
import FeedPreset from './FeedPreset.vue'
import ShopPreset from './ShopPreset.vue'
import PricingPreset from './PricingPreset.vue'
import ApprovalPreset from './ApprovalPreset.vue'
import CustomPreset from './CustomPreset.vue'

/** Framework-neutral fallbacks, used until a framework-specific variant exists. */
export const presetMap: Record<string, Component> = {
  login: LoginPreset,
  dashboard: DashboardPreset,
  list: ListPreset,
  chat: AiChatPreset,
  feed: FeedPreset,
  shop: ShopPreset,
  pricing: PricingPreset,
  approval: ApprovalPreset,
  // Blank canvas: content is compiled at runtime from the active framework's
  // own components, so a single neutral shell serves every adapter.
  custom: CustomPreset,
}

// Framework-specific overrides. Loaded lazily so each sandbox entry only pulls
// the variant it renders: the Nuxt UI entry never imports Element pages and
// vice-versa.
const nuxtuiMap: Record<string, Component> = {
  login: defineAsyncComponent(() => import('./nuxtui/LoginPreset.vue')),
  dashboard: defineAsyncComponent(() => import('./nuxtui/DashboardPreset.vue')),
  list: defineAsyncComponent(() => import('./nuxtui/ListPreset.vue')),
  chat: defineAsyncComponent(() => import('./nuxtui/AiChatPreset.vue')),
  feed: defineAsyncComponent(() => import('./nuxtui/FeedPreset.vue')),
  shop: defineAsyncComponent(() => import('./nuxtui/ShopPreset.vue')),
  pricing: defineAsyncComponent(() => import('./nuxtui/PricingPreset.vue')),
  approval: defineAsyncComponent(() => import('./nuxtui/ApprovalPreset.vue')),
}
const elementMap: Record<string, Component> = {
  login: defineAsyncComponent(() => import('./element/LoginPreset.vue')),
  dashboard: defineAsyncComponent(() => import('./element/DashboardPreset.vue')),
  list: defineAsyncComponent(() => import('./element/ListPreset.vue')),
  chat: defineAsyncComponent(() => import('./element/AiChatPreset.vue')),
  feed: defineAsyncComponent(() => import('./element/FeedPreset.vue')),
  shop: defineAsyncComponent(() => import('./element/ShopPreset.vue')),
  pricing: defineAsyncComponent(() => import('./element/PricingPreset.vue')),
  approval: defineAsyncComponent(() => import('./element/ApprovalPreset.vue')),
}

export function getPreset(id: string, framework?: string | null): Component | undefined {
  const overrides = framework === 'element' ? elementMap : nuxtuiMap
  return overrides[id] ?? presetMap[id]
}

export { PRESETS, presetLabel, GALLERY_ID, CUSTOM_ID } from './meta'
export type { PresetMeta } from './meta'