import { inject, provide, ref, type InjectionKey, type Ref } from 'vue'
import type { PagePayload } from '../core/protocol'

/** Injected by PreviewApp so the custom page can read the generated template. */
const PAGE_KEY: InjectionKey<Ref<PagePayload>> = Symbol('preview-page')

export function providePage(page: Ref<PagePayload>) {
  provide(PAGE_KEY, page)
}

/** Falls back to an empty page when the sandbox runs standalone. */
export function usePage(): Ref<PagePayload> {
  return inject(PAGE_KEY) ?? ref<PagePayload>({ title: '', sfc: '', pageId: '', framework: undefined })
}

export type { PagePayload }
