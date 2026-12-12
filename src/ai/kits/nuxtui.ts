import type { ComposerKit } from './types'
import { neutralSteps, neutralTable } from './types'

export const kit: ComposerKit = {
  id: 'nuxtui',
  button(label, kind = 'default') {
    if (kind === 'primary') return `<UButton color="primary">${label}</UButton>`
    if (kind === 'ghost') return `<UButton color="neutral" variant="ghost">${label}</UButton>`
    return `<UButton color="neutral" variant="outline">${label}</UButton>`
  },
  tag(label, tone = 'primary') {
    const color = tone === 'muted' ? 'neutral' : tone
    return `<UBadge color="${color}" variant="subtle" size="sm">${label}</UBadge>`
  },
  field(label, control) {
    return `<UFormField label="${label}">${control}</UFormField>`
  },
  input(placeholder) {
    return `<UInput placeholder="${placeholder}" style="width:100%" />`
  },
  textarea(placeholder) {
    return `<UTextarea :rows="3" placeholder="${placeholder}" style="width:100%" />`
  },
  select(items) {
    const list = items.slice(0, 4).map((i) => `'${i.replace(/'/g, '')}'`).join(', ')
    return `<USelect :items="[${list}]" placeholder="${items[0]}" />`
  },
  form({ title, fields, note, actions }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <div class="pp-stack" style="gap:14px">
        <div class="pp-grid pp-grid--2">${fields}</div>
        ${note}
        <div class="pp-row">${actions}</div>
      </div>
    </section>`
  },
  table: neutralTable,
  steps: neutralSteps,
  cheatSheet: [
    'UButton(color|variant|size|block|trailing-icon), UInput(placeholder|icon), UTextarea, USelect(:items), UCheckbox, USwitch,',
    'UCard, UBadge(color|variant), UAvatar(text|size), UAlert(title|description), UFormField(label), UProgress(:value),',
    'USeparator, UAccordion(:items), UTimeline? 不存在时用 .pp-avatar 列表代替；表格用 <table class="pp-table">（UTable 需 TanStack 配置，禁用）。',
  ].join('\n'),
}
