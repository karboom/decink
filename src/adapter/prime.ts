import { resolveDoc, type ThemeDoc } from '../core/ir'
import { ramp, mixOklab, type Ramp } from '../core/color'
import { deriveTheme, hslifyVars, themeVars, type Mode } from '../core/theme-derive'
import { appAliasCss, applyAppAliases } from '../core/aliases'
import type { CapabilityManifest, CompileResult, ControlDescriptor, ThemeAdapter } from './types'

const FRAMEWORK = 'prime'
const S = { prime: 'native' as const }
const A = { prime: 'approx' as const }

const controls: ControlDescriptor[] = [
  { key: 'colors.primary', group: 'Colors', label: '主色 Primary', kind: 'color', default: 'hsl(221 83% 53%)', tokens: ['--p-primary-50..950', '--p-primary-color'], support: S },
  { key: 'colors.success', group: 'Colors', label: '成功 Success', kind: 'color', default: 'hsl(142 71% 45%)', tokens: ['--p-green-50..950'], support: A },
  { key: 'colors.warning', group: 'Colors', label: '警告 Warning', kind: 'color', default: 'hsl(38 92% 50%)', tokens: ['--p-amber-50..950'], support: A },
  { key: 'colors.danger', group: 'Colors', label: '危险 Danger', kind: 'color', default: 'hsl(0 84% 60%)', tokens: ['--p-red-50..950'], support: A },
  { key: 'colors.info', group: 'Colors', label: '信息 Info', kind: 'color', default: 'hsl(199 89% 48%)', tokens: ['--p-sky-50..950'], support: A },
  { key: 'surface.base', group: 'Surface', label: '页面背景', kind: 'color', default: 'hsl(0 0% 100%)', tokens: ['--p-surface-0', '--p-content-background'], support: S },
  { key: 'surface.muted', group: 'Surface', label: '次级背景', kind: 'color', default: 'hsl(210 20% 98%)', tokens: ['--p-surface-50', '--p-content-hover-background'], support: S },
  { key: 'surface.border', group: 'Surface', label: '边框色', kind: 'color', default: 'hsl(220 13% 91%)', tokens: ['--p-content-border-color', '--p-form-field-border-color'], support: S },
  { key: 'surface.text', group: 'Surface', label: '正文文字色', kind: 'color', default: 'hsl(220 9% 25%)', tokens: ['--p-text-color'], support: S },
  { key: 'surface.material', group: 'Surface', label: '表面材质', kind: 'select', default: 'solid', options: [
    { label: '实色 solid', value: 'solid' },
    { label: '玻璃 glass', value: 'glass' },
  ], tokens: ['--app-blur'], support: A },
  { key: 'gradient.from', group: 'Colors', label: '渐变色 A', kind: 'color', default: 'hsl(221 83% 53%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.to', group: 'Colors', label: '渐变色 B', kind: 'color', default: 'hsl(239 84% 67%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.angle', group: 'Colors', label: '渐变角度', kind: 'range', default: 135, min: 0, max: 360, step: 5, tokens: ['--app-grad'], support: A },
  { key: 'radius.base', group: 'Shape', label: '圆角 Base (px)', kind: 'range', default: 6, min: 0, max: 24, step: 1, tokens: ['--p-border-radius-md'], support: S },
  { key: 'radius.small', group: 'Shape', label: '圆角 Small (px)', kind: 'range', default: 4, min: 0, max: 16, step: 1, tokens: ['--p-border-radius-sm'], support: S },
  { key: 'radius.round', group: 'Shape', label: '圆角 Round (px)', kind: 'range', default: 12, min: 0, max: 32, step: 1, tokens: ['--p-border-radius-lg'], support: S },
  {
    key: 'shadow',
    group: 'Elevation',
    label: '阴影 Shadow',
    kind: 'select',
    default: 'md',
    options: [
      { label: 'none', value: 'none' },
      { label: 'sm', value: 'sm' },
      { label: 'md', value: 'md' },
      { label: 'lg', value: 'lg' },
      { label: 'xl', value: 'xl' },
    ],
    tokens: ['--p-overlay-popover-shadow'],
    support: A,
  },
  { key: 'elevation.style', group: 'Elevation', label: '阴影性格', kind: 'select', default: 'soft', options: [
    { label: '柔和 soft', value: 'soft' },
    { label: '无阴影 flat', value: 'flat' },
    { label: '硬偏移 offset', value: 'offset' },
  ], tokens: ['--p-overlay-*-shadow'], support: A },
  { key: 'elevation.offset', group: 'Elevation', label: '偏移量 (px)', kind: 'range', default: 5, min: 0, max: 16, step: 1, tokens: ['--p-overlay-*-shadow'], support: A },
  { key: 'border.width', group: 'Shape', label: '描边宽度 (px)', kind: 'range', default: 1, min: 0, max: 6, step: 1, tokens: ['--p-form-field-border-width'], support: A },
  { key: 'border.style', group: 'Shape', label: '描边样式', kind: 'select', default: 'solid', options: [
    { label: '实线 solid', value: 'solid' },
    { label: '双线 double', value: 'double' },
  ], tokens: ['--app-border-style'], support: A },
  { key: 'density', group: 'Density', label: '密度', kind: 'select', default: 'cozy', options: [
    { label: '紧凑 compact', value: 'compact' },
    { label: '舒适 cozy', value: 'cozy' },
    { label: '宽松 airy', value: 'airy' },
  ], tokens: ['--p-form-field-padding-x', '--p-form-field-padding-y'], support: S },
  { key: 'typography.fontSizeBase', group: 'Typography', label: '基准字号 (px)', kind: 'range', default: 14, min: 12, max: 20, step: 1, tokens: ['--p-typography-font-size'], support: S },
  { key: 'typography.lineHeight', group: 'Typography', label: '行高', kind: 'range', default: 1.5, min: 1.2, max: 2, step: 0.05, tokens: ['--p-typography-line-height'], support: S },
  { key: 'typography.letterSpacing', group: 'Typography', label: '字距 (px)', kind: 'range', default: 0, min: -1, max: 3, step: 0.5, tokens: ['--app-letter-spacing'], support: A },
  { key: 'typography.sans', group: 'Typography', label: '字体族', kind: 'text', default: "'Inter', system-ui, sans-serif", tokens: ['--p-typography-font-family'], support: S },
  { key: 'typography.display', group: 'Typography', label: '标题字体 Display', kind: 'text', default: "'Inter', system-ui, sans-serif", tokens: ['--p-typography-font-family'], support: A },
  { key: 'typography.headingWeight', group: 'Typography', label: '标题字重', kind: 'range', default: 600, min: 300, max: 900, step: 50, tokens: ['--app-heading-weight'], support: A },
  { key: 'typography.headingTracking', group: 'Typography', label: '标题字距 (em)', kind: 'range', default: 0, min: -0.1, max: 0.2, step: 0.005, tokens: ['--app-letter-spacing-heading'], support: A },
  { key: 'typography.labelTransform', group: 'Typography', label: '小标签大小写', kind: 'select', default: 'none', options: [
    { label: '原样', value: 'none' },
    { label: '全部大写', value: 'uppercase' },
  ], tokens: ['--app-label-transform'], support: A },
  { key: 'typography.labelTracking', group: 'Typography', label: '小标签字距 (em)', kind: 'range', default: 0.06, min: 0, max: 0.4, step: 0.01, tokens: ['--app-label-tracking'], support: A },
  { key: 'motion.duration', group: 'Motion', label: '过渡时长 (ms)', kind: 'range', default: 200, min: 0, max: 600, step: 50, tokens: ['--p-transition-duration'], support: S },
  { key: 'motion.easing', group: 'Motion', label: '缓动曲线', kind: 'select', default: 'ease-out', options: [
    { label: '线性 linear', value: 'linear' },
    { label: '标准 ease', value: 'ease' },
    { label: '缓出 ease-out', value: 'ease-out' },
    { label: '克制 standard', value: 'standard' },
    { label: '弹性 expressive', value: 'expressive' },
  ], tokens: ['--p-transition-duration'], support: A },
]

