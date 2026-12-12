import type { ComposerKit } from './types'

const TAG_COLOR: Record<string, string> = {
  primary: 'blue',
  success: 'green',
  warning: 'gold',
  danger: 'red',
  muted: 'default',
}

export const kit: ComposerKit = {
  id: 'antd',
  button(label, kind = 'default') {
    if (kind === 'primary') return `<a-button type="primary">${label}</a-button>`
    if (kind === 'ghost') return `<a-button type="text">${label}</a-button>`
    return `<a-button>${label}</a-button>`
  },
  tag(label, tone = 'primary') {
    return `<a-tag color="${TAG_COLOR[tone] ?? 'blue'}">${label}</a-tag>`
  },
  field(label, control) {
    return `<a-form-item label="${label}">${control}</a-form-item>`
  },
  input(placeholder) {
    return `<a-input placeholder="${placeholder}" />`
  },
  textarea(placeholder) {
    return `<a-textarea :rows="3" placeholder="${placeholder}" />`
  },
  select(items) {
    const options = items
      .slice(0, 4)
      .map((i) => `{ value: '${i.replace(/'/g, '')}', label: '${i.replace(/'/g, '')}' }`)
      .join(', ')
    return `<a-select :options="[${options}]" placeholder="${items[0]}" style="width:100%" />`
  },
  form({ title, fields, note, actions }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <a-form layout="vertical">
        <div class="pp-grid pp-grid--2">${fields}</div>
        ${note}
        <div class="pp-row">${actions}</div>
      </a-form>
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
      <a-table row-key="name" size="small" :pagination="false" :data-source="[
        ${data}
      ]" :columns="[
        { title: '${headers.customer}', dataIndex: 'name' },
        { title: '${headers.plan}', dataIndex: 'plan' },
        { title: '${headers.amount}', dataIndex: 'amount' },
        { title: '${headers.status}', dataIndex: 'status' }
      ]" />
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${count}</span>
        <div class="pp-row"><a-button type="text">${prev}</a-button><a-button type="text">${next}</a-button></div>
      </div>
    </section>`
  },
  steps({ title, items }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <a-steps :current="2" size="small">
        ${items
          .map((st) => `<a-step title="${st.title}" description="${st.desc}" />`)
          .join('\n        ')}
      </a-steps>
    </section>`
  },
  cheatSheet: [
    'a-button(type: primary|default|dashed|text|link|danger), a-input(placeholder), a-textarea(:rows), a-select(:options|placeholder),',
    'a-checkbox, a-switch, a-radio-group + a-radio, a-tag(color), a-alert(type|message|show-icon), a-card + a-card-meta,',
    'a-table(row-key|:data-source|:columns 形如 [{ title, dataIndex }]), a-pagination(:total), a-modal(v-model:open|title),',
    'a-steps(:current) + a-step(title|description), a-progress(:percent), a-avatar, a-descriptions + a-descriptions-item。',
  ].join('\n'),
}
