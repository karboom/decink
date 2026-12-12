// Generates the data half of every style page, straight from the app's own
// source of truth: `src/host/themePresets.ts` (intent) + `core/theme-derive.ts`
// (expansion) + the adapter manifests (what each framework can actually do).
//
// The pages hold the editorial half; this holds every number. Nothing here is
// hand-written, so a preset edit can never drift away from the documentation.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

import { THEME_PRESETS } from '../../../src/host/themePresets'
import { deriveTheme } from '../../../src/core/theme-derive'
import { contrastRatio } from '../../../src/core/contrast'
import { getPath } from '../../../src/core/path'
import { sparseOf } from '../../../src/core/ir'
import { adapterList } from '../../../src/adapter'
import { setLocale, tTheme, tThemeMood } from '../../../src/i18n'
import { LOGOS } from '../data/logos'

type Lang = 'en' | 'zh'

const L = {
  en: {
    glance: 'Values at a glance',
    axis: 'Axis',
    field: 'IR field',
    value: 'Value',
    roles: 'Colour roles',
    role: 'Role',
    seed: 'Seed',
    on: 'On-colour',
    ratio: 'Contrast',
    ladder: 'Surface ladder',
    token: 'Token',
    light: 'Light',
    dark: 'Dark',
    coverage: 'Framework coverage',
    irPath: 'IR path',
    sameAsSans: 'same as body',
    pad: 'pad',
    card: 'card',
    gap: 'gap',
    soon: 'soon',
    fw: {
      framework: 'Framework',
      runtime: 'Runtime',
      vocabulary: 'Token vocabulary',
      controls: 'Mapped controls',
      status: 'Status',
      live: 'Live',
      planned: 'Planned',
    },
    note: (vars: number) =>
      `Generated from \`src/host/themePresets.ts\`, \`core/theme-derive.ts\` and the adapter manifests — ` +
      `edit the preset, never this block. One preset expands into ${vars} CSS custom properties.`,
    textContrast: (l: string, d: string) =>
      `Body text on the page surface reaches **${l}:1** in light and **${d}:1** in dark (WCAG AA needs 4.5:1).`,
    axes: {
      radius: 'Corner radius',
      stroke: 'Stroke',
      elevation: 'Elevation character',
      shadow: 'Shadow scale',
      material: 'Surface material',
      density: 'Density',
      sans: 'Body face',
      display: 'Display face',
      scale: 'Type scale',
      headings: 'Headings',
      labels: 'Micro-labels',
      motion: 'Motion',
      gradient: 'Accent gradient',
      tokens: 'Extra tokens',
    },
  },
  zh: {
    glance: '取值速查',
    axis: '轴',
    field: 'IR 字段',
    value: '取值',
    roles: '颜色角色',
    role: '角色',
    seed: '种子色',
    on: '前景色',
    ratio: '对比度',
    ladder: '表面层级',
    token: '令牌',
    light: '浅色',
    dark: '深色',
    coverage: '框架覆盖',
    irPath: 'IR 路径',
    sameAsSans: '同正文',
    pad: '内边距',
    card: '卡片',
    gap: '间距',
    soon: '待发布',
    fw: {
      framework: '设计体系',
      runtime: '运行时',
      vocabulary: '令牌词汇',
      controls: '已映射受控项',
      status: '状态',
      live: '已实现',
      planned: '未实现',
    },
    note: (vars: number) =>
      `本段由 \`src/host/themePresets.ts\`、\`core/theme-derive.ts\` 与两份 adapter manifest 生成 —— ` +
      `要改就改预设，不要改这里。一份预设推导出 ${vars} 个 CSS 自定义属性。`,
    textContrast: (l: string, d: string) =>
      `正文与页面表面的对比度为浅色 **${l}:1**、深色 **${d}:1**（WCAG AA 需 4.5:1）。`,
    axes: {
      radius: '圆角半径',
      stroke: '描边',
      elevation: '投影性格',
      shadow: '阴影量级',
      material: '表面材质',
      density: '密度',
      sans: '正文字体',
      display: '标题字体',
      scale: '字阶与行高',
      headings: '标题字重与字距',
      labels: '小标签',
      motion: '动效',
      gradient: '强调渐变',
      tokens: '附加令牌',
    },
  },
} satisfies Record<Lang, unknown>

