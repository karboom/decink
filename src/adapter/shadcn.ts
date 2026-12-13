import { resolveDoc, type ThemeDoc } from '../core/ir'
import { parseColor, rgbToHsl } from '../core/contrast'
import { deriveTheme, themeVars, type Mode } from '../core/theme-derive'
import { appAliasCss, applyAppAliases } from '../core/aliases'
import type { CapabilityManifest, CompileResult, ControlDescriptor, ThemeAdapter } from './types'

const FRAMEWORK = 'shadcn'
const S = { shadcn: 'native' as const }
const A = { shadcn: 'approx' as const }

const controls: ControlDescriptor[] = [
  { key: 'colors.primary', group: 'Colors', label: '主色 Primary', kind: 'color', default: 'hsl(222 47% 11%)', tokens: ['--primary', '--primary-foreground', '--ring'], support: S },
  { key: 'colors.success', group: 'Colors', label: '成功 Success', kind: 'color', default: 'hsl(142 71% 45%)', tokens: ['--success'], support: S },
  { key: 'colors.warning', group: 'Colors', label: '警告 Warning', kind: 'color', default: 'hsl(38 92% 50%)', tokens: ['--warning'], support: S },
  { key: 'colors.danger', group: 'Colors', label: '危险 Destructive', kind: 'color', default: 'hsl(0 72% 51%)', tokens: ['--destructive', '--destructive-foreground'], support: S },
  { key: 'colors.info', group: 'Colors', label: '信息 Info', kind: 'color', default: 'hsl(199 89% 48%)', tokens: ['--info'], support: S },
  { key: 'surface.base', group: 'Surface', label: '页面背景', kind: 'color', default: 'hsl(0 0% 100%)', tokens: ['--background', '--foreground'], support: S },
  { key: 'surface.muted', group: 'Surface', label: '次级背景 Muted', kind: 'color', default: 'hsl(210 40% 96%)', tokens: ['--muted', '--muted-foreground'], support: S },
  { key: 'surface.border', group: 'Surface', label: '边框 Border', kind: 'color', default: 'hsl(214 32% 91%)', tokens: ['--border', '--input'], support: S },
  { key: 'surface.text', group: 'Surface', label: '正文文字色', kind: 'color', default: 'hsl(222 47% 11%)', tokens: ['--foreground', '--card-foreground'], support: S },
  { key: 'surface.material', group: 'Surface', label: '表面材质', kind: 'select', default: 'solid', options: [
    { label: '实色 solid', value: 'solid' },
    { label: '玻璃 glass', value: 'glass' },
  ], tokens: ['--app-blur'], support: A },
  { key: 'gradient.from', group: 'Colors', label: '渐变色 A', kind: 'color', default: 'hsl(222 47% 11%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.to', group: 'Colors', label: '渐变色 B', kind: 'color', default: 'hsl(239 84% 67%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.angle', group: 'Colors', label: '渐变角度', kind: 'range', default: 135, min: 0, max: 360, step: 5, tokens: ['--app-grad'], support: A },
  { key: 'radius.base', group: 'Shape', label: '圆角 Base (px)', kind: 'range', default: 8, min: 0, max: 24, step: 1, tokens: ['--radius'], support: S },
  { key: 'radius.small', group: 'Shape', label: '圆角 Small (px)', kind: 'range', default: 4, min: 0, max: 16, step: 1, tokens: ['--radius'], support: A },
  { key: 'radius.round', group: 'Shape', label: '圆角 Round (px)', kind: 'range', default: 12, min: 0, max: 32, step: 1, tokens: ['--radius'], support: A },
  {
    key: 'shadow',
    group: 'Elevation',
    label: '阴影 Shadow',
    kind: 'select',
    default: 'sm',
    options: [
      { label: 'none', value: 'none' },
      { label: 'sm', value: 'sm' },
      { label: 'md', value: 'md' },
      { label: 'lg', value: 'lg' },
      { label: 'xl', value: 'xl' },
    ],
    tokens: ['--shadow', 'box-shadow'],
    support: A,
  },
  { key: 'elevation.style', group: 'Elevation', label: '阴影性格', kind: 'select', default: 'soft', options: [
    { label: '柔和 soft', value: 'soft' },
    { label: '无阴影 flat', value: 'flat' },
    { label: '硬偏移 offset', value: 'offset' },
  ], tokens: ['--shadow'], support: A },
  { key: 'elevation.offset', group: 'Elevation', label: '偏移量 (px)', kind: 'range', default: 5, min: 0, max: 16, step: 1, tokens: ['--shadow'], support: A },
  { key: 'border.width', group: 'Shape', label: '描边宽度 (px)', kind: 'range', default: 1, min: 0, max: 6, step: 1, tokens: ['border-width'], support: A },
  { key: 'border.style', group: 'Shape', label: '描边样式', kind: 'select', default: 'solid', options: [
    { label: '实线 solid', value: 'solid' },
    { label: '双线 double', value: 'double' },
  ], tokens: ['--app-border-style'], support: A },
  { key: 'density', group: 'Density', label: '密度', kind: 'select', default: 'cozy', options: [
    { label: '紧凑 compact', value: 'compact' },
    { label: '舒适 cozy', value: 'cozy' },
    { label: '宽松 airy', value: 'airy' },
  ], tokens: ['--app-control-pad-*', '--app-card-pad'], support: A },
  { key: 'typography.fontSizeBase', group: 'Typography', label: '基准字号 (px)', kind: 'range', default: 14, min: 12, max: 20, step: 1, tokens: ['--font-size'], support: A },
  { key: 'typography.lineHeight', group: 'Typography', label: '行高', kind: 'range', default: 1.5, min: 1.2, max: 2, step: 0.05, tokens: ['--app-line-height'], support: A },
  { key: 'typography.letterSpacing', group: 'Typography', label: '字距 (px)', kind: 'range', default: 0, min: -1, max: 3, step: 0.5, tokens: ['--app-letter-spacing'], support: A },
  { key: 'typography.sans', group: 'Typography', label: '字体族', kind: 'text', default: 'Inter, ui-sans-serif, system-ui, sans-serif', tokens: ['--font-sans'], support: S },
  { key: 'typography.display', group: 'Typography', label: '标题字体 Display', kind: 'text', default: 'Inter, ui-sans-serif, system-ui, sans-serif', tokens: ['--font-sans'], support: A },
  { key: 'typography.headingWeight', group: 'Typography', label: '标题字重', kind: 'range', default: 600, min: 300, max: 900, step: 50, tokens: ['--app-heading-weight'], support: A },
  { key: 'typography.headingTracking', group: 'Typography', label: '标题字距 (em)', kind: 'range', default: -0.02, min: -0.1, max: 0.2, step: 0.005, tokens: ['--app-letter-spacing-heading'], support: A },
  { key: 'typography.labelTransform', group: 'Typography', label: '小标签大小写', kind: 'select', default: 'none', options: [
    { label: '原样', value: 'none' },
    { label: '全部大写', value: 'uppercase' },
  ], tokens: ['--app-label-transform'], support: A },
  { key: 'typography.labelTracking', group: 'Typography', label: '小标签字距 (em)', kind: 'range', default: 0.06, min: 0, max: 0.4, step: 0.01, tokens: ['--app-label-tracking'], support: A },
  { key: 'motion.duration', group: 'Motion', label: '过渡时长 (ms)', kind: 'range', default: 150, min: 0, max: 600, step: 50, tokens: ['--app-duration'], support: A },
  { key: 'motion.easing', group: 'Motion', label: '缓动曲线', kind: 'select', default: 'ease-out', options: [
    { label: '线性 linear', value: 'linear' },
    { label: '标准 ease', value: 'ease' },
    { label: '缓出 ease-out', value: 'ease-out' },
    { label: '克制 standard', value: 'standard' },
    { label: '弹性 expressive', value: 'expressive' },
  ], tokens: ['--app-ease'], support: A },
]

