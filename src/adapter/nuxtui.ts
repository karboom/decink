import { resolveDoc, type ThemeDoc } from '../core/ir'
import { appAliasCss, applyAppAliases } from '../core/aliases'
import { themeVars, type Mode } from '../core/theme-derive'
import { parseColor } from '../core/contrast'
import type { CapabilityManifest, CompileResult, ControlDescriptor, ThemeAdapter } from './types'

const FRAMEWORK = 'nuxtui'

const controls: ControlDescriptor[] = [
  { key: 'colors.primary', group: 'Colors', label: '主色 Primary', kind: 'color', default: 'hsl(217 91% 60%)', tokens: ['--ui-primary'], support: { nuxtui: 'native' } },
  { key: 'colors.neutral', group: 'Colors', label: '中性色 Neutral', kind: 'color', default: 'hsl(215 16% 47%)', tokens: ['--ui-neutral'], support: { nuxtui: 'native' } },
  { key: 'colors.secondary', group: 'Colors', label: '次色 Secondary', kind: 'color', default: 'hsl(258 90% 66%)', tokens: ['--ui-secondary'], support: { nuxtui: 'native' } },
  { key: 'colors.success', group: 'Colors', label: '成功 Success', kind: 'color', default: 'hsl(142 71% 45%)', tokens: ['--ui-success'], support: { nuxtui: 'native' } },
  { key: 'colors.warning', group: 'Colors', label: '警告 Warning', kind: 'color', default: 'hsl(38 92% 50%)', tokens: ['--ui-warning'], support: { nuxtui: 'native' } },
  { key: 'colors.danger', group: 'Colors', label: '危险 Danger', kind: 'color', default: 'hsl(0 84% 60%)', tokens: ['--ui-danger'], support: { nuxtui: 'native' } },
  { key: 'colors.info', group: 'Colors', label: '信息 Info', kind: 'color', default: 'hsl(199 89% 48%)', tokens: ['--ui-info'], support: { nuxtui: 'native' } },
  { key: 'surface.base', group: 'Surface', label: '页面背景', kind: 'color', default: 'hsl(0 0% 100%)', tokens: ['--ui-bg'], support: { nuxtui: 'native' } },
  { key: 'surface.muted', group: 'Surface', label: '卡片 / 次级背景', kind: 'color', default: 'hsl(210 40% 98%)', tokens: ['--ui-bg-muted'], support: { nuxtui: 'native' } },
  { key: 'surface.border', group: 'Surface', label: '边框色', kind: 'color', default: 'hsl(214 32% 91%)', tokens: ['--ui-border'], support: { nuxtui: 'native' } },
  { key: 'surface.text', group: 'Surface', label: '正文文字色', kind: 'color', default: 'hsl(222 47% 11%)', tokens: ['--ui-text'], support: { nuxtui: 'native' } },
  { key: 'surface.material', group: 'Surface', label: '表面材质', kind: 'select', default: 'solid', options: [
    { label: '实色 solid', value: 'solid' },
    { label: '玻璃 glass', value: 'glass' },
  ], tokens: ['--ui-blur', '--ui-bg-raised'], support: { nuxtui: 'approx' } },
  { key: 'gradient.from', group: 'Colors', label: '渐变色 A', kind: 'color', default: 'hsl(217 91% 60%)', tokens: ['--ui-grad'], support: { nuxtui: 'approx' } },
  { key: 'gradient.to', group: 'Colors', label: '渐变色 B', kind: 'color', default: 'hsl(239 84% 67%)', tokens: ['--ui-grad'], support: { nuxtui: 'approx' } },
  { key: 'gradient.angle', group: 'Colors', label: '渐变角度', kind: 'range', default: 135, min: 0, max: 360, step: 5, tokens: ['--ui-grad'], support: { nuxtui: 'approx' } },
  { key: 'radius.base', group: 'Shape', label: '圆角 Base (px)', kind: 'range', default: 8, min: 0, max: 24, step: 1, tokens: ['--ui-radius'], support: { nuxtui: 'native' } },
  { key: 'radius.small', group: 'Shape', label: '圆角 Small (px)', kind: 'range', default: 4, min: 0, max: 16, step: 1, tokens: ['--ui-radius-sm'], support: { nuxtui: 'native' } },
  { key: 'radius.round', group: 'Shape', label: '圆角 Round (px)', kind: 'range', default: 12, min: 0, max: 32, step: 1, tokens: ['--ui-radius-round'], support: { nuxtui: 'native' } },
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
    tokens: ['--ui-shadow (v5) / per-component shadow-*'],
    support: { nuxtui: 'approx' },
  },
  { key: 'elevation.style', group: 'Elevation', label: '阴影性格', kind: 'select', default: 'soft', options: [
    { label: '柔和 soft', value: 'soft' },
    { label: '无阴影 flat', value: 'flat' },
    { label: '硬偏移 offset', value: 'offset' },
  ], tokens: ['--ui-shadow-*'], support: { nuxtui: 'approx' } },
  { key: 'elevation.offset', group: 'Elevation', label: '偏移量 (px)', kind: 'range', default: 5, min: 0, max: 16, step: 1, tokens: ['--ui-shadow-*'], support: { nuxtui: 'approx' } },
  { key: 'border.width', group: 'Shape', label: '描边宽度 (px)', kind: 'range', default: 1, min: 0, max: 6, step: 1, tokens: ['--ui-border-width'], support: { nuxtui: 'approx' } },
  { key: 'border.style', group: 'Shape', label: '描边样式', kind: 'select', default: 'solid', options: [
    { label: '实线 solid', value: 'solid' },
    { label: '双线 double', value: 'double' },
  ], tokens: ['--ui-border-style'], support: { nuxtui: 'approx' } },
  { key: 'density', group: 'Density', label: '密度', kind: 'select', default: 'cozy', options: [
    { label: '紧凑 compact', value: 'compact' },
    { label: '舒适 cozy', value: 'cozy' },
    { label: '宽松 airy', value: 'airy' },
  ], tokens: ['--ui-control-pad-*', '--ui-card-pad', '--ui-gap'], support: { nuxtui: 'approx' } },
  { key: 'typography.fontSizeBase', group: 'Typography', label: '基准字号 (px)', kind: 'range', default: 16, min: 12, max: 20, step: 1, tokens: ['--ui-font-size'], support: { nuxtui: 'native' } },
  { key: 'typography.lineHeight', group: 'Typography', label: '行高', kind: 'range', default: 1.5, min: 1.2, max: 2, step: 0.05, tokens: ['--ui-line-height'], support: { nuxtui: 'native' } },
  { key: 'typography.letterSpacing', group: 'Typography', label: '字距 (px)', kind: 'range', default: 0, min: -1, max: 3, step: 0.5, tokens: ['--ui-letter-spacing'], support: { nuxtui: 'native' } },
  { key: 'typography.sans', group: 'Typography', label: '无衬线字体', kind: 'text', default: "'Inter', system-ui, sans-serif", tokens: ['--ui-font-sans'], support: { nuxtui: 'native' } },
  { key: 'typography.mono', group: 'Typography', label: '等宽字体', kind: 'text', default: "'JetBrains Mono', monospace", tokens: ['--ui-font-mono'], support: { nuxtui: 'native' } },
  { key: 'typography.display', group: 'Typography', label: '标题字体 Display', kind: 'text', default: "'Inter', system-ui, sans-serif", tokens: ['--ui-font-display'], support: { nuxtui: 'approx' } },
  { key: 'typography.headingWeight', group: 'Typography', label: '标题字重', kind: 'range', default: 600, min: 300, max: 900, step: 50, tokens: ['--ui-heading-weight'], support: { nuxtui: 'native' } },
  { key: 'typography.headingTracking', group: 'Typography', label: '标题字距 (em)', kind: 'range', default: 0, min: -0.1, max: 0.2, step: 0.005, tokens: ['--ui-letter-spacing-heading'], support: { nuxtui: 'approx' } },
  { key: 'typography.labelTransform', group: 'Typography', label: '小标签大小写', kind: 'select', default: 'none', options: [
    { label: '原样', value: 'none' },
    { label: '全部大写', value: 'uppercase' },
  ], tokens: ['--ui-label-transform'], support: { nuxtui: 'approx' } },
  { key: 'typography.labelTracking', group: 'Typography', label: '小标签字距 (em)', kind: 'range', default: 0.06, min: 0, max: 0.4, step: 0.01, tokens: ['--ui-label-tracking'], support: { nuxtui: 'approx' } },
  { key: 'motion.duration', group: 'Motion', label: '过渡时长 (ms)', kind: 'range', default: 150, min: 0, max: 600, step: 50, tokens: ['--ui-transition-duration'], support: { nuxtui: 'approx' } },
  { key: 'motion.easing', group: 'Motion', label: '缓动曲线', kind: 'select', default: 'ease-out', options: [
    { label: '线性 linear', value: 'linear' },
    { label: '标准 ease', value: 'ease' },
    { label: '缓出 ease-out', value: 'ease-out' },
    { label: '克制 standard', value: 'standard' },
    { label: '弹性 expressive', value: 'expressive' },
  ], tokens: ['--ui-ease'], support: { nuxtui: 'approx' } },
]

