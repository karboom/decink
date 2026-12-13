import type { ThemeDoc } from '../core/ir'

export type Support = 'native' | 'approx' | 'unsupported'

export interface ControlOption {
  label: string
  value: string | number | boolean
}

export interface ControlDescriptor {
  key: string // dotted IR path, e.g. "colors.primary"
  group: string
  label: string
  kind: 'color' | 'select' | 'range' | 'toggle' | 'text'
  default: unknown
  options?: ControlOption[]
  min?: number
  max?: number
  step?: number
  tokens?: string[]
  support: Record<string, Support>
}

export interface CapabilityManifest {
  id: string
  label: string
  libraryVersion: string
  /** Sandbox entry (html file at the project root) rendered in the preview iframe. */
  sandbox: string
  /** false → listed in the framework switcher as "coming soon". */
  ready?: boolean
  /**
   * Runtime family. The studio groups the framework picker by it, so the same
   * design system's Vue and React ports sit in separate sections. Defaults to
   * `vue` (the original six sandboxes).
   */
  runtime?: 'vue' | 'react'
  controls: ControlDescriptor[]
  componentGallery: string[]
  /**
   * Dialect the generated page is written in. `vue` (default) is compiled at
   * runtime by the Vue sandbox; `jsx` is compiled by the React sandbox; `none`
   * means the sandbox has no page runtime yet, so the host must not ask the
   * model for a page and must hide the「自定义」tab.
   */
  pageSyntax?: 'vue' | 'jsx' | 'none'
  /** View tabs this sandbox can actually render. Missing → all presets. */
  presets?: string[]
  /**
   * Sandbox documents from a different runtime (React) are served without
   * `allow-same-origin`: model-authored code then runs in an opaque origin and
   * cannot reach the studio's localStorage (where the API key lives).
   */
  isolated?: boolean
}

export interface CompileResult {
  css: string
  config?: string
  /** Filename for the `config` payload (each library wants a different one). */
  configFile?: string
  notes?: string[]
}

export interface ThemeAdapter {
  id: string
  capabilities: CapabilityManifest
  compile(ir: ThemeDoc): CompileResult
  /** Runs inside the sandbox; applies the resolved theme to the document root. */
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }): void
}