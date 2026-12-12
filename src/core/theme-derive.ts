// Derives the full semantic token set from the sparse ThemeDoc seeds.
//
// Everything a theme needs in order to look designed — on-colors, text ladder,
// tinted surfaces, borders, hue-tinted shadows and a dark variant — is computed
// here, so presets only declare intent (a few seeds + shape + type) instead of
// enumerating dozens of hexes.

import {
  resolveDoc,
  type Density,
  type EasingName,
  type ShadowScale,
  type ThemeDoc,
} from './ir'
import { contrastRatio, ensureContrast, toHsl } from './contrast'
import { hexToOklch, mixOklab, oklchToHex, ramp, tintWith, withAlpha, type Ramp } from './color'

export type Mode = 'light' | 'dark'

const WHITE = '#ffffff'
const INK = '#0b0b0c'

const ROLE_KEYS = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'] as const
type RoleKey = (typeof ROLE_KEYS)[number]

export const DEFAULT_SANS =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', Roboto, sans-serif"

function onColor(bg: string, min = 4.5): string {
  const white = contrastRatio(WHITE, bg)
  const ink = contrastRatio(INK, bg)
  const pick = white >= ink ? WHITE : INK
  return contrastRatio(pick, bg) >= min ? pick : ensureContrast(pick, bg, min)
}

/**
 * Nudge the fill (not the foreground) until white/ink text on it reaches 4.5:1.
 * ensureContrast cannot help when the foreground is already pure white/black.
 */
function withReadableOn(base: string, mode: Mode): string {
  if (contrastRatio(onColor(base), base) >= 4.5) return base
  const { l, c, h } = hexToOklch(base)
  for (let i = 1; i <= 10; i++) {
    const next = mode === 'light' ? Math.max(0.18, l - i * 0.03) : Math.min(0.92, l + i * 0.03)
    const candidate = oklchToHex({ l: next, c, h })
    if (contrastRatio(onColor(candidate), candidate) >= 4.5) return candidate
  }
  return base
}

/**
 * Keep the brand hue but guarantee the color is visible on the surface.
 * Adjusts OKLCH lightness stepwise (instead of mixing toward pure black/white)
 * so a wine red stays wine red in dark mode rather than turning grey.
 */
function surfaceColor(hex: string, bg: string, min = 3): string {
  if (contrastRatio(hex, bg) >= min) return hex
  const { l, c, h } = hexToOklch(hex)
  const towardWhite = hexToOklch(bg).l < 0.5
  for (let i = 1; i <= 12; i++) {
    const next = towardWhite ? Math.min(0.97, l + i * 0.045) : Math.max(0.12, l - i * 0.045)
    const candidate = oklchToHex({ l: next, c, h })
    if (contrastRatio(candidate, bg) >= min) return candidate
  }
  return ensureContrast(hex, bg, min)
}

function surfaces(doc: ThemeDoc, mode: Mode, neutral: Ramp, primarySeed: string) {
  const s = doc.surface ?? {}
  const tone = doc.elevation?.style === 'tonal'
  const glass = (s.material ?? 'solid') === 'glass'
  const tint = (base: string, amount: number) => mixOklab(base, primarySeed, amount)

  let bg: string
  let muted: string
  let raised: string
  let sunken: string
  let border: string
  let borderSubtle: string
  let borderStrong: string

  if (mode === 'light') {
    bg = s.base ?? mixOklab(WHITE, neutral[100], 0.55)
    muted = s.muted ?? mixOklab(bg, neutral[200], 0.5)
    raised = mixOklab(bg, WHITE, 0.85)
    sunken = mixOklab(bg, neutral[200], 0.7)
    border = s.border ?? mixOklab(bg, neutral[500], 0.3)
    borderSubtle = mixOklab(bg, neutral[500], 0.16)
    borderStrong = mixOklab(bg, neutral[500], 0.46)
    if (tone) {
      raised = tint(bg, 0.05)
      muted = tint(bg, 0.09)
      sunken = tint(bg, 0.13)
    }
  } else {
    bg = mixOklab(neutral[950], '#000000', 0.18)
    muted = mixOklab(bg, neutral[100], 0.06)
    raised = mixOklab(bg, neutral[100], 0.1)
    sunken = mixOklab(bg, '#000000', 0.35)
    border = mixOklab(bg, neutral[100], 0.16)
    borderSubtle = mixOklab(bg, neutral[100], 0.1)
    borderStrong = mixOklab(bg, neutral[100], 0.28)
    if (tone) {
      raised = tint(bg, 0.14)
      muted = tint(bg, 0.2)
      sunken = tint(bg, 0.26)
    }
  }

  if (glass) {
    raised = withAlpha(raised, mode === 'light' ? 0.66 : 0.55)
    muted = withAlpha(muted, mode === 'light' ? 0.6 : 0.5)
  }

  return { bg, muted, raised, sunken, border, borderSubtle, borderStrong, glass }
}

