import { resolveDoc, type ThemeDoc } from '../core/ir'
import { mixOklab } from '../core/color'
import { deriveTheme, hslifyVars, themeVars, type Mode } from '../core/theme-derive'
import { appAliasCss, applyAppAliases } from '../core/aliases'
import type { CapabilityManifest, CompileResult, ControlDescriptor, ThemeAdapter } from './types'

const FRAMEWORK = 'element'

const controls: ControlDescriptor[] = [
  { key: 'colors.primary', group: 'Colors', label: '主色 Primary', kind: 'color', default: 'hsl(210 100% 63%)', tokens: ['--el-color-primary', '--el-color-primary-light-*'], support: { element: 'native' } },
  { key: 'colors.success', group: 'Colors', label: '成功 Success', kind: 'color', default: 'hsl(100 54% 49%)', tokens: ['--el-color-success'], support: { element: 'native' } },
  { key: 'colors.warning', group: 'Colors', label: '警告 Warning', kind: 'color', default: 'hsl(36 77% 57%)', tokens: ['--el-color-warning'], support: { element: 'native' } },
  { key: 'colors.danger', group: 'Colors', label: '危险 Danger', kind: 'color', default: 'hsl(0 87% 69%)', tokens: ['--el-color-danger'], support: { element: 'native' } },
  { key: 'colors.info', group: 'Colors', label: '信息 Info', kind: 'color', default: 'hsl(220 4% 58%)', tokens: ['--el-color-info'], support: { element: 'native' } },
  { key: 'surface.base', group: 'Surface', label: '页面背景', kind: 'color', default: 'hsl(0 0% 100%)', tokens: ['--el-bg-color'], support: { element: 'native' } },
  { key: 'surface.muted', group: 'Surface', label: '次级背景', kind: 'color', default: 'hsl(216 33% 97%)', tokens: ['--el-fill-color-light'], support: { element: 'native' } },
  { key: 'surface.border', group: 'Surface', label: '边框色', kind: 'color', default: 'hsl(222 17% 88%)', tokens: ['--el-border-color'], support: { element: 'native' } },
  { key: 'surface.text', group: 'Surface', label: '正文文字色', kind: 'color', default: 'hsl(220 3% 19%)', tokens: ['--el-text-color-primary'], support: { element: 'native' } },
  { key: 'surface.material', group: 'Surface', label: '表面材质', kind: 'select', default: 'solid', options: [
    { label: '实色 solid', value: 'solid' },
    { label: '玻璃 glass', value: 'glass' },
  ], tokens: ['--app-blur'], support: { element: 'approx' } },
  { key: 'gradient.from', group: 'Colors', label: '渐变色 A', kind: 'color', default: 'hsl(210 100% 63%)', tokens: ['--app-grad'], support: { element: 'approx' } },
  { key: 'gradient.to', group: 'Colors', label: '渐变色 B', kind: 'color', default: 'hsl(239 84% 67%)', tokens: ['--app-grad'], support: { element: 'approx' } },
  { key: 'gradient.angle', group: 'Colors', label: '渐变角度', kind: 'range', default: 135, min: 0, max: 360, step: 5, tokens: ['--app-grad'], support: { element: 'approx' } },
  { key: 'radius.base', group: 'Shape', label: '圆角 Base (px)', kind: 'range', default: 4, min: 0, max: 24, step: 1, tokens: ['--el-border-radius-base'], support: { element: 'native' } },
  { key: 'radius.small', group: 'Shape', label: '圆角 Small (px)', kind: 'range', default: 2, min: 0, max: 16, step: 1, tokens: ['--el-border-radius-small'], support: { element: 'native' } },
  { key: 'radius.round', group: 'Shape', label: '圆角 Round (px)', kind: 'range', default: 20, min: 0, max: 40, step: 1, tokens: ['--el-border-radius-round'], support: { element: 'native' } },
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
    tokens: ['--el-box-shadow', '--el-box-shadow-light'],
    support: { element: 'native' },
  },
  { key: 'elevation.style', group: 'Elevation', label: '阴影性格', kind: 'select', default: 'soft', options: [
    { label: '柔和 soft', value: 'soft' },
    { label: '无阴影 flat', value: 'flat' },
    { label: '硬偏移 offset', value: 'offset' },
  ], tokens: ['--el-box-shadow'], support: { element: 'approx' } },
  { key: 'elevation.offset', group: 'Elevation', label: '偏移量 (px)', kind: 'range', default: 5, min: 0, max: 16, step: 1, tokens: ['--el-box-shadow'], support: { element: 'approx' } },
  { key: 'border.width', group: 'Shape', label: '描边宽度 (px)', kind: 'range', default: 1, min: 0, max: 6, step: 1, tokens: ['--el-border-width'], support: { element: 'approx' } },
  { key: 'border.style', group: 'Shape', label: '描边样式', kind: 'select', default: 'solid', options: [
    { label: '实线 solid', value: 'solid' },
    { label: '双线 double', value: 'double' },
  ], tokens: ['--app-border-style'], support: { element: 'approx' } },
  { key: 'density', group: 'Density', label: '密度', kind: 'select', default: 'cozy', options: [
    { label: '紧凑 compact', value: 'compact' },
    { label: '舒适 cozy', value: 'cozy' },
    { label: '宽松 airy', value: 'airy' },
  ], tokens: ['--app-control-pad-*', '--app-card-pad'], support: { element: 'approx' } },
  { key: 'typography.fontSizeBase', group: 'Typography', label: '基准字号 (px)', kind: 'range', default: 14, min: 12, max: 20, step: 1, tokens: ['--el-font-size-base'], support: { element: 'native' } },
  { key: 'typography.lineHeight', group: 'Typography', label: '行高', kind: 'range', default: 1.5, min: 1.2, max: 2, step: 0.05, tokens: ['--app-line-height'], support: { element: 'native' } },
  { key: 'typography.letterSpacing', group: 'Typography', label: '字距 (px)', kind: 'range', default: 0, min: -1, max: 3, step: 0.5, tokens: ['--app-letter-spacing'], support: { element: 'native' } },
  { key: 'typography.sans', group: 'Typography', label: '字体族', kind: 'text', default: "'Helvetica Neue', Arial, sans-serif", tokens: ['--el-font-family'], support: { element: 'native' } },
  { key: 'typography.display', group: 'Typography', label: '标题字体 Display', kind: 'text', default: "'Helvetica Neue', Arial, sans-serif", tokens: ['--app-font-display'], support: { element: 'approx' } },
  { key: 'typography.headingWeight', group: 'Typography', label: '标题字重', kind: 'range', default: 600, min: 300, max: 900, step: 50, tokens: ['--app-heading-weight'], support: { element: 'approx' } },
  { key: 'typography.headingTracking', group: 'Typography', label: '标题字距 (em)', kind: 'range', default: 0, min: -0.1, max: 0.2, step: 0.005, tokens: ['--app-letter-spacing-heading'], support: { element: 'approx' } },
  { key: 'typography.labelTransform', group: 'Typography', label: '小标签大小写', kind: 'select', default: 'none', options: [
    { label: '原样', value: 'none' },
    { label: '全部大写', value: 'uppercase' },
  ], tokens: ['--app-label-transform'], support: { element: 'approx' } },
  { key: 'typography.labelTracking', group: 'Typography', label: '小标签字距 (em)', kind: 'range', default: 0.06, min: 0, max: 0.4, step: 0.01, tokens: ['--app-label-tracking'], support: { element: 'approx' } },
  { key: 'motion.duration', group: 'Motion', label: '过渡时长 (ms)', kind: 'range', default: 300, min: 0, max: 600, step: 50, tokens: ['--el-transition-duration'], support: { element: 'native' } },
  { key: 'motion.easing', group: 'Motion', label: '缓动曲线', kind: 'select', default: 'ease-out', options: [
    { label: '线性 linear', value: 'linear' },
    { label: '标准 ease', value: 'ease' },
    { label: '缓出 ease-out', value: 'ease-out' },
    { label: '克制 standard', value: 'standard' },
    { label: '弹性 expressive', value: 'expressive' },
  ], tokens: ['--el-transition-function'], support: { element: 'approx' } },
]

