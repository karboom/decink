export interface PresetMeta {
  id: string
  label: string
  /** Icon id from `src/host/icons.ts` (host chrome only). */
  icon: string
}

export const GALLERY_ID = 'gallery'
/** Blank canvas that renders the AI-generated page for the active framework. */
export const CUSTOM_ID = 'custom'

export const PRESETS: PresetMeta[] = [
  { id: GALLERY_ID, label: '组件墙', icon: 'grid' },
  { id: 'login', label: '登录', icon: 'login' },
  { id: 'dashboard', label: '仪表盘', icon: 'chart' },
  { id: 'list', label: '客户管理', icon: 'list' },
  { id: 'chat', label: 'AI 对话', icon: 'chat' },
  { id: 'feed', label: '资讯社区', icon: 'home' },
  { id: 'shop', label: '购物车结算', icon: 'bag' },
  { id: 'pricing', label: '定价', icon: 'card' },
  { id: 'approval', label: '审批流', icon: 'check' },
  { id: CUSTOM_ID, label: '自定义', icon: 'wand' },
]

export function presetLabel(id: string): string {
  return PRESETS.find((p) => p.id === id)?.label ?? id
}
