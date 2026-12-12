import { resolveDoc, type ThemeDoc } from '../core/ir'
import { mixOklab, ramp } from '../core/color'
import { deriveTheme, hslifyVars, themeVars, type Mode } from '../core/theme-derive'
import { appAliasCss, applyAppAliases } from '../core/aliases'
import type { CapabilityManifest, CompileResult, ControlDescriptor, ThemeAdapter } from './types'

const FRAMEWORK = 'tdesign'
const S = { tdesign: 'native' as const }
const A = { tdesign: 'approx' as const }

const controls: ControlDescriptor[] = [
  { key: 'colors.primary', group: 'Colors', label: '主色 Primary', kind: 'color', default: 'hsl(212 100% 43%)', tokens: ['--td-brand-color', '--td-brand-color-1..10'], support: S },
  { key: 'colors.success', group: 'Colors', label: '成功 Success', kind: 'color', default: 'hsl(147 71% 37%)', tokens: ['--td-success-color', '--td-success-color-1..10'], support: S },
  { key: 'colors.warning', group: 'Colors', label: '警告 Warning', kind: 'color', default: 'hsl(29 100% 52%)', tokens: ['--td-warning-color', '--td-warning-color-1..10'], support: S },
  { key: 'colors.danger', group: 'Colors', label: '错误 Error', kind: 'color', default: 'hsl(0 80% 55%)', tokens: ['--td-error-color', '--td-error-color-1..10'], support: S },
  { key: 'colors.info', group: 'Colors', label: '信息 Info', kind: 'color', default: 'hsl(210 100% 45%)', tokens: ['--td-brand-color'], support: A },
  { key: 'surface.base', group: 'Surface', label: '页面背景', kind: 'color', default: 'hsl(0 0% 100%)', tokens: ['--td-bg-color-page'], support: S },
  { key: 'surface.muted', group: 'Surface', label: '次级背景', kind: 'color', default: 'hsl(210 20% 98%)', tokens: ['--td-bg-color-secondarycontainer'], support: S },
  { key: 'surface.border', group: 'Surface', label: '边框色', kind: 'color', default: 'hsl(220 7% 86%)', tokens: ['--td-component-border'], support: S },
  { key: 'surface.text', group: 'Surface', label: '正文文字色', kind: 'color', default: 'hsl(220 6% 13%)', tokens: ['--td-text-color-primary'], support: S },
  { key: 'surface.material', group: 'Surface', label: '表面材质', kind: 'select', default: 'solid', options: [
    { label: '实色 solid', value: 'solid' },
    { label: '玻璃 glass', value: 'glass' },
  ], tokens: ['--app-blur'], support: A },
  { key: 'gradient.from', group: 'Colors', label: '渐变色 A', kind: 'color', default: 'hsl(212 100% 43%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.to', group: 'Colors', label: '渐变色 B', kind: 'color', default: 'hsl(239 84% 67%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.angle', group: 'Colors', label: '渐变角度', kind: 'range', default: 135, min: 0, max: 360, step: 5, tokens: ['--app-grad'], support: A },
  { key: 'radius.base', group: 'Shape', label: '圆角 Base (px)', kind: 'range', default: 3, min: 0, max: 24, step: 1, tokens: ['--td-radius-default'], support: S },
  { key: 'radius.small', group: 'Shape', label: '圆角 Small (px)', kind: 'range', default: 2, min: 0, max: 16, step: 1, tokens: ['--td-radius-small'], support: S },
  { key: 'radius.round', group: 'Shape', label: '圆角 Round (px)', kind: 'range', default: 6, min: 0, max: 32, step: 1, tokens: ['--td-radius-round'], support: S },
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
    tokens: ['--td-shadow-1', '--td-shadow-2', '--td-shadow-3'],
    support: S,
  },
  { key: 'elevation.style', group: 'Elevation', label: '阴影性格', kind: 'select', default: 'soft', options: [
    { label: '柔和 soft', value: 'soft' },
    { label: '无阴影 flat', value: 'flat' },
    { label: '硬偏移 offset', value: 'offset' },
  ], tokens: ['--td-shadow-1..3'], support: A },
  { key: 'elevation.offset', group: 'Elevation', label: '偏移量 (px)', kind: 'range', default: 5, min: 0, max: 16, step: 1, tokens: ['--td-shadow-1..3'], support: A },
  { key: 'border.width', group: 'Shape', label: '描边宽度 (px)', kind: 'range', default: 1, min: 0, max: 6, step: 1, tokens: ['--td-component-stroke'], support: A },
  { key: 'border.style', group: 'Shape', label: '描边样式', kind: 'select', default: 'solid', options: [
    { label: '实线 solid', value: 'solid' },
    { label: '双线 double', value: 'double' },
  ], tokens: ['--app-border-style'], support: A },
  { key: 'density', group: 'Density', label: '密度', kind: 'select', default: 'cozy', options: [
    { label: '紧凑 compact', value: 'compact' },
    { label: '舒适 cozy', value: 'cozy' },
    { label: '宽松 airy', value: 'airy' },
  ], tokens: ['--td-comp-size-*', '--td-comp-padding*'], support: S },
  { key: 'typography.fontSizeBase', group: 'Typography', label: '基准字号 (px)', kind: 'range', default: 14, min: 12, max: 20, step: 1, tokens: ['--td-font-size-body-medium'], support: S },
  { key: 'typography.lineHeight', group: 'Typography', label: '行高', kind: 'range', default: 1.5, min: 1.2, max: 2, step: 0.05, tokens: ['--td-line-height-body-medium'], support: S },
  { key: 'typography.letterSpacing', group: 'Typography', label: '字距 (px)', kind: 'range', default: 0, min: -1, max: 3, step: 0.5, tokens: ['--app-letter-spacing'], support: A },
  { key: 'typography.sans', group: 'Typography', label: '字体族', kind: 'text', default: "'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif", tokens: ['--td-font-family'], support: S },
  { key: 'typography.display', group: 'Typography', label: '标题字体 Display', kind: 'text', default: "'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif", tokens: ['--td-font-family'], support: A },
  { key: 'typography.headingWeight', group: 'Typography', label: '标题字重', kind: 'range', default: 600, min: 300, max: 900, step: 50, tokens: ['--app-heading-weight'], support: A },
  { key: 'typography.headingTracking', group: 'Typography', label: '标题字距 (em)', kind: 'range', default: 0, min: -0.1, max: 0.2, step: 0.005, tokens: ['--app-letter-spacing-heading'], support: A },
  { key: 'typography.labelTransform', group: 'Typography', label: '小标签大小写', kind: 'select', default: 'none', options: [
    { label: '原样', value: 'none' },
    { label: '全部大写', value: 'uppercase' },
  ], tokens: ['--app-label-transform'], support: A },
  { key: 'typography.labelTracking', group: 'Typography', label: '小标签字距 (em)', kind: 'range', default: 0.06, min: 0, max: 0.4, step: 0.01, tokens: ['--app-label-tracking'], support: A },
  { key: 'motion.duration', group: 'Motion', label: '过渡时长 (ms)', kind: 'range', default: 200, min: 0, max: 600, step: 50, tokens: ['--td-transition'], support: A },
  { key: 'motion.easing', group: 'Motion', label: '缓动曲线', kind: 'select', default: 'ease-out', options: [
    { label: '线性 linear', value: 'linear' },
    { label: '标准 ease', value: 'ease' },
    { label: '缓出 ease-out', value: 'ease-out' },
    { label: '克制 standard', value: 'standard' },
    { label: '弹性 expressive', value: 'expressive' },
  ], tokens: ['--td-transition'], support: A },
]

