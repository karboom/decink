import type { ComposerKit } from './types'

const THEME: Record<string, string> = {
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  muted: 'default',
}

export const kit: ComposerKit = {
  id: 'tdesign',
  button(label, kind = 'default') {
    if (kind === 'primary') return `<t-button theme="primary">${label}</t-button>`
    if (kind === 'ghost') return `<t-button variant="text">${label}</t-button>`
    return `<t-button variant="outline">${label}</t-button>`
  },
  tag(label, tone = 'primary') {
    return `<t-tag theme="${THEME[tone] ?? 'default'}" variant="light" size="small">${label}</t-tag>`
  },
  field(label, control) {
    return `<t-form-item label="${label}">${control}</t-form-item>`
  },
  input(placeholder) {
    return `<t-input placeholder="${placeholder}" />`
  },
  textarea(placeholder) {
    return `<t-textarea :autosize="{ minRows: 3 }" placeholder="${placeholder}" />`
  },
  select(items) {
    const options = items
      .slice(0, 4)
      .map((i) => `{ label: '${i.replace(/'/g, '')}', value: '${i.replace(/'/g, '')}' }`)
      .join(', ')
    return `<t-select :options="[${options}]" placeholder="${items[0]}" clearable />`
  },
  form({ title, fields, note, actions }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <t-form label-align="top">
        <div class="pp-grid pp-grid--2">${fields}</div>
        ${note}
        <div class="pp-row">${actions}</div>
      </t-form>
    </section>`
  },
  table({ headers, rows, count, prev, next }) {
    const data = rows
      .map(
        (r) =>
          `{ name: '${r.name}', plan: '${r.plan}', amount: '${r.amount}', status: '${r.status}', ok: ${r.ok} }`,
      )
      .join(',\n        ')
    return `<section class="pp-card" style="padding:0;overflow:hidden;margin-bottom:16px">
      <t-table row-key="name" size="small" :data="[
        ${data}
      ]" :columns="[
        { colKey: 'name', title: '${headers.customer}' },
        { colKey: 'plan', title: '${headers.plan}' },
        { colKey: 'amount', title: '${headers.amount}' },
        { colKey: 'status', title: '${headers.status}' }
      ]" />
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${count}</span>
        <div class="pp-row"><t-button variant="text">${prev}</t-button><t-button variant="text">${next}</t-button></div>
      </div>
    </section>`
  },
  steps({ title, items }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <t-steps :current="2">
        ${items
          .map((st) => `<t-step-item title="${st.title}" content="${st.desc}" />`)
          .join('\n        ')}
      </t-steps>
    </section>`
  },
  cheatSheet: [
    't-button(theme|variant|size|disabled), t-input(placeholder|clearable), t-textarea(:autosize), t-select(:options|clearable),',
    't-checkbox, t-switch, t-radio-group + t-radio, t-tag(theme|variant|size), t-alert(theme|message), t-card + t-card-header/t-card-body,',
    't-table(row-key|:data|:columns 形如 [{ colKey, title }]), t-pagination(:total|:page-size), t-dialog(:visible|header),',
    't-steps(:current) + t-step-item(title|content), t-progress(theme|:percentage), t-avatar(image|alt), t-descriptions + t-descriptions-item。',
  ].join('\n'),
}