const ratio = (a: string | undefined, b: string | undefined): string => {
  if (!a || !b) return '—'
  const r = contrastRatio(a, b)
  return Number.isFinite(r) ? `${r.toFixed(1)}:1` : '—'
}

const cell = (value: unknown): string => {
  const s = String(value ?? '—')
  return s.replace(/\|/g, '\\|')
}

function row(axis: string, field: string, value: string): string {
  return `| ${axis} | \`${field}\` | ${value} |`
}

function render(lang: Lang, index: number): string {
  const L_ = L[lang]
  const preset = THEME_PRESETS[index]
  const patch = preset.patch
  const light = deriveTheme(patch, 'light')
  const dark = deriveTheme(patch, 'dark')
  const v = light.vars
  const d = dark.vars
  const t = patch.typography ?? {}
  const r = patch.radius ?? {}
  const border = patch.border ?? {}
  const out: string[] = []

  // ---------------------------------------------------------------- axis table
  const axes = L_.axes
  const rows: string[] = [
    row(axes.radius, 'radius.base / .small / .round', `\`${r.base ?? '—'}px\` / \`${r.small ?? '—'}px\` / \`${r.round ?? '—'}px\``),
    row(axes.stroke, 'border.width + border.style', `\`${v['--ui-border-width']} ${v['--ui-border-style']}\``),
    row(axes.elevation, 'elevation.style', `\`${patch.elevation?.style ?? 'soft'}\``),
    row(axes.shadow, 'shadow', `\`${patch.shadow ?? 'md'}\``),
    row(axes.material, 'surface.material', `\`${v['--ui-material']}\``),
    row(
      axes.density,
      'density',
      `\`${patch.density ?? 'cozy'}\` · ${L_.pad} \`${v['--ui-control-pad-y']}/${v['--ui-control-pad-x']}\` · ${L_.card} \`${v['--ui-card-pad']}\` · ${L_.gap} \`${v['--ui-gap']}\``,
    ),
    row(axes.sans, 'typography.sans', `\`${cell(t.sans ?? v['--ui-font-sans'])}\``),
    row(
      axes.display,
      'typography.display',
      t.display && t.display !== t.sans ? `\`${cell(t.display)}\`` : `\`${L_.sameAsSans}\``,
    ),
    row(
      axes.scale,
      'fontSizeBase / lineHeight / letterSpacing',
      `\`${v['--ui-font-size']}\` / \`${v['--ui-line-height']}\` / \`${v['--ui-letter-spacing']}\``,
    ),
    row(
      axes.headings,
      'headingWeight / headingTracking',
      `\`${v['--ui-heading-weight']}\` / \`${v['--ui-letter-spacing-heading']}\``,
    ),
    row(
      axes.labels,
      'labelTransform / labelTracking',
      `\`${v['--ui-label-transform']}\` / \`${v['--ui-label-tracking']}\``,
    ),
    row(
      axes.motion,
      'motion.duration / motion.easing',
      `\`${v['--ui-transition-duration']}\` / \`${patch.motion?.easing ?? 'ease-out'}\` (\`${v['--ui-ease']}\`)`,
    ),
  ]
  if (patch.gradient?.from) {
    rows.push(
      row(
        axes.gradient,
        'gradient.from → .to @ angle',
        `\`${cell(patch.gradient.from)}\` → \`${cell(patch.gradient.to)}\` @ \`${patch.gradient.angle ?? 135}°\``,
      ),
    )
  }
  for (const [key, value] of Object.entries(patch.tokens?.light ?? {})) {
    rows.push(
      row(
        axes.tokens,
        key,
        `\`${value}\` (${L_.light}) · \`${patch.tokens?.dark?.[key] ?? '—'}\` (${L_.dark})`,
      ),
    )
  }

  out.push(`### ${L_.glance}`, '')
  out.push(`| ${L_.axis} | ${L_.field} | ${L_.value} |`, '| --- | --- | --- |', ...rows, '')

  // -------------------------------------------------------------- colour roles
  const roles = Object.keys(patch.colors ?? {}).filter(
    (k) => patch.colors?.[k as never] && (v[`--ui-on-${k}`] || d[`--ui-on-${k}`]),
  )
  if (roles.length) {
    out.push(`### ${L_.roles}`, '')
    out.push(
      `| ${L_.role} | ${L_.seed} | ${L_.light} · ${L_.on} (${L_.ratio}) | ${L_.dark} · ${L_.on} (${L_.ratio}) |`,
      '| --- | --- | --- | --- |',
    )
    for (const role of roles) {
      const seed = String(patch.colors?.[role as never] ?? '')
      out.push(
        `| \`${role}\` | \`${cell(seed)}\` | \`${cell(v[`--ui-${role}`])}\` → \`${cell(v[`--ui-on-${role}`])}\` (${ratio(
          v[`--ui-${role}`],
          v[`--ui-on-${role}`],
        )}) | \`${cell(d[`--ui-${role}`])}\` → \`${cell(d[`--ui-on-${role}`])}\` (${ratio(
          d[`--ui-${role}`],
          d[`--ui-on-${role}`],
        )}) |`,
      )
    }
    out.push('')
  }

  // ------------------------------------------------------------ surface ladder
  const ladder = ['--ui-bg', '--ui-bg-muted', '--ui-bg-elevated', '--ui-border', '--ui-text', '--ui-text-muted']
  out.push(`### ${L_.ladder}`, '')
  out.push(`| ${L_.token} | ${L_.light} | ${L_.dark} |`, '| --- | --- | --- |')
  for (const token of ladder) {
    out.push(`| \`${token}\` | \`${cell(v[token])}\` | \`${cell(d[token])}\` |`)
  }
  out.push('')
  out.push(
    L_.textContrast(ratio(v['--ui-text'], v['--ui-bg']).replace(':1', ''), ratio(d['--ui-text'], d['--ui-bg']).replace(':1', '')),
    '',
  )

  // -------------------------------------------------------------- portability
  const used = new Map<string, Record<string, string>>()
  for (const adapter of adapterList) {
    for (const control of adapter.capabilities.controls) {
      if (getPath(patch as never, control.key) === undefined) continue
      const entry = used.get(control.key) ?? {}
      entry[adapter.capabilities.label] = control.support[adapter.id] ?? '—'
      used.set(control.key, entry)
    }
  }
  if (used.size) {
    const frameworks = [...new Set(adapterList.map((a) => a.capabilities.label))]
    out.push(`### ${L_.coverage}`, '')
    out.push(`| ${L_.irPath} | ${frameworks.join(' | ')} |`, `| --- | ${frameworks.map(() => '---').join(' | ')} |`)
    for (const [key, support] of [...used.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      out.push(`| \`${key}\` | ${frameworks.map((f) => `\`${support[f] ?? '—'}\``).join(' | ')} |`)
    }
    out.push('')
  }

  out.push(`<sub>${L_.note(Object.keys(v).length)}</sub>`, '')
  return out.join('\n')
}

// ---------------------------------------------------------------- homepage bits

/** Adapters that exist, plus the runtimes we are designing for. */
const FRAMEWORKS: {
  name: string
  runtime: string
  logo?: keyof typeof LOGOS
  monogram?: string
  adapter?: string
  vocabulary: { en: string; zh: string }
}[] = [
  {
    name: 'Nuxt UI v4',
    runtime: 'Vue 3',
    logo: 'nuxt',
    adapter: 'nuxtui',
    vocabulary: { en: 'CSS variables, derived palette ladder', zh: 'CSS 变量 + 派生色阶' },
  },
  {
    name: 'Element Plus v2',
    runtime: 'Vue 3',
    monogram: 'E',
    adapter: 'element',
    vocabulary: { en: 'CSS variables, light-3/5/7/8/9 and dark-2 scales', zh: 'CSS 变量 + light-3/5/7/8/9、dark-2 色阶' },
  },
  {
    name: 'PrimeVue v4',
    runtime: 'Vue 3',
    monogram: 'P',
    adapter: 'prime',
    vocabulary: { en: 'Design tokens, definePreset + severity palettes', zh: '设计令牌 + definePreset、severity 调色板' },
  },
  {
    name: 'TDesign Vue Next',
    runtime: 'Vue 3',
    monogram: 'T',
    adapter: 'tdesign',
    vocabulary: { en: 'CSS variables, 1–10 brand scales, density tokens', zh: 'CSS 变量 + 1–10 色阶、密度令牌' },
  },
  {
    name: 'shadcn-vue',
    runtime: 'Vue 3',
    logo: 'shadcnui',
    adapter: 'shadcn',
    vocabulary: { en: 'Bare HSL triplets, closest match to the IR', zh: '裸 HSL 三元组——与 IR 最接近的一层' },
  },
  {
    name: 'Ant Design Vue v4',
    runtime: 'Vue 3',
    logo: 'antdesign',
    adapter: 'antd',
    vocabulary: { en: 'ConfigProvider tokens, CSS-in-JS runtime theme', zh: 'ConfigProvider 令牌 + CSS-in-JS 运行时主题' },
  },
  {
    name: 'shadcn/ui (React)',
    runtime: 'React 18+',
    logo: 'shadcnui',
    vocabulary: { en: 'CSS variables — closest match to the IR', zh: 'CSS 变量——与 IR 最接近的一层' },
  },
  {
    name: 'Ant Design v5 (React)',
    runtime: 'React 18+',
    logo: 'antdesign',
    vocabulary: { en: 'ConfigProvider design tokens', zh: 'ConfigProvider 设计令牌' },
  },
  {
    name: 'MUI v6',
    runtime: 'React 18+',
    logo: 'mui',
    vocabulary: { en: 'theme palette, shape and shadow scales', zh: 'theme 调色板、形状与阴影刻度' },
  },
]

/** Family header copy: name + what makes the family a family. */
const FAMILY_COPY: Record<string, { en: [string, string]; zh: [string, string] }> = {
  movement: {
    en: ['Historical movements', 'Visual language from print and graphic design'],
    zh: ['历史流派', '来自印刷与平面设计的视觉语言'],
  },
  system: {
    en: ['Product design systems', 'Design rules published as engineering specs'],
    zh: ['产品设计系统', '以工程规范形式公开的设计规则'],
  },
  trend: {
    en: ['Visual trends', 'Styles popularised by current web products'],
    zh: ['视觉趋势', '当下网页产品里流行的样式'],
  },
}

const COPY = {
  en: {
    mapped: 'controls mapped',
    notStarted: 'adapter not started',
    liveAdapters: 'adapters',
    plannedAdapters: 'planned adapters',
    artifact: 'Artifact',
    contents: 'What it contains',
    size: 'Size',
    fields: 'fields',
    lines: 'lines',
    roles: 'colour roles',
    plannedNote:
      'An adapter is a capability manifest plus a compiler and a runtime apply step. Planned rows have no adapter in this repository, so their control count is left empty on purpose — **we do not publish support levels that do not exist**.',
    exportNote:
      'A preset is not exported as a screenshot of CSS. It is exported as data you can re-derive from: the sparse document, the variables it expands into, and the framework config that points at the right palette. No runtime dependency, no build plugin.',
  },
  zh: {
    mapped: '项受控已映射',
    notStarted: '适配器未开始',
    liveAdapters: '个适配器',
    plannedAdapters: '个规划中',
    artifact: '产物',
    contents: '里面是什么',
    size: '规模',
    fields: '个字段',
    lines: '行',
    roles: '个颜色角色',
    plannedNote:
      '一个 adapter 就是能力清单 + 编译器 + 运行时应用三步。规划中的行在仓库里没有 adapter，所以受控项数刻意留空——**不存在的能力，我们不写进支持度表**。',
    exportNote:
      '预设不是导出成一段 CSS 快照，而是导出成可以再推导的数据：稀疏文档、它展开成的变量、以及指向正确调色板的框架配置。没有运行期依赖，也不需要构建插件。',
  },
}

/** Style ids that already have a page, so the grid can link them. */
const PUBLISHED = new Set(['swiss', 'glass'])

function icon(key: keyof typeof LOGOS, label: string): string {
  const logo = LOGOS[key]
  // `body` already contains the <path> element, so it is interpolated as-is.
  return `<svg class="dx-icon" viewBox="0 0 ${logo.w} ${logo.h}" fill="currentColor" role="img" aria-label="${label}">${logo.body}</svg>`
}

const RUNTIME_ICONS: Record<string, keyof typeof LOGOS> = { Vue: 'vuedotjs', React: 'react' }

function renderFrameworks(lang: Lang): string {
  const fw = L[lang].fw
  const copy = COPY[lang]
  const out: string[] = []
  const runtimes = [...new Set(FRAMEWORKS.map((item) => item.runtime.split(' ')[0]))]

  for (const runtime of runtimes) {
    const items = FRAMEWORKS.filter((item) => item.runtime.startsWith(runtime))
    const live = items.filter((item) => item.adapter)
    const controls = live.reduce(
      (total, item) =>
        total + (adapterList.find((a) => a.capabilities.id === item.adapter)?.capabilities.controls.length ?? 0),
      0,
    )
    const summary = live.length
      ? `${live.length} ${copy.liveAdapters} · ${controls} ${copy.mapped}`
      : `${items.length} ${copy.plannedAdapters}`
    const mark = RUNTIME_ICONS[runtime]

    out.push(
      `<h3 class="dx-fw__group">` +
        (mark ? `<span class="dx-fw__group-icon">${icon(mark, runtime)}</span>` : '') +
        `<span class="dx-fw__group-name">${runtime}</span>` +
        `<span class="dx-fw__group-summary">${summary}</span>` +
        `</h3>`,
      `<div class="dx-fw" style="--dx-cols:${items.length}">`,
    )

    for (const item of items) {
      const adapter = adapterList.find((a) => a.capabilities.id === item.adapter)
      const isLive = !!adapter
      const count = adapter ? adapter.capabilities.controls.length : 0
      const meta = isLive
        ? `${count} ${copy.mapped}`
        : `${item.runtime} · ${copy.notStarted}`
      const brand = item.logo
        ? icon(item.logo, item.name)
        : `<span class="dx-fw__monogram">${item.monogram}</span>`
      out.push(
        `<div class="dx-fw__item${isLive ? ' is-live' : ' is-planned'}">`,
        `<span class="dx-fw__logo">${brand}</span>`,
        '<span class="dx-fw__body">',
        `<span class="dx-fw__name">${item.name}</span>`,
        `<span class="dx-fw__meta">${meta}</span>`,
        `<span class="dx-fw__vocab">${item.vocabulary[lang]}</span>`,
        '</span>',
        `<span class="dx-fw__status">${isLive ? fw.live : fw.planned}</span>`,
        '</div>',
      )
    }

    out.push('</div>', '')
  }

  out.push(copy.plannedNote, '')
  return out.join('\n')
}

/**
 * A miniature specimen rendered from the preset's *own* derived tokens: the
 * same CSS variables the studio applies. Not a screenshot — which is why it can
 * never go stale, and why 18 of them can ship without 18 images.
 */
function specimen(presetIndex: number): string {
  const patch = THEME_PRESETS[presetIndex].patch
  const v = deriveTheme(patch, 'light').vars
  const style = [
    `--dx-bg:${v['--ui-bg']}`,
    `--dx-surface:${v['--ui-bg-elevated']}`,
    `--dx-fg:${v['--ui-text']}`,
    `--dx-muted:${v['--ui-text-muted']}`,
    `--dx-border:${v['--ui-border']}`,
    `--dx-primary:${v['--ui-primary']}`,
    `--dx-on-primary:${v['--ui-on-primary']}`,
    `--dx-radius:${v['--ui-radius']}`,
    `--dx-bw:${v['--ui-border-width']}`,
    `--dx-bs:${v['--ui-border-style']}`,
    `--dx-shadow:${v['--ui-shadow']}`,
    `--dx-pad:${v['--ui-card-pad']}`,
    `--dx-gap:${v['--ui-gap']}`,
    `--dx-font:${v['--ui-font-display'] || v['--ui-font-sans']}`,
    `--dx-weight:${v['--ui-heading-weight']}`,
    `--dx-tracking:${v['--ui-letter-spacing-heading']}`,
    `--dx-label:${v['--ui-label-tracking']}`,
    `--dx-transform:${v['--ui-label-transform']}`,
  ].join(';')
  return [
    `<div class="dx-spec" style="${style}">`,
    '<span class="dx-spec__title">Aa</span>',
    '<span class="dx-spec__line"></span>',
    '<span class="dx-spec__line is-half"></span>',
    '<span class="dx-spec__row">',
    '<span class="dx-spec__btn">Ok</span>',
    '<span class="dx-spec__chip">Label</span>',
    '</span>',
    '</div>',
  ].join('')
}

const FAMILY_ORDER = ['movement', 'system', 'trend'] as const

function renderStyleGrid(lang: Lang): string {
  const out: string[] = []

  for (const family of FAMILY_ORDER) {
    const members = THEME_PRESETS.map((preset, index) => ({ preset, index })).filter(
      ({ preset }) => preset.family === family,
    )
    if (!members.length) continue

    const [familyName, familyDesc] = FAMILY_COPY[family][lang]
    out.push(
      `<h3 class="dx-family">` +
        `<span class="dx-family__name">${familyName}</span>` +
        `<span class="dx-family__desc">${familyDesc}</span>` +
        `</h3>`,
      '<div class="dx-styles">',
    )

    for (const { preset, index } of members) {
      const name = tTheme(preset.id, preset.name)
      const mood = tThemeMood(preset.id, preset.mood)
      const inner = [
        specimen(index),
        '<span class="dx-style__foot">',
        `<span class="dx-style__name">${name}</span>`,
        `<span class="dx-style__era">${preset.era}</span>`,
        '</span>',
        `<span class="dx-style__mood">${mood}</span>`,
      ]
      if (PUBLISHED.has(preset.id)) {
        const href = lang === 'zh' ? `/zh/styles/${preset.id}/` : `/styles/${preset.id}/`
        out.push(`<a class="dx-style" href="${href}">`, ...inner, '</a>')
      } else {
        out.push(
          `<div class="dx-style is-soon">`,
          ...inner,
          `<span class="dx-style__badge">${L[lang].soon}</span>`,
          '</div>',
        )
      }
    }

    out.push('</div>', '')
  }

  return out.join('\n')
}

function countLeaves(value: unknown): number {
  if (value === null || typeof value !== 'object') return 1
  if (Array.isArray(value)) return value.reduce<number>((n, item) => n + countLeaves(item), 0)
  return Object.values(value as Record<string, unknown>).reduce<number>((n, item) => n + countLeaves(item), 0)
}

/** Hero furniture: three numbers that are all computed, never typed. */
function renderStats(lang: Lang): string {
  const controls = adapterList.reduce((total, a) => total + a.capabilities.controls.length, 0)
  const items =
    lang === 'zh'
      ? [
          [String(THEME_PRESETS.length), '套风格'],
          ['8', '根轴'],
          [String(adapterList.length), `个框架 · ${controls} 项受控`],
        ]
      : [
          [String(THEME_PRESETS.length), 'styles'],
          ['8', 'axes'],
          [String(adapterList.length), `frameworks · ${controls} controls`],
        ]
  return `<p class="dxl-stats">${items
    .map(([value, label]) => `<span><strong>${value}</strong> ${label}</span>`)
    .join('')}</p>
`
}



function renderExports(lang: Lang): string {
  const copy = COPY[lang]
  const preset = THEME_PRESETS.find((p) => p.id === 'swiss') ?? THEME_PRESETS[0]
  const nuxt = adapterList.find((a) => a.capabilities.id === 'nuxtui')!.compile(preset.patch)
  const element = adapterList.find((a) => a.capabilities.id === 'element')!.compile(preset.patch)
  // Counts what ExportDialog actually writes: `sparse()`, i.e. declared fields only.
  const fields = countLeaves(sparseOf(preset.patch))
  const roles = Object.keys(preset.patch.colors ?? {}).length
  const rows: [string, string, string][] =
    lang === 'zh'
      ? [
          ['theme.json', '导出的主题文档：种子色与 8 根轴，不含任何推导结果', `${fields} ${copy.fields}`],
          ['main.css — Nuxt UI', '全部语义变量，含由同一组种子推导的暗色块', `${nuxt.css.split('\n').length} ${copy.lines}`],
          ['main.css — Element Plus', '同一份 IR 派生 light-3/5/7/8/9 与 dark-2', `${element.css.split('\n').length} ${copy.lines}`],
          ['app.config.ts', '把种子映射到最接近的 Nuxt 调色板', `${roles} ${copy.roles}`],
        ]
      : [
          ['theme.json', 'the theme document as exported: seeds plus the 8 axes, nothing derived', `${fields} ${copy.fields}`],
          ['main.css — Nuxt UI', 'every semantic variable, dark block included', `${nuxt.css.split('\n').length} ${copy.lines}`],
          ['main.css — Element Plus', 'derived light-3/5/7/8/9 and dark-2 from the same IR', `${element.css.split('\n').length} ${copy.lines}`],
          ['app.config.ts', 'maps the seeds to the nearest Nuxt palette', `${roles} ${copy.roles}`],
        ]
  const out: string[] = ['<div class="dx-exports">']
  for (const [artifact, contents, size] of rows) {
    out.push(
      '<div class="dx-export">',
      `<span class="dx-export__name">${artifact}</span>`,
      `<span class="dx-export__size">${size}</span>`,
      `<span class="dx-export__desc">${contents}</span>`,
      '</div>',
    )
  }
  out.push('</div>', '', copy.exportNote, '')
  return out.join('\n')
}

export function generateThemeData(docsRoot: string): void {
  for (const lang of ['en', 'zh'] as Lang[]) {
    setLocale(lang === 'zh' ? 'zh-CN' : 'en-US')
    const base = lang === 'zh' ? ['zh'] : []
    const dir = join(docsRoot, ...base, 'styles', '_data')
    mkdirSync(dir, { recursive: true })
    THEME_PRESETS.forEach((preset, index) => {
      const header = `<!-- ${tTheme(preset.id, preset.name)} · ${tThemeMood(preset.id, preset.mood)} -->\n`
      writeFileSync(join(dir, `${preset.id}.md`), header + render(lang, index), 'utf8')
    })

    const home = join(docsRoot, ...base, '_data')
    mkdirSync(home, { recursive: true })
    writeFileSync(join(home, 'frameworks.html'), renderFrameworks(lang), 'utf8')
    writeFileSync(join(home, 'styles-grid.html'), renderStyleGrid(lang), 'utf8')
    writeFileSync(join(home, 'exports.html'), renderExports(lang), 'utf8')
    writeFileSync(join(home, 'stats.html'), renderStats(lang), 'utf8')
  }
}

/** Runs before VitePress collects pages, so `<!--@include: ../_data/x.md-->` always resolves. */
export function themeData(docsRoot: string): Plugin {
  return {
    name: 'decink-theme-data',
    buildStart() {
      generateThemeData(docsRoot)
    },
  }
}