export const manifest: CapabilityManifest = {
  id: FRAMEWORK,
  label: 'TDesign',
  libraryVersion: 'tdesign-vue-next@1.x',
  sandbox: 'preview-tdesign.html',
  controls,
  componentGallery: ['button', 'input', 'select', 'switch', 'checkbox', 'tag', 'alert', 'card', 'table', 'pagination', 'dialog', 'steps'],
}

const BRAND_STEPS: Array<keyof ReturnType<typeof ramp>> = [50, 100, 200, 300, 400, 500, 600, 700, 800, 950]

/** TDesign numbers its palettes 1 (lightest) … 10 (darkest). */
function brandScale(seed: string): Record<string, string> {
  const r = ramp(seed)
  const out: Record<string, string> = {}
  BRAND_STEPS.forEach((step, i) => {
    out[String(i + 1)] = r[step]
  })
  return out
}

function densityTokens(doc: ThemeDoc): Record<string, string> {
  const density = doc.density ?? 'cozy'
  const size = density === 'compact' ? 28 : density === 'airy' ? 36 : 32
  const padX = density === 'compact' ? 12 : density === 'airy' ? 20 : 16
  const padY = density === 'compact' ? 4 : density === 'airy' ? 8 : 6
  return {
    '--td-comp-size-xxxs': `${size - 12}px`,
    '--td-comp-size-xxs': `${size - 8}px`,
    '--td-comp-size-xs': `${size - 4}px`,
    '--td-comp-size-s': `${size - 4}px`,
    '--td-comp-size-m': `${size}px`,
    '--td-comp-size-l': `${size + 4}px`,
    '--td-comp-size-xl': `${size + 8}px`,
    '--td-comp-size-xxl': `${size + 12}px`,
    '--td-comp-paddingLR-xxs': `${Math.round(padX / 3)}px`,
    '--td-comp-paddingLR-xs': `${Math.round(padX / 2)}px`,
    '--td-comp-paddingLR-s': `${padX - 4}px`,
    '--td-comp-paddingLR-m': `${padX}px`,
    '--td-comp-paddingLR-l': `${padX + 4}px`,
    '--td-comp-paddingLR-xl': `${padX + 8}px`,
    '--td-comp-paddingTB-xxs': `${Math.max(2, padY - 3)}px`,
    '--td-comp-paddingTB-xs': `${Math.max(2, padY - 2)}px`,
    '--td-comp-paddingTB-s': `${Math.max(2, padY - 1)}px`,
    '--td-comp-paddingTB-m': `${padY}px`,
    '--td-comp-paddingTB-l': `${padY + 2}px`,
    '--td-comp-paddingTB-xl': `${padY + 4}px`,
    '--td-comp-margin-xs': `${Math.max(2, padY - 2)}px`,
    '--td-comp-margin-s': `${padY}px`,
    '--td-comp-margin-m': `${padY + 4}px`,
    '--td-comp-margin-l': `${padY + 8}px`,
    '--td-comp-margin-xl': `${padY + 12}px`,
  }
}