export const manifest: CapabilityManifest = {
  id: FRAMEWORK,
  label: 'shadcn-vue',
  libraryVersion: 'shadcn-vue@2.x (Reka UI tokens)',
  sandbox: 'preview-shadcn.html',
  controls,
  componentGallery: ['button', 'input', 'select', 'checkbox', 'switch', 'badge', 'alert', 'card', 'table', 'tabs', 'dialog', 'progress'],
}

/** shadcn tokens are bare HSL triplets: `--primary: 222 47% 11%`. */
function triplet(value: string | undefined): string {
  if (!value) return '0 0% 0%'
  const rgb = parseColor(value)
  if (!rgb) return '0 0% 0%'
  const { h, s, l } = rgbToHsl(rgb)
  return `${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`
}

export function computeShadcnVars(doc: ThemeDoc, mode: Mode = 'light'): Record<string, string> {
  const { vars } = deriveTheme(doc, mode)
  const resolved = resolveDoc(doc)
  const t = resolved.typography ?? {}
  const out: Record<string, string> = {
    '--background': triplet(vars['--ui-bg']),
    '--foreground': triplet(vars['--ui-text']),
    '--card': triplet(vars['--ui-bg-raised']),
    '--card-foreground': triplet(vars['--ui-text']),
    '--popover': triplet(vars['--ui-bg-elevated']),
    '--popover-foreground': triplet(vars['--ui-text']),
    '--primary': triplet(vars['--ui-primary']),
    '--primary-foreground': triplet(vars['--ui-on-primary']),
    '--secondary': triplet(vars['--ui-bg-muted']),
    '--secondary-foreground': triplet(vars['--ui-text']),
    '--muted': triplet(vars['--ui-bg-muted']),
    '--muted-foreground': triplet(vars['--ui-text-muted']),
    '--accent': triplet(vars['--ui-bg-accented']),
    '--accent-foreground': triplet(vars['--ui-text-highlighted']),
    '--destructive': triplet(vars['--ui-danger']),
    '--destructive-foreground': triplet(vars['--ui-on-danger']),
    '--success': triplet(vars['--ui-success']),
    '--success-foreground': triplet(vars['--ui-on-success']),
    '--warning': triplet(vars['--ui-warning']),
    '--warning-foreground': triplet(vars['--ui-on-warning']),
    '--info': triplet(vars['--ui-info']),
    '--info-foreground': triplet(vars['--ui-on-info']),
    '--border': triplet(vars['--ui-border']),
    '--input': triplet(vars['--ui-border']),
    '--ring': triplet(vars['--ui-primary']),
    '--chart-1': triplet(vars['--ui-primary']),
    '--chart-2': triplet(vars['--ui-info']),
    '--chart-3': triplet(vars['--ui-success']),
    '--chart-4': triplet(vars['--ui-warning']),
    '--chart-5': triplet(vars['--ui-danger']),
    '--radius': `${resolved.radius?.base ?? 8}px`,
    '--font-sans': t.sans ?? 'Inter, ui-sans-serif, system-ui, sans-serif',
    '--font-mono': t.mono ?? "'JetBrains Mono', ui-monospace, monospace",
    '--shadow': vars['--ui-shadow'],
  }

  const overrides = doc.tokens?.[mode]
  if (overrides) Object.assign(out, overrides)
  return out
}

