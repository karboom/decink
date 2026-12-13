import type { ThemeAdapter } from './types'
import nuxtuiAdapter from './nuxtui'
import elementAdapter from './element'
import primeAdapter from './prime'
import tdesignAdapter from './tdesign'
import shadcnAdapter from './shadcn'
import antdAdapter from './antd'
import reactShadcnAdapter from './react-shadcn'
import reactAntdAdapter from './react-antd'

// Registration is explicit on purpose: adapters never import one another, and
// this list is also consumed by the docs build, which does not run Vite's
// `import.meta.glob` transform. Add a framework = add its adapter file + one
// line here (order = picker order).
export const adapterList: ThemeAdapter[] = [
  nuxtuiAdapter,
  elementAdapter,
  primeAdapter,
  tdesignAdapter,
  shadcnAdapter,
  antdAdapter,
  reactShadcnAdapter,
  reactAntdAdapter,
]

export const adapters: Record<string, ThemeAdapter> = Object.fromEntries(adapterList.map((a) => [a.id, a]))

export function getAdapter(id: string | null | undefined): ThemeAdapter {
  return (id && adapters[id]) || nuxtuiAdapter
}

export type { ThemeAdapter } from './types'
