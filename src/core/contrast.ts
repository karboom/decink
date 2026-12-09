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

function channelLuminance(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(rgb: RGB): number {
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b)
}

export function contrastRatio(a: string, b: string): number {
  const ca = parseHex(a)
  const cb = parseHex(b)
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
 * (black or white) until the ratio is satisfied. Returns the adjusted hex.
 */
export function ensureContrast(fg: string, bg: string, min = 4.5): string {
  if (contrastRatio(fg, bg) >= min) return fg
  const fgRgb = parseHex(fg)
  const bgRgb = parseHex(bg)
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