export const manifest: CapabilityManifest = {
  id: FRAMEWORK,
  label: 'Element Plus',
  libraryVersion: 'element-plus@2.x',
  sandbox: 'preview-element.html',
  controls,
  componentGallery: ['button', 'input', 'select', 'switch', 'checkbox', 'tag', 'alert', 'card', 'table', 'pagination', 'dialog'],
}

// ---- color scale ----------------------------------------------------------

const WHITE = 'hsl(0 0% 100%)'
const BLACK = 'hsl(0 0% 0%)'

/**
 * Element derives light-N (mix with white by N*10%) and dark-2 (mix with black
 * 20%). In dark mode the lighter steps must fall toward the dark surface
 * instead, otherwise pale pastel fills appear on a near-black page.
 */
export function colorScale(hex: string, mode: Mode = 'light'): Record<string, string> {
  const toward = mode === 'dark' ? 'hsl(240 4% 5%)' : WHITE
  return {
    '3': mixOklab(hex, toward, 0.3),
    '5': mixOklab(hex, toward, 0.5),
    '7': mixOklab(hex, toward, 0.7),
    '8': mixOklab(hex, toward, 0.8),
    '9': mixOklab(hex, toward, 0.9),
    'dark-2': mixOklab(hex, mode === 'dark' ? WHITE : BLACK, 0.2),
  }
}

const COLOR_ROLES = ['primary', 'success', 'warning', 'danger', 'info'] as const

/**
 * Map the derived semantic tokens onto Element Plus' variable names. Element
 * has a much larger token surface than Nuxt UI, including dark-mode fills.
 */
