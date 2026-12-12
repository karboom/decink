import type { ComposerKit } from './types'
import { neutralSteps, neutralTable } from './types'

const BADGE: Record<string, string> = {
  primary: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  muted: 'secondary',
}

export const kit: ComposerKit = {
  id: 'shadcn',
  button(label, kind = 'default') {
    if (kind === 'primary') return `<ScButton>${label}</ScButton>`
    if (kind === 'ghost') return `<ScButton variant="ghost">${label}</ScButton>`
    return `<ScButton variant="outline">${label}</ScButton>`
  },
  tag(label, tone = 'primary') {
    return `<ScBadge variant="${BADGE[tone] ?? 'default'}">${label}</ScBadge>`
  },
  field(label, control) {
    return `<div class="sc-field"><label class="sc-label">${label}</label>${control}</div>`
  },
  input(placeholder) {
    return `<ScInput placeholder="${placeholder}" />`
  },
  textarea(placeholder) {
    return `<ScTextarea :rows="3" placeholder="${placeholder}" />`
  },
  select(items) {
    const options = items
      .slice(0, 4)
      .map((i) => `'${i.replace(/'/g, '')}'`)
      .join(', ')
    return `<ScSelect :options="[${options}]" placeholder="${items[0]}" />`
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
    'ScButton(variant: default|secondary|outline|ghost|destructive), ScInput(placeholder), ScTextarea(:rows), ScSelect(:options|placeholder),',
    'ScBadge(variant: default|secondary|success|warning|danger|outline), ScCard + ScCardHeader/ScCardTitle/ScCardContent,',
    'ScSwitch, ScCheckbox, ScTabs, ScDialog, ScAvatar, ScProgress(:value), ScSeparator; 表格可用 <ScTable> 或 <table class="pp-table">。',
  ].join('\n'),
}