function texts(doc: ThemeDoc, mode: Mode, neutral: Ramp, bg: string) {
  if (mode === 'light') {
    return {
      text: doc.surface?.text ?? neutral[900],
      muted: ensureContrast(neutral[600], bg, 4.5),
      subtle: ensureContrast(neutral[500], bg, 3),
      disabled: ensureContrast(neutral[400], bg, 2),
    }
  }
  return {
    text: ensureContrast(mixOklab(neutral[50], WHITE, 0.35), bg, 4.5),
    muted: ensureContrast(neutral[400], bg, 4.5),
    subtle: ensureContrast(neutral[500], bg, 3),
    disabled: ensureContrast(neutral[700], bg, 2),
  }
}

type ElevationStyle = 'soft' | 'flat' | 'offset' | 'tonal' | 'dual'

const OFFSET_FACTOR: Record<ShadowScale, number> = {
  none: 0,
  sm: 0.6,
  md: 1,
  lg: 1.6,
  xl: 2.2,
}

/**
 * Shadow *character* matters as much as the scale: soft blur reads corporate,
 * flat reads editorial, hard offset reads Memphis / sticker.
 */
function shadowScale(doc: ThemeDoc, mode: Mode, neutral: Ramp): Record<ShadowScale, string> {
  const style: ElevationStyle = doc.elevation?.style ?? 'soft'
  const ink = mode === 'light' ? neutral[900] : '#000000'

  if (style === 'flat' || style === 'tonal') {
    return { none: 'none', sm: 'none', md: 'none', lg: 'none', xl: 'none' }
  }

  if (style === 'dual') {
    const unit = doc.elevation?.offset ?? 8
    const shade = withAlpha(ink, mode === 'light' ? 0.16 : 0.7)
    const light = withAlpha('#ffffff', mode === 'light' ? 0.85 : 0.05)
    const pair = (scale: ShadowScale) => {
      const x = Math.max(1, Math.round(unit * OFFSET_FACTOR[scale]))
      return `${x}px ${x}px ${x * 2}px ${shade}, -${x}px -${x}px ${x * 2}px ${light}`
    }
    return { none: 'none', sm: pair('sm'), md: pair('md'), lg: pair('lg'), xl: pair('xl') }
  }

  if (style === 'offset') {
    const unit = doc.elevation?.offset ?? 5
    const hardInk = mixOklab(ink, '#000000', 0.45)
    const hard = (scale: ShadowScale) => {
      const o = Math.round(unit * OFFSET_FACTOR[scale])
      return o > 0 ? `${o}px ${o}px 0 0 ${hardInk}` : 'none'
    }
    return { none: 'none', sm: hard('sm'), md: hard('md'), lg: hard('lg'), xl: hard('xl') }
  }

  const k = mode === 'light' ? 1 : 1.7
  const a = (v: number) => Math.min(1, v * k)
  return {
    none: 'none',
    sm: `0 1px 2px ${withAlpha(ink, a(0.05))}, 0 1px 3px ${withAlpha(ink, a(0.08))}`,
    md: `0 1px 2px ${withAlpha(ink, a(0.04))}, 0 10px 24px -10px ${withAlpha(ink, a(0.14))}`,
    lg: `0 2px 4px ${withAlpha(ink, a(0.05))}, 0 22px 44px -18px ${withAlpha(ink, a(0.2))}`,
    xl: `0 4px 8px ${withAlpha(ink, a(0.06))}, 0 34px 64px -24px ${withAlpha(ink, a(0.26))}`,
  }
}

