// Perceptual color math (OKLab / OKLCH).
//
// Themes are derived from two seeds (primary + neutral) instead of hand-picking
// dozens of hexes: a lightness ladder keeps hue and chroma coherent, which is
// what separates a designed palette from a pile of random Tailwind colors.

import { formatHsl, parseColor } from './contrast'

// Every function here takes any color notation the IR accepts — `hsl()`,
// `rgb()` or hex — so the seed format never leaks into the math.

export interface Oklch {
  l: number
  c: number
  h: number
}

interface Lab {
  L: number
  a: number
  b: number
}

function srgbToLinear(v: number): number {
  const s = v / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function linearToSrgb(v: number): number {
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055
  return Math.min(1, Math.max(0, s)) * 255
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0'))
      .join('')
  )
}

function rgbToLab(r: number, g: number, b: number): Lab {
  const lr = srgbToLinear(r)
  const lg = srgbToLinear(g)
  const lb = srgbToLinear(b)

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)

  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  }
}

/** Returns sRGB channels, or null when the color falls outside the sRGB gamut. */
function labToRgb(L: number, a: number, b: number): [number, number, number] | null {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b

  const l = l_ * l_ * l_
  const m = m_ * m_ * m_
  const s = s_ * s_ * s_

  const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s

  const eps = 1e-4
  if (lr < -eps || lr > 1 + eps || lg < -eps || lg > 1 + eps || lb < -eps || lb > 1 + eps) {
    return null
  }
  return [linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb)]
}

export function hexToOklch(hex: string): Oklch {
  const rgb = parseColor(hex) ?? { r: 0, g: 0, b: 0 }
  const { L, a, b } = rgbToLab(rgb.r, rgb.g, rgb.b)
  const c = Math.hypot(a, b)
  const h = c < 1e-6 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  return { l: L, c, h }
}

export function oklchToHex({ l, c, h }: Oklch): string {
  const L = Math.min(1, Math.max(0, l))
  const rad = (h * Math.PI) / 180
  const chroma = Math.max(0, c)
  const lab = (cc: number): [number, number, number] => [L, Math.cos(rad) * cc, Math.sin(rad) * cc]

  const direct = labToRgb(...lab(chroma))
  if (direct) return toHex(...direct)

  // Gamut mapping: keep lightness and hue, walk chroma down until sRGB accepts it.
  let lo = 0
  let hi = chroma
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2
    if (labToRgb(...lab(mid))) lo = mid
    else hi = mid
  }
  const mapped = labToRgb(...lab(lo)) ?? [0, 0, 0]
  return toHex(...mapped)
}

export function hexToLab(hex: string): Lab {
  const rgb = parseColor(hex) ?? { r: 0, g: 0, b: 0 }
  return rgbToLab(rgb.r, rgb.g, rgb.b)
}

export function labToHex(L: number, a: number, b: number): string {
  const lch = { l: L, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 }
  const direct = labToRgb(L, a, b)
  return direct ? toHex(...direct) : oklchToHex(lch)
}

/** Mix two colors in OKLab — perceptually even, unlike naive sRGB blends. */
export function mixOklab(a: string, b: string, t: number): string {
  const ca = hexToLab(a)
  const cb = hexToLab(b)
  const k = Math.min(1, Math.max(0, t))
  return labToHex(
    ca.L + (cb.L - ca.L) * k,
    ca.a + (cb.a - ca.a) * k,
    ca.b + (cb.b - ca.b) * k,
  )
}

/** Keep lightness, pull the hue/chroma gently toward the seed. */
export function tintWith(base: string, seed: string, amount: number): string {
  const cb = hexToLab(base)
  const cs = hexToLab(seed)
  const k = Math.min(1, Math.max(0, amount))
  return labToHex(cb.L, cb.a + (cs.a - cb.a) * k, cb.b + (cs.b - cb.b) * k)
}

export function withLightness(hex: string, l: number): string {
  const { c, h } = hexToOklch(hex)
  return oklchToHex({ l, c, h })
}

export function withAlpha(hex: string, alpha: number): string {
  const rgb = parseColor(hex) ?? { r: 0, g: 0, b: 0 }
  return formatHsl(rgb, Math.min(1, Math.max(0, alpha)))
}

export const RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export type RampStep = (typeof RAMP_STEPS)[number]
export type Ramp = Record<RampStep, string>

const RAMP_LIGHTNESS: Record<RampStep, number> = {
  50: 0.975,
  100: 0.947,
  200: 0.892,
  300: 0.8,
  400: 0.7,
  500: 0.6,
  600: 0.512,
  700: 0.43,
  800: 0.35,
  900: 0.27,
  950: 0.2,
}

/**
 * Expand one seed color into a full lightness ladder. Chroma is shaped so the
 * extremes stay muted (near-white / near-black) while the mid tones keep the
 * seed's identity — the same model Radix/Figma palettes use.
 */
export function ramp(seed: string): Ramp {
  const { c: seedChroma, h } = hexToOklch(seed)
  const maxChroma = Math.min(0.37, seedChroma)
  const out = {} as Ramp
  for (const step of RAMP_STEPS) {
    const L = RAMP_LIGHTNESS[step]
    const distance = Math.abs(L - 0.6) / 0.45
    const shape = Math.max(0.2, 1 - Math.pow(distance, 1.4))
    out[step] = oklchToHex({ l: L, c: Math.min(maxChroma, seedChroma * shape + 0.004), h })
  }
  return out
}