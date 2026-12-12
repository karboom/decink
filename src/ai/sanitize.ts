import type { ThemeDoc } from '../core/ir'
import type { ControlDescriptor } from '../adapter/types'
import { getPath, setPath } from '../core/path'
import { ensureContrast, parseColor, toHsl } from '../core/contrast'
import { validateThemeDoc } from '../core/schema'

export interface SanitizeResult {
  doc: ThemeDoc
  rejected: string[]
  clamped: string[]
  adjusted: string[]
}

/** Store every color in the IR's hsl() notation, whatever the model sent. */
function asHsl(value: string): string {
  return toHsl(value) ?? value
}

function clamp(n: number, min?: number, max?: number): number {
  let v = n
  if (min != null) v = Math.max(min, v)
  if (max != null) v = Math.min(max, v)
  return v
}

/**
 * Turn an untrusted raw patch (e.g. from a model) into a valid sparse ThemeDoc:
 * whitelist keys against descriptors, clamp numbers, coerce valid colors,
 * reject everything else, and auto-fix low-contrast colors.
 */
export function sanitizePatch(raw: unknown, controls: ControlDescriptor[]): SanitizeResult {
  const rejected: string[] = []
  const clamped: string[] = []
  const adjusted: string[] = []
  let doc: ThemeDoc = { version: 1 }

  if (!raw || typeof raw !== 'object') {
    return { doc, rejected: ['patch is not an object'], clamped, adjusted }
  }

  for (const control of controls) {
    const rawVal = getPath(raw as Record<string, unknown>, control.key)
    if (rawVal === undefined) continue

    if (control.kind === 'color') {
      if (typeof rawVal !== 'string' || !parseColor(rawVal)) {
        rejected.push(`${control.key}: invalid color`)
        continue
      }
      doc = setPath(doc as unknown as Record<string, unknown>, control.key, asHsl(rawVal)) as unknown as ThemeDoc
    } else if (control.kind === 'range') {
      if (typeof rawVal !== 'number' || Number.isNaN(rawVal)) {
        rejected.push(`${control.key}: not a number`)
        continue
      }
      const c = clamp(rawVal, control.min, control.max)
      if (c !== rawVal) clamped.push(`${control.key}: ${rawVal} -> ${c}`)
      doc = setPath(doc as unknown as Record<string, unknown>, control.key, c) as unknown as ThemeDoc
    } else if (control.kind === 'select' || control.kind === 'toggle') {
      const opts = control.options?.map((o) => o.value)
      if (opts && !opts.includes(rawVal as never)) {
        rejected.push(`${control.key}: value not in options`)
        continue
      }
      doc = setPath(doc as unknown as Record<string, unknown>, control.key, rawVal) as unknown as ThemeDoc
    } else if (control.kind === 'text') {
      if (typeof rawVal !== 'string') {
        rejected.push(`${control.key}: not a string`)
        continue
      }
      doc = setPath(doc as unknown as Record<string, unknown>, control.key, rawVal) as unknown as ThemeDoc
    }
  }

  // Reject any unknown top-level keys that were present in the raw patch.
  const knownRoots = new Set(controls.map((c) => c.key.split('.')[0]))
  for (const key of Object.keys(raw as Record<string, unknown>)) {
    if (!knownRoots.has(key) && key !== 'version') rejected.push(`${key}: unknown field`)
  }

  // Contrast guardrail: brand colors must stay visible on the actual page
  // surface, and body text must be readable on it.
  const surface = doc.surface ?? {}
  const bg = surface.base ?? 'hsl(0 0% 100%)'
  const colors = (doc.colors ?? {}) as Record<string, string>
  for (const [role, val] of Object.entries(colors)) {
    const fixed = asHsl(ensureContrast(val, bg, 3))
    if (fixed !== val) {
      adjusted.push(`colors.${role}: ${val} -> ${fixed} (contrast)`)
      colors[role] = fixed
    }
  }
  if (Object.keys(colors).length) doc.colors = colors as ThemeDoc['colors']

  if (surface.base && surface.text) {
    const fixed = asHsl(ensureContrast(surface.text, surface.base, 4.5))
    if (fixed !== surface.text) {
      adjusted.push(`surface.text: ${surface.text} -> ${fixed} (contrast)`)
      doc.surface = { ...surface, text: fixed }
    }
  }

  // Gradient stops are fills, so hold them to the same visibility floor.
  const gradient = doc.gradient
  if (gradient) {
    for (const stop of ['from', 'to'] as const) {
      const val = gradient[stop]
      if (!val) continue
      const fixed = asHsl(ensureContrast(val, bg, 3))
      if (fixed !== val) {
        adjusted.push(`gradient.${stop}: ${val} -> ${fixed} (contrast)`)
        gradient[stop] = fixed
      }
    }
    doc.gradient = gradient
  }

  const validated = validateThemeDoc(doc)
  if (!validated.ok) {
    return { doc: { version: 1 }, rejected: [...rejected, ...validated.issues], clamped, adjusted }
  }
  return { doc: validated.doc, rejected, clamped, adjusted }
}