export const manifest: CapabilityManifest = {
  id: FRAMEWORK,
  label: 'Nuxt UI',
  libraryVersion: '@nuxt/ui@4.12.x',
  sandbox: 'preview.html',
  controls,
  componentGallery: ['button', 'input', 'card', 'badge', 'alert', 'select', 'table', 'modal', 'tooltip'],
}

// Minimal palette name map so app.config.ts can reference a Nuxt UI palette.
const PALETTE_NAMES: Record<string, [number, number, number]> = {
  slate: [100, 116, 139], gray: [107, 114, 128], zinc: [113, 113, 122], neutral: [115, 115, 115],
  red: [239, 68, 68], orange: [249, 115, 22], amber: [245, 158, 11], yellow: [234, 179, 8],
  lime: [132, 204, 22], green: [34, 197, 94], emerald: [16, 185, 129], teal: [20, 184, 166],
  cyan: [6, 182, 212], sky: [14, 165, 233], blue: [59, 130, 246], indigo: [99, 102, 241],
  violet: [139, 92, 246], purple: [168, 85, 247], fuchsia: [217, 70, 239], pink: [236, 72, 153],
  rose: [244, 63, 94],
}

function nearestPalette(color: string): string {
  const parsed = parseColor(color) ?? { r: 0, g: 0, b: 0 }
  const { r, g, b } = parsed
  let best = 'blue'
  let bestDist = Infinity
  for (const [name, [pr, pg, pb]] of Object.entries(PALETTE_NAMES)) {
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2
    if (d < bestDist) {
      bestDist = d
      best = name
    }
  }
  return best
}

