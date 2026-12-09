import { nuxtuiAdapter } from './nuxtui'
import { elementAdapter } from './element'
import type { ThemeAdapter } from './types'

export const adapters: Record<string, ThemeAdapter> = {
  [nuxtuiAdapter.id]: nuxtuiAdapter,
  [elementAdapter.id]: elementAdapter,
}

export const adapterList = [nuxtuiAdapter, elementAdapter]

export function getAdapter(id: string | null | undefined): ThemeAdapter {
  return (id && adapters[id]) || nuxtuiAdapter
}

export type { ThemeAdapter } from './types'