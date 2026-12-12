import { resolveDoc, type ThemeDoc } from '../core/ir'
import { deriveTheme, themeVars, type Mode } from '../core/theme-derive'
import { appAliasCss, applyAppAliases } from '../core/aliases'
import type { CapabilityManifest, CompileResult, ControlDescriptor, ThemeAdapter } from './types'
import { emitTheme } from '../core/theme-bridge'

const FRAMEWORK = 'antd'
const S = { antd: 'native' as const }
const A = { antd: 'approx' as const }

const controls: ControlDescriptor[] = [
  { key: 'colors.primary', group: 'Colors', label: '主色 Primary', kind: 'color', default: 'hsl(217 91% 60%)', tokens: ['token.colorPrimary', 'token.colorPrimaryBg', 'token.colorPrimaryBorder'], support: S },
  { key: 'colors.success', group: 'Colors', label: '成功 Success', kind: 'color', default: 'hsl(142 71% 45%)', tokens: ['token.colorSuccess'], support: S },
  { key: 'colors.warning', group: 'Colors', label: '警告 Warning', kind: 'color', default: 'hsl(38 92% 50%)', tokens: ['token.colorWarning'], support: S },
  { key: 'colors.danger', group: 'Colors', label: '错误 Error', kind: 'color', default: 'hsl(0 84% 60%)', tokens: ['token.colorError'], support: S },
  { key: 'colors.info', group: 'Colors', label: '信息 Info', kind: 'color', default: 'hsl(199 89% 48%)', tokens: ['token.colorInfo'], support: S },
  { key: 'surface.base', group: 'Surface', label: '页面背景', kind: 'color', default: 'hsl(0 0% 100%)', tokens: ['token.colorBgBase', 'token.colorBgLayout'], support: S },
  { key: 'surface.muted', group: 'Surface', label: '次级背景', kind: 'color', default: 'hsl(210 40% 98%)', tokens: ['token.colorFillSecondary', 'token.colorFillTertiary'], support: S },
  { key: 'surface.border', group: 'Surface', label: '边框色', kind: 'color', default: 'hsl(214 32% 91%)', tokens: ['token.colorBorder', 'token.colorBorderSecondary'], support: S },
  { key: 'surface.text', group: 'Surface', label: '正文文字色', kind: 'color', default: 'hsl(222 47% 11%)', tokens: ['token.colorText', 'token.colorTextSecondary'], support: S },
  { key: 'surface.material', group: 'Surface', label: '表面材质', kind: 'select', default: 'solid', options: [
    { label: '实色 solid', value: 'solid' },
    { label: '玻璃 glass', value: 'glass' },
  ], tokens: ['--app-blur'], support: A },
  { key: 'gradient.from', group: 'Colors', label: '渐变色 A', kind: 'color', default: 'hsl(217 91% 60%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.to', group: 'Colors', label: '渐变色 B', kind: 'color', default: 'hsl(239 84% 67%)', tokens: ['--app-grad'], support: A },
  { key: 'gradient.angle', group: 'Colors', label: '渐变角度', kind: 'range', default: 135, min: 0, max: 360, step: 5, tokens: ['--app-grad'], support: A },
  { key: 'radius.base', group: 'Shape', label: '圆角 Base (px)', kind: 'range', default: 6, min: 0, max: 24, step: 1, tokens: ['token.borderRadius'], support: S },
  { key: 'radius.small', group: 'Shape', label: '圆角 Small (px)', kind: 'range', default: 4, min: 0, max: 16, step: 1, tokens: ['token.borderRadiusSM'], support: S },
  { key: 'radius.round', group: 'Shape', label: '圆角 Round (px)', kind: 'range', default: 12, min: 0, max: 32, step: 1, tokens: ['token.borderRadiusLG'], support: S },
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
    tokens: ['token.boxShadow', 'token.boxShadowSecondary'],
    support: S,
  },
  { key: 'elevation.style', group: 'Elevation', label: '阴影性格', kind: 'select', default: 'soft', options: [
    { label: '柔和 soft', value: 'soft' },
    { label: '无阴影 flat', value: 'flat' },
    { label: '硬偏移 offset', value: 'offset' },
  ], tokens: ['token.boxShadow'], support: A },
  { key: 'elevation.offset', group: 'Elevation', label: '偏移量 (px)', kind: 'range', default: 5, min: 0, max: 16, step: 1, tokens: ['token.boxShadow'], support: A },
  { key: 'border.width', group: 'Shape', label: '描边宽度 (px)', kind: 'range', default: 1, min: 0, max: 6, step: 1, tokens: ['token.lineWidth'], support: S },
  { key: 'border.style', group: 'Shape', label: '描边样式', kind: 'select', default: 'solid', options: [
    { label: '实线 solid', value: 'solid' },
    { label: '双线 double', value: 'double' },
  ], tokens: ['--app-border-style'], support: A },
  { key: 'density', group: 'Density', label: '密度', kind: 'select', default: 'cozy', options: [
    { label: '紧凑 compact', value: 'compact' },
    { label: '舒适 cozy', value: 'cozy' },
    { label: '宽松 airy', value: 'airy' },
  ], tokens: ['token.controlHeight', 'token.padding*'], support: S },
  { key: 'typography.fontSizeBase', group: 'Typography', label: '基准字号 (px)', kind: 'range', default: 14, min: 12, max: 20, step: 1, tokens: ['token.fontSize'], support: S },
  { key: 'typography.lineHeight', group: 'Typography', label: '行高', kind: 'range', default: 1.5, min: 1.2, max: 2, step: 0.05, tokens: ['token.lineHeight'], support: S },
  { key: 'typography.letterSpacing', group: 'Typography', label: '字距 (px)', kind: 'range', default: 0, min: -1, max: 3, step: 0.5, tokens: ['--app-letter-spacing'], support: A },
  { key: 'typography.sans', group: 'Typography', label: '字体族', kind: 'text', default: "-apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif", tokens: ['token.fontFamily'], support: S },
  { key: 'typography.display', group: 'Typography', label: '标题字体 Display', kind: 'text', default: "-apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif", tokens: ['token.fontFamily'], support: A },
  { key: 'typography.headingWeight', group: 'Typography', label: '标题字重', kind: 'range', default: 600, min: 300, max: 900, step: 50, tokens: ['--app-heading-weight'], support: A },
  { key: 'typography.headingTracking', group: 'Typography', label: '标题字距 (em)', kind: 'range', default: 0, min: -0.1, max: 0.2, step: 0.005, tokens: ['--app-letter-spacing-heading'], support: A },
  { key: 'typography.labelTransform', group: 'Typography', label: '小标签大小写', kind: 'select', default: 'none', options: [
    { label: '原样', value: 'none' },
    { label: '全部大写', value: 'uppercase' },
  ], tokens: ['--app-label-transform'], support: A },
  { key: 'typography.labelTracking', group: 'Typography', label: '小标签字距 (em)', kind: 'range', default: 0.06, min: 0, max: 0.4, step: 0.01, tokens: ['--app-label-tracking'], support: A },
  { key: 'motion.duration', group: 'Motion', label: '过渡时长 (ms)', kind: 'range', default: 200, min: 0, max: 600, step: 50, tokens: ['token.motionDurationMid'], support: S },
  { key: 'motion.easing', group: 'Motion', label: '缓动曲线', kind: 'select', default: 'ease-out', options: [
    { label: '线性 linear', value: 'linear' },
    { label: '标准 ease', value: 'ease' },
    { label: '缓出 ease-out', value: 'ease-out' },
    { label: '克制 standard', value: 'standard' },
    { label: '弹性 expressive', value: 'expressive' },
  ], tokens: ['token.motionEase*'], support: A },
]

