// View switch shared by both React sandboxes: the component wall by default,
// the AI-generated page on the「自定义」tab.
//
// `boot()` passes the whole `SandboxState` down, so a preset change arrives as
// just another re-render; the page payload itself is part of the state too
// (see the `applyPage` branch in boot.tsx).

import type { ComponentType } from 'react'
import { CustomPage } from './CustomPage'
import type { PageRegistry } from './page-compiler'
import type { SandboxState } from './boot'

/** Mirrors `CUSTOM_ID` in `src/preview/presets/meta.ts` (no vue imports here). */
const CUSTOM_ID = 'custom'

export function SandboxRoot({
  Wall,
  registry,
  ...state
}: SandboxState & { Wall: ComponentType<SandboxState>; registry: PageRegistry }) {
  if (state.preset === CUSTOM_ID) return <CustomPage page={state.page} registry={registry} />
  return <Wall {...state} />
}