function cssBlock(selector: string, vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')
  return `${selector} {\n${body}\n}`
}

/**
 * The shadcn token surface as a stylesheet. Shared verbatim with the React
 * adapter (`react-shadcn`): both libraries read the same bare-HSL tokens, so
 * the exported CSS must be byte-identical.
 */
export function shadcnCss(doc: ThemeDoc): string {
  return cssBlock(':root', computeShadcnVars(doc, 'light')) + '\n\n' + cssBlock('.dark', computeShadcnVars(doc, 'dark'))
}

let appliedVars = new Set<string>()

function applyVars(root: HTMLElement, vars: Record<string, string>): void {
  for (const key of appliedVars) {
    if (!(key in vars)) root.style.removeProperty(key)
  }
  for (const [key, val] of Object.entries(vars)) root.style.setProperty(key, val)
  appliedVars = new Set(Object.keys(vars))
}

export const shadcnAdapter: ThemeAdapter = {
  id: FRAMEWORK,
  capabilities: manifest,
  compile(ir: ThemeDoc): CompileResult {
    const doc = resolveDoc(ir)
    const css = shadcnCss(doc) + '\n\n' + appAliasCss(doc)
    const config = `/* Generated by decink · adapter ${FRAMEWORK}
   shadcn-vue 约定：令牌是裸 HSL 三元组，组件用 hsl(var(--primary))。
   贴进 globals.css，暗色由 .dark 类切换。 */
${css}`
    const notes = [
      'shadcn-vue 的令牌是裸 HSL 三元组（--primary: 222 47% 11%），IR 本身以 hsl() 存色，可无损直通。',
      '组件使用 hsl(var(--x)) 消费令牌；暗色按官方约定写在 .dark 块内。',
      '--radius 为像素值，卡片 / 按钮 / 输入框共用同一圆角基准。',
      'success / warning / info 是本项目对 shadcn 默认令牌集的扩展，配色页与业务页会用到。',
    ]
    return { css, config, configFile: 'globals.css', notes }
  },
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }) {
    if (typeof document === 'undefined') return
    const doc = resolveDoc(ir)
    const dark = !!opts?.dark
    const mode: Mode = dark ? 'dark' : 'light'
    const root = document.documentElement
    // The local shadcn components read only their own tokens, but the shared
    // page vocabulary still needs the neutral set.
    const vars = { ...themeVars(doc, mode), ...computeShadcnVars(doc, mode) }
    applyVars(root, vars)
    root.style.colorScheme = dark ? 'dark' : 'light'
    root.classList.toggle('dark', dark)
    root.classList.toggle('material-glass', vars['--ui-material'] === 'glass')
    applyAppAliases(doc, dark)
  },
}

export default shadcnAdapter