export const manifest: CapabilityManifest = {
  id: FRAMEWORK,
  label: 'Ant Design Vue',
  libraryVersion: 'ant-design-vue@4.x',
  sandbox: 'preview-antd.html',
  controls,
  componentGallery: ['button', 'input', 'select', 'checkbox', 'switch', 'tag', 'alert', 'card', 'table', 'pagination', 'modal', 'steps'],
}

const EASE: Record<string, string> = {
  linear: 'linear',
  ease: 'ease',
  'ease-out': 'ease-out',
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
  expressive: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
}

function controlHeight(density: ThemeDoc['density']): number {
  return density === 'compact' ? 28 : density === 'airy' ? 40 : 32
}

/** Ant Design Vue tokens (ConfigProvider `theme.token`). Values are CSS colors. */
export function computeAntTokens(doc: ThemeDoc, mode: Mode = 'light'): Record<string, unknown> {
  const resolved = resolveDoc(doc)
  const { vars } = deriveTheme(resolved, mode)
  const t = resolved.typography ?? {}
  const duration = resolved.motion?.duration ?? 200
  const height = controlHeight(resolved.density)

  return {
    colorPrimary: vars['--ui-primary'],
    colorPrimaryHover: vars['--ui-primary-hover'],
    colorPrimaryActive: vars['--ui-primary-active'],
    colorPrimaryBg: vars['--ui-primary-soft'],
    colorPrimaryBgHover: vars['--ui-primary-soft'],
    colorPrimaryBorder: vars['--ui-primary-soft'],
    colorPrimaryText: vars['--ui-primary-text'],
    colorSuccess: vars['--ui-success'],
    colorSuccessBg: vars['--ui-success-soft'],
    colorSuccessBorder: vars['--ui-success-soft'],
    colorWarning: vars['--ui-warning'],
    colorWarningBg: vars['--ui-warning-soft'],
    colorWarningBorder: vars['--ui-warning-soft'],
    colorError: vars['--ui-danger'],
    colorErrorBg: vars['--ui-danger-soft'],
    colorErrorBorder: vars['--ui-danger-soft'],
    colorInfo: vars['--ui-info'],
    colorInfoBg: vars['--ui-info-soft'],
    colorInfoBorder: vars['--ui-info-soft'],
    colorLink: vars['--ui-primary-text'],
    colorLinkHover: vars['--ui-primary'],
    colorLinkActive: vars['--ui-primary-active'],
    colorTextBase: vars['--ui-text'],
    colorText: vars['--ui-text'],
    colorTextSecondary: vars['--ui-text-muted'],
    colorTextTertiary: vars['--ui-text-subtle'],
    colorTextQuaternary: vars['--ui-text-disabled'],
    colorTextHeading: vars['--ui-text-highlighted'],
    colorBgBase: vars['--ui-bg'],
    colorBgContainer: vars['--ui-bg-raised'],
    colorBgElevated: vars['--ui-bg-elevated'],
    colorBgLayout: vars['--ui-bg'],
    colorBgSpotlight: vars['--ui-bg-inverted'],
    colorFill: vars['--ui-bg-muted'],
    colorFillSecondary: vars['--ui-bg-muted'],
    colorFillTertiary: vars['--ui-bg-sunken'],
    colorFillQuaternary: vars['--ui-bg-sunken'],
    colorFillAlter: vars['--ui-bg-muted'],
    colorBorder: vars['--ui-border'],
    colorBorderSecondary: vars['--ui-border-subtle'],
    colorSplit: vars['--ui-border-subtle'],
    borderRadius: resolved.radius?.base ?? 6,
    borderRadiusXS: Math.max(0, (resolved.radius?.small ?? 4) - 2),
    borderRadiusSM: resolved.radius?.small ?? 4,
    borderRadiusLG: resolved.radius?.round ?? 12,
    fontFamily: t.sans,
    fontFamilyCode: t.mono,
    fontSize: t.fontSizeBase ?? 14,
    lineHeight: t.lineHeight ?? 1.5,
    controlHeight: height,
    controlHeightSM: height - 4,
    controlHeightLG: height + 8,
    padding: Math.round(height / 4),
    paddingSM: Math.round(height / 5),
    paddingXS: Math.round(height / 6),
    paddingLG: Math.round(height / 3),
    margin: Math.round(height / 2),
    marginSM: Math.round(height / 2.6),
    marginLG: Math.round(height / 1.4),
    boxShadow: vars['--ui-shadow'],
    boxShadowSecondary: vars['--ui-shadow-sm'],
    lineWidth: resolved.border?.width ?? 1,
    motionDurationFast: `${Math.round(duration * 0.6)}ms`,
    motionDurationMid: `${duration}ms`,
    motionDurationSlow: `${Math.round(duration * 1.6)}ms`,
    motionEaseInOut: EASE[resolved.motion?.easing ?? 'ease-out'] ?? 'ease-out',
    wireframe: false,
  }
}

