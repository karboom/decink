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
  controls: ControlDescriptor[]
  componentGallery: string[]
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