/**
 * Compute the CSS custom properties for one mode. All semantic tokens
 * (on-colors, text ladder, surfaces, tinted shadows) are derived from the
 * primary/neutral seeds — see core/theme-derive.ts.
 */
export function computeVars(doc: ThemeDoc, mode: Mode = 'light'): Record<string, string> {
  const vars = themeVars(doc, mode)
  // Nuxt UI v4 names the danger role `error`; keep both so either spelling works.
  for (const [key, val] of Object.entries(vars)) {
    if (!key.includes('danger')) continue
    vars[key.replace('danger', 'error')] = val
  }
  return vars
}

let appliedVars = new Set<string>()

function applyVars(root: HTMLElement, vars: Record<string, string>): void {
  for (const key of appliedVars) {
    if (!(key in vars)) root.style.removeProperty(key)
  }
  for (const [key, val] of Object.entries(vars)) root.style.setProperty(key, val)
  appliedVars = new Set(Object.keys(vars))
}

function cssBlock(selector: string, vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([k, val]) => `  ${k}: ${val};`)
    .join('\n')
  return `${selector} {\n${body}\n}`
}

export const nuxtuiAdapter: ThemeAdapter = {
  id: FRAMEWORK,
  capabilities: manifest,
  compile(ir: ThemeDoc): CompileResult {
    const doc = resolveDoc(ir)
    const parts = [
      cssBlock(':root', computeVars(doc, 'light')),
      cssBlock('.dark', computeVars(doc, 'dark')),
      appAliasCss(doc),
    ]
    const css = parts.join('\n\n') + '\n'

    const colors = doc.colors ?? {}
    const colorEntries = Object.entries(colors)
      .filter(([, val]) => !!val)
      .map(([role, val]) => `      ${role}: '${nearestPalette(val as string)}', // ${val}`)
      .join('\n')

    const config = `// Generated by decink · adapter ${FRAMEWORK} (${manifest.libraryVersion})
export default defineAppConfig({
  ui: {
    theme: {
      colors: [
${colorEntries}
      ],
    },
    // radius / colors are also emitted as CSS variables in main.css
  },
})
`

    const notes = [
      '阴影：Nuxt UI v4 无 --ui-shadow-* 语义 token，导出用派生值近似；逐组件 shadow-* 覆盖仍是精确做法（support: approx）。',
      '颜色：IR 存十六进制种子；--ui-* 由代码按 OKLCH 明度阶梯派生（含 on-color / 文字阶梯 / 边框 / 暗色），app.config 只映射最接近的 Nuxt 调色板名。',
      '暗色：.dark 块由同一组种子推导，不再是固定灰阶。',
    ]
    return { css, config, configFile: 'app.config.ts', notes }
  },
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }) {
    if (typeof document === 'undefined') return
    const doc = resolveDoc(ir)
    const dark = !!opts?.dark
    const vars = computeVars(doc, dark ? 'dark' : 'light')
    const root = document.documentElement
    applyVars(root, vars)
    root.classList.toggle('dark', dark)
    root.classList.toggle('material-glass', vars['--ui-material'] === 'glass')
    applyAppAliases(doc, dark)
  },
}

export { nearestPalette }
export default nuxtuiAdapter