export const antdAdapter: ThemeAdapter = {
  id: FRAMEWORK,
  capabilities: manifest,
  compile(ir: ThemeDoc): CompileResult {
    const doc = resolveDoc(ir)
    const light = computeAntTokens(doc, 'light')
    const css = appAliasCss(doc)
    const tokenLines = Object.entries(light)
      .map(([k, v]) => `      ${k}: ${typeof v === 'number' ? v : `'${String(v).replace(/'/g, "\\'")}'`},`)
      .join('\n')
    const config = `import { theme } from 'ant-design-vue'

// Generated by decink · adapter ${FRAMEWORK} (${manifest.libraryVersion})
// <a-config-provider :theme="antdTheme"> 包住应用根节点即可。
export const antdTheme = {
  algorithm: theme.darkAlgorithm, // 浅色用 theme.defaultAlgorithm
  token: {
${tokenLines}
  },
}
`
    const notes = [
      'Ant Design Vue 4 使用 CSS-in-JS：主题只能通过 ConfigProvider 的 token 对象下发，不能只靠 CSS 变量。',
      '预览沙箱因此挂了一层响应式 ConfigProvider；runtimeApply 通过 adapter 之间的桥接模块把 token 推给它。',
      '导出的 antdTheme 可直接用于 <a-config-provider :theme>；暗色切换用 theme.darkAlgorithm。',
      '页面共用令牌（--app-*）仍以 CSS 形式输出，保证生成页与组件墙的排版一致。',
    ]
    return { css, config, configFile: 'theme.antd.ts', notes }
  },
  runtimeApply(ir: ThemeDoc, opts?: { dark?: boolean }) {
    if (typeof document === 'undefined') return
    const doc = resolveDoc(ir)
    const dark = !!opts?.dark
    const mode: Mode = dark ? 'dark' : 'light'
    const root = document.documentElement
    const vars = themeVars(doc, mode)
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v)
    root.classList.toggle('dark', dark)
    root.classList.toggle('material-glass', vars['--ui-material'] === 'glass')
    root.style.colorScheme = dark ? 'dark' : 'light'
    applyAppAliases(doc, dark)
    // Ant Design Vue has no CSS-variable theme path: hand the token object to
    // the sandbox's ConfigProvider instead.
    emitTheme(FRAMEWORK, { dark, vars, tokens: computeAntTokens(doc, mode) })
  },
}

export default antdAdapter
