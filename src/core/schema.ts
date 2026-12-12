import * as v from 'valibot'
import type { ThemeDoc } from './ir'

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
// Colors default to hsl() in the IR; hex and rgb() are still accepted so
// presets, exported docs and older saved themes keep validating. Anything with
// `var()`, `url()` or a `;` falls through the full-string match below.
const NUM = '-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)'
const SEP = '(?:\\s*,\\s*|\\s+)'
const ALPHA = `(?:[,/]\\s*${NUM}%?)?`
const COLOR = new RegExp(
  '^(?:' +
    '#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})' +
    `|hsla?\\(\\s*${NUM}(?:deg)?${SEP}${NUM}%${SEP}${NUM}%\\s*${ALPHA}\\s*\\)` +
    `|rgba?\\(\\s*${NUM}${SEP}${NUM}${SEP}${NUM}\\s*${ALPHA}\\s*\\)` +
    ')$',
)
// Token keys may be CSS custom properties (`--ui-…`) or plain identifiers.
const SAFE_NAME = /^(--)?[a-zA-Z_][a-zA-Z0-9_-]*$/

export const colorRoleSchema = v.picklist([
  'primary',
  'neutral',
  'secondary',
  'success',
  'warning',
  'danger',
  'info',
])

const sparseColors = v.strictObject({
  primary: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  neutral: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  secondary: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  success: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  warning: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  danger: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  info: v.optional(v.pipe(v.string(), v.regex(COLOR))),
})

const radiusSchema = v.strictObject({
  base: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(64))),
  small: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(40))),
  round: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(80))),
})

const typographySchema = v.strictObject({
  sans: v.optional(v.string()),
  mono: v.optional(v.string()),
  display: v.optional(v.string()),
  fontSizeBase: v.optional(v.pipe(v.number(), v.minValue(10), v.maxValue(28))),
  lineHeight: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(2.5))),
  letterSpacing: v.optional(v.pipe(v.number(), v.minValue(-2), v.maxValue(4))),
  headingWeight: v.optional(v.pipe(v.number(), v.minValue(300), v.maxValue(900))),
  headingTracking: v.optional(v.pipe(v.number(), v.minValue(-0.1), v.maxValue(0.2))),
  labelTransform: v.optional(v.picklist(['none', 'uppercase'])),
  labelTracking: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(0.4))),
})

const surfaceSchema = v.strictObject({
  base: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  muted: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  border: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  text: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  material: v.optional(v.picklist(['solid', 'glass'])),
})

const gradientSchema = v.strictObject({
  from: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  to: v.optional(v.pipe(v.string(), v.regex(COLOR))),
  angle: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(360))),
})

const borderSchema = v.strictObject({
  width: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(6))),
  style: v.optional(v.picklist(['solid', 'double'])),
})

const elevationSchema = v.strictObject({
  style: v.optional(v.picklist(['soft', 'flat', 'offset', 'tonal', 'dual'])),
  offset: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(16))),
})

const motionSchema = v.strictObject({
  duration: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(2000))),
  easing: v.optional(v.picklist(['linear', 'ease', 'ease-out', 'standard', 'expressive'])),
})

const tokenMap = v.record(
  v.pipe(v.string(), v.regex(SAFE_NAME)),
  // Values are emitted verbatim into CSS, so reject structural characters.
  v.pipe(
    v.string(),
    v.maxLength(400),
    v.check((s) => !/[;{}<>]/.test(s), 'unsafe token value'),
  ),
)

export const themeDocSchema = v.strictObject({
  version: v.literal(1),
  colors: v.optional(sparseColors),
  radius: v.optional(radiusSchema),
  shadow: v.optional(v.picklist(['none', 'sm', 'md', 'lg', 'xl'])),
  border: v.optional(borderSchema),
  elevation: v.optional(elevationSchema),
  density: v.optional(v.picklist(['compact', 'cozy', 'airy'])),
  typography: v.optional(typographySchema),
  surface: v.optional(surfaceSchema),
  gradient: v.optional(gradientSchema),
  motion: v.optional(motionSchema),
  tokens: v.optional(
    v.strictObject({
      light: v.optional(tokenMap),
      dark: v.optional(tokenMap),
    }),
  ),
  custom: v.optional(v.record(v.string(), v.record(v.string(), v.unknown()))),
})

export type ValidationResult =
  | { ok: true; doc: ThemeDoc }
  | { ok: false; issues: string[] }

export function validateThemeDoc(input: unknown): ValidationResult {
  const result = v.safeParse(themeDocSchema, input)
  if (result.success) return { ok: true, doc: result.output as ThemeDoc }
  return {
    ok: false,
    issues: result.issues.map((i) => `${i.path?.map((p) => p.key).join('.') ?? 'root'}: ${i.message}`),
  }
}

export { SAFE_NAME, HEX, COLOR }