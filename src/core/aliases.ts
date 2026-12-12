// Framework-neutral semantic tokens used by preset business pages.
// Both adapters write these in runtimeApply so a single set of page templates
// themes correctly under Nuxt UI or Element Plus.
//
// Values are read from the derived theme, so presets pages inherit the same
// tinted surfaces, text ladder and hue-tinted shadows as the component gallery.

import { resolveDoc, type ThemeDoc } from './ir'
import { deriveTheme, hslifyVars } from './theme-derive'
import { mixOklab } from './color'

function cssBlock(selector: string, vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')
  return `${selector} {\n${body}\n}`
}

export function appAliasVars(doc: ThemeDoc, dark = false): Record<string, string> {
  const d = resolveDoc(doc)
  const t = d.typography ?? {}
  const { vars } = deriveTheme(d, dark ? 'dark' : 'light')
  const primary = vars['--ui-primary']
  const active = vars['--ui-primary-active'] ?? primary
  const deep = mixOklab(active, '#000000', 0.35)

  return hslifyVars({
    '--app-primary': primary,
    '--app-primary-text': vars['--ui-primary-text'],
    '--app-on-primary': vars['--ui-on-primary'],
    '--app-primary-soft': vars['--ui-primary-soft'],
    '--app-primary-softer': mixOklab(vars['--ui-bg'], primary, dark ? 0.1 : 0.06),
    '--app-primary-strong': active,
    '--app-primary-grad': vars['--ui-grad'] ?? `linear-gradient(120deg, ${primary}, ${active})`,
    '--app-grad': vars['--ui-grad'] ?? `linear-gradient(120deg, ${primary}, ${active})`,
    '--app-btn-fill': vars['--ui-btn-fill'] ?? primary,
    '--app-blur': vars['--ui-blur'] ?? 'none',
    '--app-primary-grad-deep': `linear-gradient(160deg, ${active}, ${deep})`,
    '--app-ring': vars['--ui-ring'],
    '--app-success': vars['--ui-success'],
    '--app-on-success': vars['--ui-on-success'],
    '--app-warning': vars['--ui-warning'],
    '--app-on-warning': vars['--ui-on-warning'],
    '--app-danger': vars['--ui-danger'],
    '--app-on-danger': vars['--ui-on-danger'],
    '--app-info': vars['--ui-info'],
    '--app-on-info': vars['--ui-on-info'],
    '--app-radius': vars['--ui-radius'],
    '--app-radius-sm': vars['--ui-radius-sm'],
    '--app-radius-lg': vars['--ui-radius-round'],
    '--app-border-width': vars['--ui-border-width'],
    '--app-border-style': vars['--ui-border-style'],
    '--app-control-pad-y': vars['--ui-control-pad-y'],
    '--app-control-pad-x': vars['--ui-control-pad-x'],
    '--app-card-pad': vars['--ui-card-pad'],
    '--app-gap': vars['--ui-gap'],
    '--app-ease': vars['--ui-ease'],
    '--app-label-transform': vars['--ui-label-transform'],
    '--app-label-tracking': vars['--ui-label-tracking'],
    '--app-letter-spacing-heading': vars['--ui-letter-spacing-heading'],
    '--app-shadow': vars['--ui-shadow'],
    '--app-shadow-sm': vars['--ui-shadow-sm'],
    '--app-shadow-lg': vars['--ui-shadow-lg'],
    '--app-font': vars['--ui-font-sans'],
    '--app-font-display': vars['--ui-font-display'],
    '--app-heading-weight': vars['--ui-heading-weight'],
    '--app-font-size': vars['--ui-font-size'],
    '--app-letter-spacing': vars['--ui-letter-spacing'],
    '--app-line-height': vars['--ui-line-height'],
    '--app-duration': vars['--ui-transition-duration'],
    '--app-bg': vars['--ui-bg'],
    '--app-surface': vars['--ui-bg-raised'],
    '--app-surface-2': vars['--ui-bg-muted'],
    '--app-surface-3': vars['--ui-bg-sunken'],
    '--app-border': vars['--ui-border'],
    '--app-border-subtle': vars['--ui-border-subtle'],
    '--app-border-strong': vars['--ui-border-strong'],
    '--app-text': vars['--ui-text'],
    '--app-text-muted': vars['--ui-text-muted'],
    '--app-text-subtle': vars['--ui-text-subtle'],
    '--app-text-disabled': vars['--ui-text-disabled'],
  })
}

/**
 * Emit the `--app-*` semantic tokens as CSS so an exported theme also themes the
 * preset business pages — not just the framework's native tokens. Includes a
 * `.dark` block so the exported stylesheet restores the dark variant too.
 */
export function appAliasCss(doc: ThemeDoc): string {
  return [
    '/* semantic tokens for preset pages (framework-neutral) */',
    cssBlock(':root', appAliasVars(doc, false)),
    cssBlock('.dark', appAliasVars(doc, true)),
  ].join('\n\n')
}

export function applyAppAliases(doc: ThemeDoc | null, dark = false): void {
  if (typeof document === 'undefined') return
  if (!doc) return
  const root = document.documentElement
  for (const [k, v] of Object.entries(appAliasVars(doc, dark))) root.style.setProperty(k, v)
}