const DENSITY: Record<Density, { padY: number; padX: number; card: number; gap: number }> = {
  compact: { padY: 6, padX: 10, card: 12, gap: 8 },
  cozy: { padY: 9, padX: 14, card: 16, gap: 12 },
  airy: { padY: 12, padX: 18, card: 22, gap: 16 },
}

const EASING: Record<EasingName, string> = {
  linear: 'linear',
  ease: 'ease',
  'ease-out': 'ease-out',
  standard: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  expressive: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
}

export interface DerivedTheme {
  mode: Mode
  vars: Record<string, string>
  neutral: Ramp
  primary: Ramp
  shadows: Record<ShadowScale, string>
  surfaceBg: string
}

/**
 * Resolve a sparse doc into the complete CSS custom-property set for one mode.
 * Later writes win, so `tokens.light` / `tokens.dark` can override anything.
 */
export function deriveTheme(docInput: ThemeDoc, mode: Mode = 'light'): DerivedTheme {
  const doc = resolveDoc(docInput)
  const c = doc.colors ?? {}
  const t = doc.typography ?? {}
  const r = doc.radius ?? {}

  const primarySeed = c.primary ?? 'hsl(217 91% 60%)'
  const neutralSeed = c.neutral ?? 'hsl(215 16% 47%)'

  // Neutrals carry a whisper of the brand hue; pure gray is the tell of a
  // default palette. Achromatic seeds (Swiss) stay almost pure.
  const neutralChroma = hexToOklch(neutralSeed).c
  const tint = neutralChroma < 0.02 ? 0.03 : 0.08
  const neutral = ramp(tintWith(neutralSeed, primarySeed, tint))
  const primary = ramp(primarySeed)

  const surface = surfaces(doc, mode, neutral, primarySeed)
  const text = texts(doc, mode, neutral, surface.bg)
  const shadows = shadowScale(doc, mode, neutral)

  const density = DENSITY[doc.density ?? 'cozy']
  const border = doc.border ?? {}
  const borderStyle = border.style ?? 'solid'
  const borderWidth = borderStyle === 'double' ? Math.max(3, border.width ?? 1) : (border.width ?? 1)
  const easing = EASING[doc.motion?.easing ?? 'ease-out']

  const vars: Record<string, string> = {
    '--ui-neutral': neutralSeed,
    '--ui-bg': surface.bg,
    '--ui-bg-muted': surface.muted,
    '--ui-bg-raised': surface.raised,
    '--ui-bg-sunken': surface.sunken,
    // Nuxt UI's own semantic aliases (used by UCard/UDialog internals).
    '--ui-bg-elevated': surface.raised,
    '--ui-bg-accented': surface.sunken,
    '--ui-bg-inverted': text.text,
    '--ui-blur': surface.glass ? 'saturate(180%) blur(20px)' : 'none',
    '--ui-material': surface.glass ? 'glass' : 'solid',
    // How strong the aurora field behind glass surfaces is (tokens can tune it).
    '--ui-aura-opacity': '0.55',
    '--ui-border': surface.border,
    '--ui-border-subtle': surface.borderSubtle,
    '--ui-border-strong': surface.borderStrong,
    '--ui-border-muted': surface.borderSubtle,
    '--ui-border-accented': surface.borderStrong,
    '--ui-border-inverted': text.text,
    '--ui-text': text.text,
    '--ui-text-muted': text.muted,
    '--ui-text-subtle': text.subtle,
    '--ui-text-disabled': text.disabled,
    '--ui-text-highlighted': text.text,
    '--ui-text-toned': text.muted,
    '--ui-text-dimmed': text.subtle,
    '--ui-text-inverted': surface.bg,
    '--ui-shadow': shadows[doc.shadow ?? 'md'],
    '--ui-shadow-sm': shadows.sm,
    '--ui-shadow-lg': shadows.lg,
    '--ui-shadow-xl': shadows.xl,
    '--ui-font-sans': t.sans ?? DEFAULT_SANS,
    '--ui-font-display': t.display ?? t.sans ?? DEFAULT_SANS,
    '--ui-font-mono': t.mono ?? "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    '--ui-font-size': `${t.fontSizeBase ?? 16}px`,
    '--ui-line-height': String(t.lineHeight ?? 1.55),
    '--ui-letter-spacing': `${t.letterSpacing ?? 0}px`,
    '--ui-heading-weight': String(t.headingWeight ?? 600),
    '--ui-letter-spacing-heading': t.headingTracking ? `${t.headingTracking}em` : 'normal',
    '--ui-label-transform': t.labelTransform ?? 'none',
    '--ui-label-tracking': `${t.labelTracking ?? 0.06}em`,
    '--ui-radius': `${r.base ?? 8}px`,
    '--ui-radius-sm': `${r.small ?? 4}px`,
    '--ui-radius-round': `${r.round ?? 12}px`,
    '--ui-border-width': `${borderWidth}px`,
    '--ui-border-style': borderStyle,
    '--ui-control-pad-y': `${density.padY}px`,
    '--ui-control-pad-x': `${density.padX}px`,
    '--ui-card-pad': `${density.card}px`,
    '--ui-gap': `${density.gap}px`,
    '--ui-transition-duration': `${doc.motion?.duration ?? 150}ms`,
    '--ui-ease': easing,
  }

  for (const role of ROLE_KEYS) {
    const seed = c[role]
    if (!seed) continue
    // 3.2:1 is the practical floor for brand fills/links without flattening the hue.
    const base = withReadableOn(surfaceColor(seed, surface.bg, 3.2), mode)
    vars[`--ui-${role}`] = base
    // Text-sized usage (links, alert copy) needs the stricter 4.5:1 ratio.
    vars[`--ui-${role}-text`] = surfaceColor(seed, surface.bg, 4.5)
    vars[`--ui-on-${role}`] = onColor(base)
    vars[`--ui-${role}-hover`] = mixOklab(base, mode === 'light' ? '#000000' : WHITE, 0.1)
    vars[`--ui-${role}-active`] = mixOklab(base, mode === 'light' ? '#000000' : WHITE, 0.18)
    vars[`--ui-${role}-soft`] = mixOklab(surface.bg, base, mode === 'light' ? 0.12 : 0.18)
  }

  const primaryBase = vars['--ui-primary']
  if (primaryBase) {
    vars['--ui-ring'] = withAlpha(primaryBase, 0.32)
    vars['--ui-primary-soft'] = vars['--ui-primary-soft'] ?? mixOklab(surface.bg, primaryBase, 0.12)
  }

  const gradient = doc.gradient
  if (gradient?.from && gradient?.to) {
    const css = `linear-gradient(${gradient.angle ?? 135}deg, ${gradient.from}, ${gradient.to})`
    vars['--ui-grad'] = css
    vars['--ui-btn-fill'] = css
  }

  const overrides = doc.tokens?.[mode]
  if (overrides) Object.assign(vars, overrides)

  return { mode, vars: hslifyVars(vars), neutral, primary, shadows, surfaceBg: surface.bg }
}

/** Any color literal inside a token value — hex, rgb(), hsl(). */
const COLOR_IN_VALUE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\)/g

/**
 * Re-express every color in the token set as hsl(), the IR's default notation.
 * Shadow strings, `color-mix()` arguments and gradients are rewritten in place,
 * so the preview, the exported CSS and theme.json all read in hsl.
 */
export function hslifyVars(vars: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(vars)) {
    out[key] = value.replace(COLOR_IN_VALUE, (match) => toHsl(match) ?? match)
  }
  return out
}

export function themeVars(doc: ThemeDoc, mode: Mode = 'light'): Record<string, string> {
  return deriveTheme(doc, mode).vars
}

export { onColor }
export type { RoleKey }