export const manifest: CapabilityManifest = {
  id: FRAMEWORK,
  label: 'PrimeVue',
  libraryVersion: 'primevue@4.x',
  sandbox: 'preview-prime.html',
  controls,
  componentGallery: ['button', 'input', 'select', 'checkbox', 'switch', 'tag', 'message', 'card', 'datatable', 'paginator', 'dialog'],
}

const RAMP_STEPS: Array<keyof Ramp> = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

function paletteVars(prefix: string, seed: string): Record<string, string> {
  const r = ramp(seed)
  const out: Record<string, string> = {}
  for (const step of RAMP_STEPS) out[`--p-${prefix}-${step}`] = r[step]
  return out
}

function density(doc: ThemeDoc): { x: string; y: string; size: string } {
  const d = doc.density ?? 'cozy'
  return d === 'compact'
    ? { x: '0.5rem', y: '0.25rem', size: '2rem' }
    : d === 'airy'
      ? { x: '0.875rem', y: '0.5rem', size: '2.75rem' }
      : { x: '0.625rem', y: '0.375rem', size: '2.375rem' }
}

/** Map the derived semantic tokens onto PrimeVue's `--p-*` design tokens. */
export function computePrimeVars(doc: ThemeDoc, mode: Mode = 'light'): Record<string, string> {
  const { vars } = deriveTheme(doc, mode)
  const out: Record<string, string> = {}

  const primary = vars['--ui-primary']
  Object.assign(out, paletteVars('primary', primary))
  out['--p-primary-color'] = primary
  out['--p-primary-contrast-color'] = vars['--ui-on-primary']
  out['--p-primary-hover-color'] = vars['--ui-primary-hover'] ?? primary
  out['--p-primary-active-color'] = vars['--ui-primary-active'] ?? primary

  // Severity palettes feed Tag / Message / Badge tokens in Aura.
  for (const [role, palette] of [
    ['success', 'green'],
    ['warning', 'amber'],
    ['danger', 'red'],
    ['info', 'sky'],
  ] as const) {
    const seed = vars[`--ui-${role}`]
    if (seed) Object.assign(out, paletteVars(palette, seed))
  }

  // Surface ramp is mode-independent in Aura (light→dark), semantic tokens flip.
  const neutral = vars['--ui-neutral'] ?? primary
  const r = ramp(neutral)
  out['--p-surface-0'] = '#ffffff'
  out['--p-surface-50'] = r[50]
  for (const step of [100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const) {
    out[`--p-surface-${step}`] = r[step]
  }

  out['--p-content-background'] = vars['--ui-bg-raised']
  out['--p-content-hover-background'] = vars['--ui-bg-muted']
  out['--p-content-border-color'] = vars['--ui-border']
  out['--p-content-color'] = vars['--ui-text']
  out['--p-content-hover-color'] = vars['--ui-text-highlighted']
  out['--p-content-border-radius'] = vars['--ui-radius']

  out['--p-text-color'] = vars['--ui-text']
  out['--p-text-hover-color'] = vars['--ui-text-highlighted']
  out['--p-text-muted-color'] = vars['--ui-text-muted']
  out['--p-text-hover-muted-color'] = vars['--ui-text-subtle']

  const pad = density(resolveDoc(doc))
  out['--p-form-field-background'] = vars['--ui-bg-raised']
  out['--p-form-field-filled-background'] = vars['--ui-bg-muted']
  out['--p-form-field-filled-hover-background'] = vars['--ui-bg-sunken']
  out['--p-form-field-filled-focus-background'] = vars['--ui-bg-raised']
  out['--p-form-field-border-color'] = vars['--ui-border']
  out['--p-form-field-hover-border-color'] = vars['--ui-border-strong']
  out['--p-form-field-focus-border-color'] = primary
  out['--p-form-field-invalid-border-color'] = vars['--ui-danger']
  out['--p-form-field-color'] = vars['--ui-text']
  out['--p-form-field-disabled-color'] = vars['--ui-text-disabled']
  out['--p-form-field-placeholder-color'] = vars['--ui-text-subtle']
  out['--p-form-field-float-label-color'] = vars['--ui-text-muted']
  out['--p-form-field-float-label-focus-color'] = primary
  out['--p-form-field-float-label-active-color'] = vars['--ui-text-muted']
  out['--p-form-field-float-label-invalid-color'] = vars['--ui-danger']
  out['--p-form-field-icon-color'] = vars['--ui-text-muted']
  out['--p-form-field-border-radius'] = vars['--ui-radius']
  out['--p-form-field-padding-x'] = pad.x
  out['--p-form-field-padding-y'] = pad.y
  out['--p-form-field-shadow'] = 'none'

  for (const [name, bg, border, radius, shadowToken] of [
    ['select', vars['--ui-bg-raised'], vars['--ui-border'], vars['--ui-radius'], vars['--ui-shadow']],
    ['popover', vars['--ui-bg-raised'], vars['--ui-border'], vars['--ui-radius'], vars['--ui-shadow']],
    ['modal', vars['--ui-bg-raised'], vars['--ui-border'], vars['--ui-radius-round'], vars['--ui-shadow-xl']],
  ] as const) {
    out[`--p-overlay-${name}-background`] = bg
    out[`--p-overlay-${name}-border-color`] = border
    out[`--p-overlay-${name}-color`] = vars['--ui-text']
    out[`--p-overlay-${name}-border-radius`] = radius
    out[`--p-overlay-${name}-shadow`] = shadowToken
  }

  out['--p-navigation-item-border-radius'] = vars['--ui-radius-sm']
  out['--p-navigation-item-focus-background'] = vars['--ui-bg-muted']
  out['--p-navigation-item-active-background'] = vars['--ui-primary-soft']
  out['--p-navigation-item-color'] = vars['--ui-text']
  out['--p-navigation-item-focus-color'] = vars['--ui-text']
  out['--p-navigation-item-active-color'] = vars['--ui-primary-text']
  out['--p-navigation-item-icon-color'] = vars['--ui-text-muted']
  out['--p-navigation-item-icon-focus-color'] = vars['--ui-text']
  out['--p-navigation-item-icon-active-color'] = vars['--ui-primary-text']

  out['--p-list-option-border-radius'] = vars['--ui-radius-sm']
  out['--p-list-option-focus-background'] = vars['--ui-bg-muted']
  out['--p-list-option-selected-background'] = vars['--ui-primary-soft']
  out['--p-list-option-selected-focus-background'] = vars['--ui-primary-soft']
  out['--p-list-option-color'] = vars['--ui-text']
  out['--p-list-option-focus-color'] = vars['--ui-text']
  out['--p-list-option-selected-color'] = vars['--ui-primary-text']
  out['--p-list-option-selected-focus-color'] = vars['--ui-primary-text']
  out['--p-list-option-icon-color'] = vars['--ui-text-muted']
  out['--p-list-option-icon-focus-color'] = vars['--ui-text']
  out['--p-list-option-icon-selected-color'] = vars['--ui-primary-text']

  out['--p-highlight-background'] = vars['--ui-primary-soft']
  out['--p-highlight-focus-background'] = mixOklab(vars['--ui-bg'], primary, 0.2)
  out['--p-highlight-color'] = vars['--ui-primary-text']
  out['--p-highlight-focus-color'] = vars['--ui-primary-text']

  out['--p-focus-ring-width'] = '1px'
  out['--p-focus-ring-style'] = 'solid'
  out['--p-focus-ring-color'] = primary
  out['--p-focus-ring-offset'] = '2px'
  out['--p-focus-ring-shadow'] = 'none'

  out['--p-border-radius-none'] = '0'
  out['--p-border-radius-xs'] = `${doc.radius?.small ?? 4}px`
  out['--p-border-radius-sm'] = `${doc.radius?.small ?? 4}px`
  out['--p-border-radius-md'] = `${doc.radius?.base ?? 6}px`
  out['--p-border-radius-lg'] = `${doc.radius?.round ?? 12}px`
  out['--p-border-radius-xl'] = `${doc.radius?.round ?? 12}px`

  const t = resolveDoc(doc).typography ?? {}
  out['--p-typography-font-family'] = t.sans ?? "'Inter', system-ui, sans-serif"
  out['--p-typography-font-size'] = `${t.fontSizeBase ?? 14}px`
  out['--p-typography-line-height'] = String(t.lineHeight ?? 1.5)
  out['--p-typography-font-weight'] = 'normal'
  out['--p-transition-duration'] = `${doc.motion?.duration ?? 200}ms`
  out['--p-disabled-opacity'] = '0.5'
  out['--p-icon-size'] = '1rem'
  out['--p-anchor-gutter'] = '2px'

  const overrides = doc.tokens?.[mode]
  if (overrides) Object.assign(out, overrides)
  return hslifyVars(out)
}

function cssBlock(selector: string, vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')
  return `${selector} {\n${body}\n}\n`
}

let appliedVars = new Set<string>()

function applyVars(root: HTMLElement, vars: Record<string, string>): void {
  for (const key of appliedVars) {
    if (!(key in vars)) root.style.removeProperty(key)
  }
  for (const [key, val] of Object.entries(vars)) root.style.setProperty(key, val)
  appliedVars = new Set(Object.keys(vars))
}

function presetConfig(doc: ThemeDoc): string {
  const p = ramp(doc.colors?.primary ?? 'hsl(221 83% 53%)')
  const lines = RAMP_STEPS.map((step) => `      ${step}: '${p[step]}',`).join('\n')
  return `import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

// Generated by decink · adapter prime (${manifest.libraryVersion})
export default definePreset(Aura, {
  semantic: {
    primary: {
${lines}
      color: '${doc.colors?.primary ?? 'hsl(221 83% 53%)'}',
      contrastColor: '#ffffff',
      hoverColor: '${mixOklab(doc.colors?.primary ?? '#3b82f6', '#000000', 0.1)}',
      activeColor: '${mixOklab(doc.colors?.primary ?? '#3b82f6', '#000000', 0.18)}',
    },
    borderRadius: {
      sm: '${doc.radius?.small ?? 4}px',
      md: '${doc.radius?.base ?? 6}px',
      lg: '${doc.radius?.round ?? 12}px',
      xl: '${doc.radius?.round ?? 12}px',
    },
  },
})
`
}

export const primeAdapter: ThemeAdapter = {
  id: FRAMEWORK,
  capabilities: manifest,
  compile(ir: ThemeDoc): CompileResult {
    const doc = resolveDoc(ir)
    const css =
      cssBlock(':root', computePrimeVars(doc, 'light')) +
      '\n' +
      cssBlock('.dark', computePrimeVars(doc, 'dark')) +
      '\n' +
      appAliasCss(doc)
    return {
      css,
      config: presetConfig(doc),
      configFile: 'theme.prime.ts',
      notes: [
        'PrimeVue 4 以 --p-* 设计令牌驱动组件；主色阶梯、surface、content、formField、overlay、list/navigation 均已映射。',
        '导出的 definePreset 片段可直接交给 app.use(PrimeVue, { theme: { preset, options } })；CSS 变量适合不重建主题的场景。',
        'severity 调色板（green / amber / red / sky）由 IR 的成功/警告/危险/信息角色派生，Tag 与 Message 会随主题变化。',
        '暗色以 .dark 块导出；预览沙箱把 darkModeSelector 指向一个不会出现的类，改为按当前模式直接写入变量。',
      ],
    }
  },
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }) {
    if (typeof document === 'undefined') return
    const doc = resolveDoc(ir)
    const dark = !!opts?.dark
    const mode: Mode = dark ? 'dark' : 'light'
    const root = document.documentElement
    const vars = { ...themeVars(doc, mode), ...computePrimeVars(doc, mode) }
    applyVars(root, vars)
    // PrimeVue reads `color-scheme` through light-dark(); the sandbox applies
    // concrete variables for the active mode instead of the `.dark` selector.
    root.style.colorScheme = dark ? 'dark' : 'light'
    root.classList.toggle('dark', dark)
    root.classList.toggle('material-glass', vars['--ui-material'] === 'glass')
    applyAppAliases(doc, dark)
  },
}

export default primeAdapter
