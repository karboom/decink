import type { ComposerKit } from './types'
import { neutralSteps } from './types'

const SEVERITY: Record<string, string> = {
  primary: 'primary',
  success: 'success',
  warning: 'warn',
  danger: 'danger',
  muted: 'secondary',
}

export const kit: ComposerKit = {
  id: 'prime',
  button(label, kind = 'default') {
    if (kind === 'primary') return `<Button label="${label}" />`
    if (kind === 'ghost') return `<Button label="${label}" text severity="secondary" />`
    return `<Button label="${label}" severity="secondary" outlined />`
  },
  tag(label, tone = 'primary') {
    return `<Tag value="${label}" severity="${SEVERITY[tone] ?? 'primary'}" />`
  },
  field(label, control) {
    return `<div class="pp-stack" style="gap:4px"><label class="pp-label">${label}</label>${control}</div>`
  },
  input(placeholder) {
    return `<InputText placeholder="${placeholder}" style="width:100%" />`
  },
  textarea(placeholder) {
    return `<Textarea :rows="3" placeholder="${placeholder}" style="width:100%" />`
  },
  select(items) {
    const options = items
      .slice(0, 4)
      .map((i) => `'${i.replace(/'/g, '')}'`)
      .join(', ')
    return `<Select :options="[${options}]" placeholder="${items[0]}" style="width:100%" />`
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
  table({ headers, rows, count, view, prev, next }) {
    const data = rows
      .map(
        (r) =>
          `{ name: '${r.name}', plan: '${r.plan}', amount: '${r.amount}', status: '${r.status}', ok: ${r.ok} }`,
      )
      .join(',\n        ')
    return `<section class="pp-card" style="padding:0;overflow:hidden;margin-bottom:16px">
      <DataTable :value="[
        ${data}
      ]" size="small" dataKey="name">
        <Column field="name" header="${headers.customer}" />
        <Column field="plan" header="${headers.plan}" />
        <Column field="amount" header="${headers.amount}" />
        <Column field="status" header="${headers.status}">
          <template #body="{ data }">
            <Tag :value="data.status" :severity="data.ok ? 'success' : 'secondary'" />
          </template>
        </Column>
        <Column header="${headers.actions}">
          <template #body>
            <Button :label="'${view}'" text size="small" />
            <Button :label="'${view}'" text size="small" severity="secondary" />
          </template>
        </Column>
      </DataTable>
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${count}</span>
        <Paginator :totalRecords="42" :rows="10" template="PrevPageLink CurrentPageReport NextPageLink" />
      </div>
    </section>`
  },
  steps: neutralSteps,
  cheatSheet: [
    'Button(label|severity|text|outlined|size|icon), InputText(placeholder), Textarea(:rows), Select(:options|placeholder),',
    'Checkbox(v-model|binary), ToggleSwitch, InputNumber, Slider, Rating, Tag(value|severity), Message(severity|closable),',
    'Card + CardHeader/CardTitle/CardContent, DataTable(:value|dataKey) + Column(field|header) 内可用 <template #body="{ data }">,',
    'Paginator(:totalRecords|:rows), Dialog(header|v-model:visible), ProgressBar(:value), Avatar(label|icon), Badge(value), Divider, Steps/StepList 也可用。',
  ].join('\n'),
}
