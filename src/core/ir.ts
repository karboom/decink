// Framework-agnostic Theme Document (IR). Sparse: only store diffs from defaults.

export type ColorRole =
  | 'primary'
  | 'neutral'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

export type ShadowScale = 'none' | 'sm' | 'md' | 'lg' | 'xl'
export type BorderStyle = 'solid' | 'double'
/** soft blur · flat (editorial) · offset (Memphis) · tonal (Material) · dual (Neumorphism) */
export type ElevationStyle = 'soft' | 'flat' | 'offset' | 'tonal' | 'dual'
export type SurfaceMaterial = 'solid' | 'glass'
export type Density = 'compact' | 'cozy' | 'airy'
export type EasingName = 'linear' | 'ease' | 'ease-out' | 'standard' | 'expressive'
export type LabelTransform = 'none' | 'uppercase'

export interface ThemeDoc {
  version: 1
  colors?: Partial<Record<ColorRole, string>>
  radius?: { base?: number; small?: number; round?: number }
  shadow?: ShadowScale
  /** Stroke language: width in px + CSS border-style. */
  border?: { width?: number; style?: BorderStyle }
  /** Shadow character: soft blur, none, or hard offset (Memphis-style). */
  elevation?: { style?: ElevationStyle; offset?: number }
  density?: Density
  typography?: {
    sans?: string
    mono?: string
    /** Heading / display face. Falls back to `sans` when unset. */
    display?: string
    fontSizeBase?: number
    lineHeight?: number
    letterSpacing?: number
    headingWeight?: number
    /** Heading tracking in em. Negative tightens. */
    headingTracking?: number
    /** Micro-label (table headers, section labels) casing. */
    labelTransform?: LabelTransform
    /** Micro-label tracking in em. */
    labelTracking?: number
  }
  surface?: {
    base?: string
    muted?: string
    border?: string
    text?: string
    /** solid surfaces, or translucent glass (Apple HIG / Fluent acrylic). */
    material?: SurfaceMaterial
  }
  /** Accent gradient for primary fills (Y2K / Stripe / Linear). */
  gradient?: { from?: string; to?: string; angle?: number }
  motion?: { duration?: number; easing?: EasingName }
  tokens?: { light?: Record<string, string>; dark?: Record<string, string> }
  custom?: Record<string, Record<string, unknown>>
}

/** The fully-populated default doc. Sparse ThemeDoc stores only diffs against this.
 *
 *  Colors are written in hsl() — the tool's default notation. Hex and rgb() are
 *  still accepted by the schema and by every parser, so presets, imports and
 *  docs saved before this change keep working. */
export const defaultDoc: ThemeDoc = {
  version: 1,
  colors: {
    primary: 'hsl(217 91% 60%)',
    neutral: 'hsl(215 16% 47%)',
    secondary: 'hsl(258 90% 66%)',
    success: 'hsl(142 71% 45%)',
    warning: 'hsl(38 92% 50%)',
    danger: 'hsl(0 84% 60%)',
    info: 'hsl(199 89% 48%)',
  },
  radius: { base: 8, small: 4, round: 12 },
  shadow: 'md',
  border: { width: 1, style: 'solid' },
  elevation: { style: 'soft', offset: 5 },
  density: 'cozy',
  typography: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', Roboto, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    display: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', Roboto, sans-serif",
    fontSizeBase: 16,
    lineHeight: 1.55,
    letterSpacing: 0,
    headingWeight: 600,
    headingTracking: 0,
    labelTransform: 'none',
    labelTracking: 0.06,
  },
  motion: { duration: 150, easing: 'ease-out' },
  tokens: { light: {}, dark: {} },
}

export const emptyDoc = (): ThemeDoc => ({ version: 1 })

type Json = unknown

function deepEqual(a: Json, b: Json): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** Recursively produce a sparse patch: only keys whose value differs from `base`. */
export function diffAgainst(base: Json, value: Json): Json {
  if (Array.isArray(base) || Array.isArray(value)) {
    return deepEqual(base, value) ? undefined : value
  }
  if (
    base &&
    value &&
    typeof base === 'object' &&
    typeof value === 'object'
  ) {
    const out: Record<string, Json> = {}
    const keys = new Set([...Object.keys(base), ...Object.keys(value)])
    for (const key of keys) {
      const bv = (base as Record<string, Json>)[key]
      const vv = (value as Record<string, Json>)[key]
      const d = diffAgainst(bv, vv)
      if (d !== undefined) out[key] = d
    }
    return Object.keys(out).length ? out : undefined
  }
  return base === value ? undefined : value
}

/** Deep-merge a sparse patch into a target (immutable). */
export function mergePatch<T extends object>(target: T, patch: Partial<T> | undefined): T {
  if (!patch) return target
  const out: Record<string, Json> = { ...(target as Record<string, Json>) }
  for (const [key, value] of Object.entries(patch)) {
    const cur = out[key]
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      cur &&
      typeof cur === 'object' &&
      !Array.isArray(cur)
    ) {
      out[key] = mergePatch(cur as object, value as object)
    } else if (value !== undefined) {
      out[key] = value
    }
  }
  return out as T
}

/** Expand a sparse doc into a full doc using defaults. */
export function resolveDoc(sparse: ThemeDoc): ThemeDoc {
  return mergePatch(structuredClone(defaultDoc), sparse)
}

/** Collapse a full doc back to a sparse doc (diff against defaults). */
export function sparseOf(full: ThemeDoc): ThemeDoc {
  const d = diffAgainst(defaultDoc, full) as ThemeDoc | undefined
  return { version: 1, ...(d ?? {}) }
}