export function computeElementVars(doc: ThemeDoc, mode: Mode = 'light'): Record<string, string> {
  const { vars } = deriveTheme(doc, mode)
  const out: Record<string, string> = {}

  for (const role of COLOR_ROLES) {
    const hex = vars[`--ui-${role}`]
    if (!hex) continue
    out[`--el-color-${role}`] = hex
    for (const [k, v] of Object.entries(colorScale(hex, mode))) {
      out[`--el-color-${role}-light-${k}`] = v
    }
  }

  out['--el-border-radius-base'] = vars['--ui-radius']
  out['--el-border-radius-small'] = vars['--ui-radius-sm']
  out['--el-border-radius-round'] = vars['--ui-radius-round']
  out['--el-box-shadow'] = vars['--ui-shadow']
  out['--el-box-shadow-light'] = vars['--ui-shadow-sm']
  out['--el-font-size-base'] = vars['--ui-font-size']
  out['--el-font-family'] = vars['--ui-font-sans']
  out['--el-line-height'] = vars['--ui-line-height']
  out['--el-letter-spacing'] = vars['--ui-letter-spacing']
  out['--el-transition-duration'] = vars['--ui-transition-duration']
  out['--el-transition-function'] = vars['--ui-ease']
  out['--el-border-width'] = vars['--ui-border-width']

  out['--el-bg-color'] = vars['--ui-bg-raised']
  out['--el-bg-color-page'] = vars['--ui-bg']
  out['--el-bg-color-overlay'] = vars['--ui-bg-raised']
  out['--el-fill-color'] = vars['--ui-bg-muted']
  out['--el-fill-color-light'] = vars['--ui-bg-muted']
  out['--el-fill-color-lighter'] = vars['--ui-bg-muted']
  out['--el-fill-color-blank'] = vars['--ui-bg-raised']
  out['--el-fill-color-dark'] = vars['--ui-bg-sunken']
  out['--el-border-color'] = vars['--ui-border']
  out['--el-border-color-light'] = vars['--ui-border-subtle']
  out['--el-border-color-lighter'] = vars['--ui-border-subtle']
  out['--el-border-color-dark'] = vars['--ui-border-strong']
  out['--el-border-color-darker'] = vars['--ui-border-strong']
  out['--el-text-color-primary'] = vars['--ui-text']
  out['--el-text-color-regular'] = vars['--ui-text']
  out['--el-text-color-secondary'] = vars['--ui-text-muted']
  out['--el-text-color-placeholder'] = vars['--ui-text-subtle']
  out['--el-text-color-disabled'] = vars['--ui-text-disabled']

  const overrides = doc.tokens?.[mode]
  if (overrides) Object.assign(out, overrides)
  // Element reads colors as hsl() too — one notation across preview, export and panel.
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

export const elementAdapter: ThemeAdapter = {
  id: FRAMEWORK,
  capabilities: manifest,
  compile(ir: ThemeDoc): CompileResult {
    const doc = resolveDoc(ir)
    const css =
      cssBlock(':root', computeElementVars(doc, 'light')) +
      '\n' +
      cssBlock('.dark', computeElementVars(doc, 'dark')) +
      '\n' +
      appAliasCss(doc)
    const config = `// Element Plus — 运行期覆盖（贴到全局样式即可）
// 也可用构建期 SCSS：
// @forward 'element-plus/theme-chalk/src/common/var.scss' with (
//   $colors: (
//     'primary': ('base': ${doc.colors?.primary ?? 'hsl(210 100% 63%)'}),
//   ),
//   $border-radius: ('base': ${doc.radius?.base ?? 4}px),
// );
${css}`
    const notes = [
      'Element Plus 原生支持 --el-box-shadow* 语义 token，阴影为 native（区别于 Nuxt UI 的 approx）。',
      '颜色由 OKLCH 明度阶梯派生（light-3/5/7/8/9、dark-2），保证与主色一致；不再是 sRGB 直接混白。',
      '背景 / 边框 / 文字按语义分层（page / card / overlay / fill / border / text），暗色同样由种子推导。',
      'Element 的 SCSS 变量可在构建期用 @forward ... with (...) 覆盖；此处导出运行期 :root + .dark 方案。',
    ]
    return { css, config, configFile: 'theme.scss', notes }
  },
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }) {
    if (typeof document === 'undefined') return
    const doc = resolveDoc(ir)
    const dark = !!opts?.dark
    const mode: Mode = dark ? 'dark' : 'light'
    // The Element gallery's own headings use the framework-neutral tokens, so
    // publish both sets.
    const root = document.documentElement
    const vars = { ...themeVars(doc, mode), ...computeElementVars(doc, mode) }
    applyVars(root, vars)
    root.classList.toggle('dark', dark)
    root.classList.toggle('material-glass', vars['--ui-material'] === 'glass')
    applyAppAliases(doc, dark)
  },
}

export { colorScale as elementColorScale }
export default elementAdapter