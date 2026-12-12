// Deterministic WCAG contrast helpers. Contrast is computed by code, never by the model.

function clampChannel(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)))
}

export interface RGB {
  r: number
  g: number
  b: number
}

export function parseHex(hex: string): RGB | null {
  let h = hex.trim().replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (h.length !== 6 && h.length !== 8) return null
  const int = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(int)) return null
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 }
}

export function toHex({ r, g, b }: RGB): string {
  return '#' + [r, g, b].map((c) => clampChannel(c).toString(16).padStart(2, '0')).join('')
}

/* ---------------------------------------------------------------- hsl ---
 * The IR's default notation is `hsl()`. Hex (and rgb()) stays accepted on the
 * way in — presets, imports and old saved docs all still parse — while every
 * derived token is emitted as hsl(). */

export interface Hsl {
  h: number
  s: number
  l: number
}

const COLOR_FN = /^(hsla?|rgba?)\(\s*([^()]*)\)$/i

function toNumber(raw: string): number | null {
  const n = Number(raw.replace('%', '').replace(/deg$/i, ''))
  return Number.isFinite(n) ? n : null
}

/** `hsl(217 91% 60% / 0.3)`, `hsl(217, 91%, 60%, 0.3)` and `rgb(59 130 246)` alike. */
function splitColorArgs(body: string): { values: number[]; alpha: string | null } | null {
  const [main, slashAlpha] = body.split('/')
  const raw = main.trim().split(/[\s,]+/).filter(Boolean)
  let alpha = slashAlpha ? slashAlpha.trim() : null
  if (!alpha && raw.length === 4) alpha = raw.pop() ?? null
  const values = raw.map(toNumber)
  if (values.length !== 3 || values.some((n) => n === null)) return null
  return { values: values as number[], alpha }
}

export function rgbToHsl({ r, g, b }: RGB): Hsl {
  const rn = clampChannel(r) / 255
  const gn = clampChannel(g) / 255
  const bn = clampChannel(b) / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return { h: 0, s: 0, l: l * 100 }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (max === rn) h = ((gn - bn) / d) % 6
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  h *= 60
  if (h < 0) h += 360
  return { h, s: s * 100, l: l * 100 }
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const hh = ((h % 360) + 360) % 360
  const ss = Math.min(100, Math.max(0, s)) / 100
  const ll = Math.min(100, Math.max(0, l)) / 100
  const c = (1 - Math.abs(2 * ll - 1)) * ss
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1))
  const m = ll - c / 2
  const [r1, g1, b1] =
    hh < 60 ? [c, x, 0]
      : hh < 120 ? [x, c, 0]
        : hh < 180 ? [0, c, x]
          : hh < 240 ? [0, x, c]
            : hh < 300 ? [x, 0, c]
              : [c, 0, x]
  return { r: Math.round((r1 + m) * 255), g: Math.round((g1 + m) * 255), b: Math.round((b1 + m) * 255) }
}

/** Any accepted color notation -> sRGB. Unknown formats yield null. */
export function parseColor(value: string): RGB | null {
  const v = value.trim()
  if (!v) return null
  if (v.startsWith('#')) return parseHex(v)
  const fn = v.match(COLOR_FN)
  if (!fn) return null
  const args = splitColorArgs(fn[2])
  if (!args) return null
  const [a, b, c] = args.values
  if (fn[1].toLowerCase().startsWith('hsl')) return hslToRgb(a, b, c)
  return { r: clampChannel(a), g: clampChannel(b), b: clampChannel(c) }
}

/** Render sRGB as the tool's canonical notation: `hsl(217 91% 60%)`. */
export function formatHsl(rgb: RGB, alpha?: number | null): string {
  const { h, s, l } = rgbToHsl(rgb)
  const base = `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`
  if (alpha === undefined || alpha === null || alpha >= 0.999) return `${base})`
  return `${base} / ${Number(alpha.toFixed(3))})`
}

/** Re-express any accepted color as hsl(), keeping a source alpha if present. */
export function toHsl(value: string): string | null {
  const rgb = parseColor(value)
  if (!rgb) return null
  let alpha: number | null = null
  const fn = value.trim().match(COLOR_FN)
  if (fn) {
    const args = splitColorArgs(fn[2])
    const raw = args?.alpha ?? null
    if (raw) alpha = raw.endsWith('%') ? Number(raw.slice(0, -1)) / 100 : toNumber(raw)
  } else if (/^#[0-9a-fA-F]{8}$/.test(value.trim())) {
    alpha = parseInt(value.trim().slice(7, 9), 16) / 255
  }
  return formatHsl(rgb, alpha)
}

function channelLuminance(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(rgb: RGB): number {
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b)
}

export function contrastRatio(a: string, b: string): number {
  const ca = parseColor(a)
  const cb = parseColor(b)
  if (!ca || !cb) return 1
  const la = relativeLuminance(ca)
  const lb = relativeLuminance(cb)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  }
}

/**
 * If `fg` on `bg` is below `min`, step it toward the contrasting extreme
 * (black or white) until the ratio is satisfied. Returns hex; the token pass in
 * theme-derive re-expresses the result as hsl() on the way out.
 */
export function ensureContrast(fg: string, bg: string, min = 4.5): string {
  if (contrastRatio(fg, bg) >= min) return fg
  const fgRgb = parseColor(fg)
  const bgRgb = parseColor(bg)
  if (!fgRgb || !bgRgb) return fg
  const target: RGB = relativeLuminance(bgRgb) > 0.5 ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 }
  let best = fg
  for (let step = 1; step <= 20; step++) {
    const candidate = toHex(mix(fgRgb, target, step / 20))
    best = candidate
    if (contrastRatio(candidate, bg) >= min) return candidate
  }
  return best
}