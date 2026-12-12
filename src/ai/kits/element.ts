import type { ComposerKit } from './types'

export const kit: ComposerKit = {
  id: 'element',
  button(label, kind = 'default') {
    if (kind === 'primary') return `<el-button type="primary">${label}</el-button>`
    if (kind === 'ghost') return `<el-button text>${label}</el-button>`
    return `<el-button>${label}</el-button>`
  },
  tag(label, tone = 'primary') {
    const type = tone === 'muted' ? 'info' : tone
    return `<el-tag type="${type}" size="small" effect="light">${label}</el-tag>`
  },
  field(label, control) {
    return `<el-form-item label="${label}">${control}</el-form-item>`
  },
  input(placeholder) {
    return `<el-input placeholder="${placeholder}" />`
  },
  textarea(placeholder) {
    return `<el-input type="textarea" :rows="3" placeholder="${placeholder}" />`
  },
  select(items) {
    return `<el-select placeholder="${items[0]}" style="width:160px">${items
      .slice(0, 3)
      .map((i) => `<el-option label="${i}" value="${i}" />`)
      .join('')}</el-select>`
  },
  form({ title, fields, note, actions }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <el-form label-position="top">
        <div class="pp-grid pp-grid--2">${fields}</div>
        ${note}
        <div class="pp-row">${actions}</div>
      </el-form>
    </section>`
  },
  table({ headers, rows, count, view, edit, prev, next }) {
    const data = rows
      .map(
        (r) =>
          `{ name: '${r.name}', plan: '${r.plan}', amount: '${r.amount}', status: '${r.status}', ok: ${r.ok} }`,
      )
      .join(',\n        ')
    return `<section class="pp-card" style="padding:0;overflow:hidden;margin-bottom:16px">
      <el-table :data="[
        ${data}
      ]" style="width:100%">
        <el-table-column prop="name" label="${headers.customer}" min-width="160" />
        <el-table-column prop="plan" label="${headers.plan}" width="120" />
        <el-table-column prop="amount" label="${headers.amount}" width="120" />
        <el-table-column label="${headers.status}" width="120">
          <template #default="{ row }">
            <el-tag :type="row.ok ? 'success' : 'info'" size="small" effect="light">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="${headers.actions}" width="140">
          <template #default>
            <el-button text size="small">${view}</el-button>
            <el-button text size="small">${edit}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${count}</span>
        <el-pagination layout="prev, pager, next" :total="42" :page-size="10" />
      </div>
    </section>`
  },
  steps({ title, items }) {
    return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <el-steps :active="2" finish-status="success" align-center>
        ${items
          .map((st) => `<el-step title="${st.title}" description="${st.desc}" />`)
          .join('\n        ')}
      </el-steps>
    </section>`
  },
  cheatSheet: [
    'el-button(type|size|text|link), el-input(type|rows|placeholder), el-select + el-option,',
    'el-table(:data) + el-table-column(prop|label|width) 内可用 <template #default="{ row }">,',
    'el-tag(type|effect), el-card, el-avatar, el-alert, el-form(label-position) + el-form-item(label),',
    'el-steps(:active) + el-step(title|description), el-pagination(:total|layout), el-switch, el-checkbox, el-radio-group, el-date-picker, el-progress, el-descriptions + el-descriptions-item.',
  ].join('\n'),
}
