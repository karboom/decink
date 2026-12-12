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

// Framework-specific overrides live in `presets/<framework>/<Preset>.vue` and
// are discovered lazily, so each sandbox entry only pulls the variants it
// renders. A new framework needs no edit here: create the folder, done.
const variantLoaders = import.meta.glob('./*/*.vue') as Record<string, () => Promise<{ default: Component }>>

const variantCache = new Map<string, Record<string, Component>>()

function presetIdFromPath(path: string): string {
  const base = path.slice(path.lastIndexOf('/') + 1).replace(/Preset\.vue$/, '')
  const id = base.toLowerCase()
  return id === 'aichat' ? 'chat' : id
}

function variantsFor(framework: string): Record<string, Component> {
  const cached = variantCache.get(framework)
  if (cached) return cached
  const map: Record<string, Component> = {}
  for (const [path, loader] of Object.entries(variantLoaders)) {
    const dir = path.slice(2, path.lastIndexOf('/'))
    if (dir !== framework) continue
    map[presetIdFromPath(path)] = defineAsyncComponent(loader)
  }
  variantCache.set(framework, map)
  return map
}

export function getPreset(id: string, framework?: string | null): Component | undefined {
  const overrides = framework ? variantsFor(framework) : {}
  return overrides[id] ?? presetMap[id]
}

export { PRESETS, presetLabel, GALLERY_ID, CUSTOM_ID } from './meta'
export type { PresetMeta } from './meta'