/** Map the derived semantic tokens onto TDesign's `--td-*` design tokens. */
export function computeTdesignVars(doc: ThemeDoc, mode: Mode = 'light'): Record<string, string> {
  const { vars } = deriveTheme(doc, mode)
  const out: Record<string, string> = {}

  const primary = vars['--ui-primary']
  for (const [step, value] of Object.entries(brandScale(primary))) out[`--td-brand-color-${step}`] = value
  out['--td-brand-color'] = primary
  out['--td-brand-color-hover'] = vars['--ui-primary-hover'] ?? primary
  out['--td-brand-color-active'] = vars['--ui-primary-active'] ?? primary
  out['--td-brand-color-focus'] = primary
  out['--td-brand-color-disabled'] = mixOklab(primary, vars['--ui-bg'], 0.6)
  out['--td-brand-color-light'] = vars['--ui-primary-soft'] ?? mixOklab(vars['--ui-bg'], primary, 0.12)
  out['--td-brand-color-light-hover'] = mixOklab(vars['--ui-bg'], primary, 0.2)

  for (const [role, token] of [
    ['success', 'success'],
    ['warning', 'warning'],
    ['danger', 'error'],
  ] as const) {
    const seed = vars[`--ui-${role}`]
    if (!seed) continue
    out[`--td-${token}-color`] = seed
    out[`--td-${token}-color-hover`] = vars[`--ui-${role}-hover`] ?? seed
    out[`--td-${token}-color-active`] = vars[`--ui-${role}-active`] ?? seed
    out[`--td-${token}-color-focus`] = seed
    out[`--td-${token}-color-disabled`] = mixOklab(seed, vars['--ui-bg'], 0.6)
    out[`--td-${token}-color-light`] = vars[`--ui-${role}-soft`] ?? mixOklab(vars['--ui-bg'], seed, 0.12)
    out[`--td-${token}-color-light-hover`] = mixOklab(vars['--ui-bg'], seed, 0.2)
    for (const [step, value] of Object.entries(brandScale(seed))) out[`--td-${token}-color-${step}`] = value
  }

  out['--td-bg-color-page'] = vars['--ui-bg']
  out['--td-bg-color-container'] = vars['--ui-bg-raised']
  out['--td-bg-color-container-hover'] = vars['--ui-bg-muted']
  out['--td-bg-color-container-active'] = vars['--ui-bg-sunken']
  out['--td-bg-color-container-select'] = vars['--ui-primary-soft']
  out['--td-bg-color-secondarycontainer'] = vars['--ui-bg-muted']
  out['--td-bg-color-secondarycontainer-hover'] = vars['--ui-bg-sunken']
  out['--td-bg-color-secondarycontainer-active'] = vars['--ui-bg-accented']
  out['--td-bg-color-component'] = vars['--ui-bg-raised']
  out['--td-bg-color-component-hover'] = vars['--ui-bg-muted']
  out['--td-bg-color-component-active'] = vars['--ui-bg-sunken']
  out['--td-bg-color-component-disabled'] = vars['--ui-bg-muted']
  out['--td-bg-color-secondarycomponent'] = vars['--ui-bg-muted']
  out['--td-bg-color-specialcomponent'] = vars['--ui-bg-raised']

  out['--td-text-color-primary'] = vars['--ui-text']
  out['--td-text-color-secondary'] = vars['--ui-text-muted']
  out['--td-text-color-placeholder'] = vars['--ui-text-subtle']
  out['--td-text-color-disabled'] = vars['--ui-text-disabled']
  out['--td-text-color-anti'] = vars['--ui-on-primary']
  out['--td-text-color-brand'] = vars['--ui-primary-text']
  out['--td-text-color-link'] = vars['--ui-primary-text']
  out['--td-text-color-watermark'] = vars['--ui-text-dimmed']

  out['--td-component-border'] = vars['--ui-border']
  out['--td-component-stroke'] = vars['--ui-border-subtle']
  out['--td-border-level-1-color'] = vars['--ui-border-subtle']
  out['--td-border-level-2-color'] = vars['--ui-border']
  out['--td-scrollbar-color'] = vars['--ui-border-strong']
  out['--td-scrollbar-hover-color'] = vars['--ui-text-subtle']
  out['--td-scroll-track-color'] = vars['--ui-bg-muted']
  out['--td-table-shadow-color'] = vars['--ui-border-subtle']

  out['--td-radius-small'] = vars['--ui-radius-sm']
  out['--td-radius-default'] = vars['--ui-radius']
  out['--td-radius-medium'] = vars['--ui-radius']
  out['--td-radius-large'] = vars['--ui-radius-round']
  out['--td-radius-extraLarge'] = vars['--ui-radius-round']
  out['--td-radius-round'] = '999px'
  out['--td-radius-circle'] = '50%'

  out['--td-shadow-1'] = vars['--ui-shadow-sm']
  out['--td-shadow-2'] = vars['--ui-shadow']
  out['--td-shadow-3'] = vars['--ui-shadow-lg']

  const t = resolveDoc(doc).typography ?? {}
  const fs = t.fontSizeBase ?? 14
  const lh = t.lineHeight ?? 1.5
  out['--td-font-family'] = t.sans ?? "'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
  out['--td-font-family-medium'] = out['--td-font-family']
  const size = (n: number) => `${Math.round(fs * n)}px`
  out['--td-font-size-body-small'] = size(0.86)
  out['--td-font-size-body-medium'] = size(1)
  out['--td-font-size-body-large'] = size(1.14)
  out['--td-font-size-title-small'] = size(1.14)
  out['--td-font-size-title-medium'] = size(1.29)
  out['--td-font-size-title-large'] = size(1.43)
  out['--td-font-size-headline-small'] = size(1.71)
  out['--td-font-size-headline-medium'] = size(2)
  out['--td-font-size-headline-large'] = size(2.43)
  out['--td-font-size-display-medium'] = size(2.86)
  for (const key of ['body-small', 'body-medium', 'body-large', 'title-small', 'title-medium', 'title-large', 'headline-small', 'headline-medium', 'headline-large', 'display-medium']) {
    out[`--td-line-height-${key}`] = String(lh)
  }

  Object.assign(out, densityTokens(resolveDoc(doc)))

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

export const tdesignAdapter: ThemeAdapter = {
  id: FRAMEWORK,
  capabilities: manifest,
  compile(ir: ThemeDoc): CompileResult {
    const doc = resolveDoc(ir)
    const css =
      cssBlock(':root', computeTdesignVars(doc, 'light')) +
      '\n' +
      cssBlock(":root[theme-mode='dark']", computeTdesignVars(doc, 'dark')) +
      '\n' +
      appAliasCss(doc)
    const config = `<!-- TDesign 运行期主题：把下面两段贴进全局样式即可 -->\n${css}`
    const notes = [
      'TDesign 原生以 --td-* 设计令牌驱动组件，颜色 / 背景 / 文字 / 边框 / 圆角 / 阴影均为 native。',
      '明暗两套通过 :root 与 :root[theme-mode=\'dark\'] 覆盖，配合 <html theme-mode> 或 t-config-provider 切换。',
      '颜色阶梯 1..10 由 OKLCH 亮度阶梯从主色派生，保证与品牌色同源。',
      '密度映射到 --td-comp-size-* 与 --td-comp-padding*，组件尺寸随密度整体缩放。',
    ]
    return { css, config, configFile: 'theme.tdesign.css', notes }
  },
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }) {
    if (typeof document === 'undefined') return
    const doc = resolveDoc(ir)
    const dark = !!opts?.dark
    const mode: Mode = dark ? 'dark' : 'light'
    const root = document.documentElement
    // The gallery's headings use the neutral tokens, so publish both sets.
    const vars = { ...themeVars(doc, mode), ...computeTdesignVars(doc, mode) }
    applyVars(root, vars)
    root.classList.toggle('dark', dark)
    root.classList.toggle('material-glass', vars['--ui-material'] === 'glass')
    root.style.colorScheme = dark ? 'dark' : 'light'
    applyAppAliases(doc, dark)
  },
}

export default tdesignAdapter
