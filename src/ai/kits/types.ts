// Composer kits — the per-framework half of the offline page composer.
//
// Each kit turns the composer's intent (a button, a field, a data table…) into
// that framework's own markup. A kit lives in its own module and is discovered
// by id, so frameworks never import one another.

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'muted'
export type ButtonKind = 'primary' | 'default' | 'ghost'

export interface TableRow {
  name: string
  plan: string
  amount: string
  status: string
  ok: boolean
}

export interface TableSpec {
  headers: { customer: string; plan: string; amount: string; status: string; actions: string }
  rows: TableRow[]
  count: string
  view: string
  edit: string
  prev: string
  next: string
}

export interface FormSpec {
  title: string
  /** Already-rendered `field(...)` blocks, joined by the block. */
  fields: string
  /** Already-rendered field carrying the textarea. */
  note: string
  /** Button row. */
  actions: string
}

export interface StepItem {
  title: string
  desc: string
  done: boolean
}

export interface StepsSpec {
  title: string
  items: StepItem[]
}

export interface ComposerKit {
  id: string
  button(label: string, kind?: ButtonKind): string
  tag(label: string, tone?: Tone): string
  field(label: string, control: string): string
  input(placeholder: string): string
  textarea(placeholder: string): string
  select(items: string[]): string
  form(spec: FormSpec): string
  table(spec: TableSpec): string
  steps(spec: StepsSpec): string
  /** Component cheat-sheet injected into the endpoint prompt. */
  cheatSheet: string
}

/** Timeline card shared by kits without a native stepper in the generated page. */
export function neutralSteps({ title, items }: StepsSpec): string {
  return `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${title}</div>
      <div class="pp-stack" style="gap:0">
        ${items
          .map(
            (st, i) => `<div class="pp-row" style="align-items:flex-start;gap:12px;padding:10px 0;border-bottom:${i < items.length - 1 ? '1px solid var(--app-border)' : 'none'}">
          <span class="pp-avatar" :style="{ background: ${st.done ? "'var(--app-primary)'" : "'var(--app-primary-soft)'"}, color: ${st.done ? "'var(--app-on-primary)'" : "'var(--app-primary)'"} }">
            ${st.done ? '✓' : i + 1}
          </span>
          <div>
            <div style="font-weight:600">${st.title}</div>
            <div class="pp-sub">${st.desc}</div>
          </div>
        </div>`,
          )
          .join('\n')}
      </div>
    </section>`
}

/** Neutral `<table>` used by kits without a page-ready data grid. */
export function neutralTable(spec: TableSpec): string {
  const head = `<tr><th>${spec.headers.customer}</th><th>${spec.headers.plan}</th><th>${spec.headers.amount}</th><th>${spec.headers.status}</th><th></th></tr>`
  const rows = spec.rows
    .map(
      (r) => `<tr>
            <td><div class="pp-cell-name"><span class="pp-avatar">${r.name.slice(0, 1)}</span>${r.name}</div></td>
            <td>${r.plan}</td>
            <td>${r.amount}</td>
            <td><span class="pp-badge" :class="${r.ok ? "'pp-badge--success'" : "'pp-badge--muted'"}">${r.status}</span></td>
            <td style="text-align:right"><button class="pp-btn pp-btn--ghost">${spec.view}</button></td>
          </tr>`,
    )
    .join('\n')
  return `<section class="pp-card" style="padding:0;overflow:hidden;margin-bottom:16px">
      <table class="pp-table">
        <thead>${head}</thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${spec.count}</span>
        <div class="pp-row"><button class="pp-btn pp-btn--ghost">${spec.prev}</button><button class="pp-btn pp-btn--ghost">${spec.next}</button></div>
      </div>
    </section>`
}