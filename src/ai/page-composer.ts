// Deterministic page composer — the offline counterpart of nl-patch.ts, for the
// "生成当前框架页面" half of the chat (REQUIREMENTS §10.In.6).
//
// It emits a *static* Vue template: only markup + inline literal data, using the
// active framework's globally registered components (`U*` / `el-*`) plus the
// shared `.pp-*` page vocabulary from presets.css. No `<script>`, no hardcoded
// colors — everything visual resolves through `var(--app-*)`, so the generated
// page keeps following the theme live (D7).

import { locale } from '../i18n'
import { getKit } from './kits'
import type { Tone } from './kits/types'

/** Any registered adapter id; unknown ids fall back to the Nuxt UI kit. */
export type ComposerFramework = string

export interface ComposedPage {
  title: string
  template: string
  /** Human-readable block names, shown in the chat action card. */
  blocks: string[]
}

interface Ctx {
  fw: ComposerFramework
  title: string
  sub: string
}

const s = (zh: string, en: string) => (locale.value === 'en-US' ? en : zh)

// ---------- component helpers ------------------------------------------------
//
// Each helper delegates to the active framework's kit (src/ai/kits/<id>.ts).
// Blocks below only talk in intent, so a new framework only adds a kit.

function btn(fw: ComposerFramework, label: string, kind: 'primary' | 'default' | 'ghost' = 'default'): string {
  return getKit(fw).button(label, kind)
}

function tag(fw: ComposerFramework, label: string, tone: Tone = 'primary'): string {
  return getKit(fw).tag(label, tone)
}

function field(fw: ComposerFramework, label: string, control: string): string {
  return getKit(fw).field(label, control)
}

function input(fw: ComposerFramework, placeholder: string): string {
  return getKit(fw).input(placeholder)
}

function select(fw: ComposerFramework, items: string[]): string {
  return getKit(fw).select(items)
}

// ---------- blocks -----------------------------------------------------------

type Block = (ctx: Ctx) => { label: string; html: string }

const pageHead: Block = ({ fw, title, sub }) => ({
  label: s('页头', 'Header'),
  html: `<header class="pp-row pp-between" style="margin-bottom:18px">
      <div>
        <h1 class="pp-title">${title}</h1>
        <p class="pp-sub">${sub}</p>
      </div>
      <div class="pp-row">
        ${btn(fw, s('导出', 'Export'))}
        ${btn(fw, s('新建', 'New'), 'primary')}
      </div>
    </header>`,
})

const kpiRow: Block = () => ({
  label: s('指标卡组', 'KPI cards'),
  html: `<section class="pp-grid pp-grid--4" style="margin-bottom:16px">
      <div v-for="k in [
        { label: '${s('总用户', 'Users')}', value: '12,840', delta: '+12.5%', up: true },
        { label: '${s('活跃会话', 'Sessions')}', value: '8,642', delta: '+8.2%', up: true },
        { label: '${s('转化率', 'Conversion')}', value: '3.6%', delta: '-0.4%', up: false },
        { label: '${s('本月营收', 'Revenue')}', value: '¥48.6k', delta: '+5.4%', up: true }
      ]" :key="k.label" class="pp-stat">
        <div class="pp-stat__label">{{ k.label }}</div>
        <div class="pp-stat__value">{{ k.value }}</div>
        <div class="pp-stat__delta" :class="k.up ? 'pp-up' : 'pp-down'">{{ k.delta }}</div>
      </div>
    </section>`,
})

const trendCard: Block = ({ fw }) => ({
  label: s('趋势图', 'Trend chart'),
  html: `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-row pp-between" style="margin-bottom:12px">
        <div class="pp-h2">${s('近 14 日访问趋势', 'Last 14 days')}</div>
        ${tag(fw, s('实时', 'Live'), 'success')}
      </div>
      <div class="pp-bars">
        <div v-for="(b, i) in [38, 52, 44, 61, 49, 72, 58, 66, 43, 78, 69, 84, 76, 91]" :key="i" class="pp-bar" :style="{ height: b + '%' }" />
      </div>
      <div class="pp-row" style="justify-content:space-between;margin-top:10px">
        <span class="pp-sub">D-14</span><span class="pp-sub">D-7</span><span class="pp-sub">${s('今天', 'Today')}</span>
      </div>
    </section>`,
})

const filterBar: Block = ({ fw }) => ({
  label: s('筛选栏', 'Filters'),
  html: `<section class="pp-row" style="gap:10px;margin-bottom:14px;flex-wrap:wrap">
      ${input(fw, s('搜索名称 / 编号', 'Search name or id'))}
      ${select(fw, [s('全部状态', 'All statuses'), s('进行中', 'Active'), s('已完成', 'Done')])}
      ${select(fw, [s('负责人', 'Owner'), 'Alice', 'Bob'])}
      ${btn(fw, s('重置', 'Reset'), 'ghost')}
    </section>`,
})

const dataTable: Block = ({ fw }) => ({
  label: s('数据表格', 'Data table'),
  html: getKit(fw).table({
    headers: {
      customer: s('客户', 'Customer'),
      plan: s('套餐', 'Plan'),
      amount: s('金额', 'Amount'),
      status: s('状态', 'Status'),
      actions: s('操作', 'Actions'),
    },
    rows: [
      { name: s('星辰科技', 'Stellar Tech'), plan: s('专业版', 'Pro'), amount: '¥12,800', status: s('进行中', 'Active'), ok: true },
      { name: s('云图设计', 'CloudForm'), plan: s('基础版', 'Basic'), amount: '¥3,200', status: s('待付款', 'Unpaid'), ok: false },
      { name: s('蓝湖传媒', 'BlueLake'), plan: s('企业版', 'Enterprise'), amount: '¥48,000', status: s('已完成', 'Done'), ok: true },
      { name: s('方舟物流', 'Ark Logistics'), plan: s('专业版', 'Pro'), amount: '¥9,600', status: s('已取消', 'Cancelled'), ok: false },
    ],
    count: s('共 42 条', '42 rows'),
    view: s('查看', 'View'),
    edit: s('编辑', 'Edit'),
    prev: s('上一页', 'Prev'),
    next: s('下一页', 'Next'),
  }),
})

const formCard: Block = ({ fw }) => ({
  label: s('表单', 'Form'),
  html: getKit(fw).form({
    title: s('基本信息', 'Details'),
    fields: [
      field(fw, s('客户名称', 'Customer'), input(fw, s('请输入客户名称', 'Customer name'))),
      field(fw, s('负责人', 'Owner'), select(fw, ['Alice', 'Bob', 'Carol'])),
      field(fw, s('金额', 'Amount'), input(fw, '0.00')),
      field(fw, s('周期', 'Period'), select(fw, [s('按月', 'Monthly'), s('按年', 'Yearly')])),
    ].join('\n'),
    note: field(fw, s('备注', 'Notes'), getKit(fw).textarea(s('补充说明…', 'Add notes…'))),
    actions: `${btn(fw, s('提交', 'Submit'), 'primary')}${btn(fw, s('取消', 'Cancel'))}`,
  }),
})

const cardGrid: Block = ({ fw }) => ({
  label: s('内容卡片', 'Cards'),
  html: `<section class="pp-grid pp-grid--3" style="margin-bottom:16px">
      <article v-for="c in [
        { t: '${s('快速接入', 'Quick setup')}', d: '${s('复制安装命令，5 分钟完成主题接入。', 'Paste one command and ship the theme in minutes.')}' },
        { t: '${s('令牌可视化', 'Token preview')}', d: '${s('每个配置项实时映射到组件，无需猜。', 'Every control maps to real components, live.')}' },
        { t: '${s('一键导出', 'Export')}', d: '${s('输出 app.config 与 CSS 变量片段。', 'Emit app.config plus CSS variable overrides.')}' }
      ]" :key="c.t" class="pp-card pp-stack" style="gap:8px">
        <div class="pp-row pp-between">
          <div class="pp-h2">{{ c.t }}</div>
          ${tag(fw, 'New', 'primary')}
        </div>
        <p class="pp-sub">{{ c.d }}</p>
        ${btn(fw, s('了解更多', 'Learn more'), 'ghost')}
      </article>
    </section>`,
})

const timelineCard: Block = ({ fw }) => ({
  label: s('流程时间线', 'Timeline'),
  html: getKit(fw).steps({
    title: s('审批进度', 'Progress'),
    items: [
      { title: s('提交申请', 'Submitted'), desc: s('03-12 10:24 · 张三', 'Mar 12, 10:24 · Ann'), done: true },
      { title: s('主管审批', 'Manager'), desc: s('已通过 · 李四', 'Approved · Bob'), done: true },
      { title: s('财务复核', 'Finance'), desc: s('处理中', 'In review'), done: false },
      { title: s('归档', 'Archive'), desc: s('待处理', 'Pending'), done: false },
    ],
  }),
})

const chatThread: Block = ({ fw }) => ({
  label: s('对话流', 'Chat thread'),
  html: `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-stack" style="gap:12px">
        <div class="pp-msg">
          <span class="pp-avatar">AI</span>
          <div class="pp-bubble">${s('需要我帮你把主色换成品牌色吗？我可以顺带调整圆角与阴影。', 'Want me to match the primary to your brand color, plus radius and shadow?')}</div>
        </div>
        <div class="pp-msg pp-msg--user">
          <span class="pp-avatar">${s('我', 'Me')}</span>
          <div class="pp-bubble">${s('好，另外字号大一点。', 'Yes, and bump the base font size.')}</div>
        </div>
      </div>
      <div class="pp-chat__input">${input(fw, s('输入消息…', 'Type a message…'))}${btn(fw, s('发送', 'Send'), 'primary')}</div>
    </section>`,
})

const planGrid: Block = ({ fw }) => ({
  label: s('定价方案', 'Pricing plans'),
  html: `<section class="pp-grid pp-grid--3" style="margin-bottom:16px">
      <article v-for="p in [
        { name: '${s('基础版', 'Starter')}', price: '¥0', note: '${s('/ 月', '/ mo')}', items: ['3 ${s('个项目', 'projects')}', '${s('社区支持', 'Community support')}'] },
        { name: '${s('专业版', 'Pro')}', price: '¥99', note: '${s('/ 月', '/ mo')}', featured: true, items: ['${s('无限项目', 'Unlimited projects')}', '${s('主题导出', 'Theme export')}', 'SSO'] },
        { name: '${s('企业版', 'Enterprise')}', price: '${s('定制', 'Custom')}', note: '', items: ['${s('专属支持', 'Dedicated support')}', '${s('审计日志', 'Audit logs')}'] }
      ]" :key="p.name" class="pp-card pp-plan" :class="{ 'pp-plan--featured': p.featured }">
        <div class="pp-row pp-between">
          <div class="pp-h2">{{ p.name }}</div>
          <span v-if="p.featured" class="pp-badge">${s('最受欢迎', 'Popular')}</span>
        </div>
        <div class="pp-plan__price">{{ p.price }}<small>{{ p.note }}</small></div>
        <ul class="pp-checklist">
          <li v-for="f in p.items" :key="f">{{ f }}</li>
        </ul>
        ${btn(fw, s('选择', 'Choose'), 'primary')}
      </article>
    </section>`,
})

const productGrid: Block = ({ fw }) => ({
  label: s('商品网格', 'Products'),
  html: `<section class="pp-products" style="margin-bottom:16px">
      <article v-for="p in [
        { name: '${s('无线降噪耳机', 'ANC Headphones')}', price: 299, was: 399, rate: 5 },
        { name: '${s('极简阅读台灯', 'Desk Lamp')}', price: 189, was: 0, rate: 4 },
        { name: '${s('手作陶瓷马克杯', 'Ceramic Mug')}', price: 59, was: 79, rate: 4 },
        { name: '${s('机械键盘 87 键', 'Mechanical Keyboard')}', price: 459, was: 0, rate: 5 }
      ]" :key="p.name" class="pp-product">
        <div class="pp-thumb">${s('🎧', '🎧')}</div>
        <div class="pp-product__body">
          <div class="pp-product__name">{{ p.name }}</div>
          <div class="pp-stars">{{ '★'.repeat(p.rate) }}<span>{{ p.rate }}.0</span></div>
          <div class="pp-price">¥{{ p.price }}<small v-if="p.was">¥{{ p.was }}</small></div>
          ${btn(fw, s('加入购物车', 'Add to cart'), 'primary')}
        </div>
      </article>
    </section>`,
})

const authCard: Block = ({ fw }) => ({
  label: s('登录卡片', 'Sign in'),
  html: `<div class="pp pp--center">
      <section class="pp-card" style="width:min(380px,100%)">
        <div class="pp-stack" style="gap:14px">
          <div>
            <div class="pp-title" style="font-size:20px">${s('欢迎回来', 'Welcome back')}</div>
            <p class="pp-sub">${s('登录后继续设计你的主题。', 'Sign in to keep designing your theme.')}</p>
          </div>
          ${field(fw, s('账号', 'Email'), input(fw, 'name@example.com'))}
          ${field(fw, s('密码', 'Password'), input(fw, s('••••••', '••••••')))}
          <div class="pp-row pp-between">
            <label class="pp-row" style="gap:6px;font-size:13px;color:var(--app-text-muted)">
              <input type="checkbox" class="pp-check" checked />${s('记住我', 'Remember me')}
            </label>
            ${btn(fw, s('忘记密码？', 'Forgot?'), 'ghost')}
          </div>
          ${btn(fw, s('登录', 'Sign in'), 'primary')}
        </div>
      </section>
    </div>`,
})

const heroBlock: Block = ({ fw }) => ({
  label: s('主视觉', 'Hero'),
  html: `<section class="pp-card" style="margin-bottom:16px;background:var(--app-primary-grad);color:var(--app-on-primary);border:0">
      <div class="pp-stack" style="gap:10px;max-width:560px">
        <div class="pp-badge pp-badge--muted">${s('全新发布', 'New')}</div>
        <h2 style="font-size:28px;font-weight:750;margin:0;letter-spacing:-.02em">${s('一个主题，覆盖两套框架', 'One theme, both frameworks')}</h2>
        <p style="margin:0;opacity:.9;line-height:1.7">${s('描述你想要的界面，AI 直接生成当前框架的页面。', 'Describe the screen you need — the AI builds it with the current framework.')}</p>
        <div class="pp-row" style="margin-top:6px">${btn(fw, s('立即开始', 'Get started'), 'primary')}${btn(fw, s('查看文档', 'Docs'), 'ghost')}</div>
      </div>
    </section>`,
})

const BLOCKS: Record<string, Block> = {
  pageHead,
  kpiRow,
  trendCard,
  filterBar,
  dataTable,
  formCard,
  cardGrid,
  timelineCard,
  chatThread,
  planGrid,
  productGrid,
  authCard,
  heroBlock,
}

// ---------- blueprints -------------------------------------------------------

interface Blueprint {
  id: string
  test: RegExp
  title: [string, string]
  sub: [string, string]
  blocks: string[]
}

const BLUEPRINTS: Blueprint[] = [
  {
    id: 'login',
    test: /登录|登陆|注册|sign\s?in|log\s?in|login|auth/i,
    title: [s('登录', 'Sign in'), 'Sign in'],
    sub: [s('输入账号继续', 'Continue with your account'), 'Continue with your account'],
    blocks: ['authCard'],
  },
  {
    id: 'pricing',
    test: /定价|价格|套餐|订阅|收费|pricing|plan\b|tier/i,
    title: [s('定价', 'Pricing'), 'Pricing'],
    sub: [s('选择适合团队的方案', 'Pick the plan that fits'), 'Pick the plan that fits'],
    blocks: ['heroBlock', 'planGrid', 'cardGrid'],
  },
  {
    id: 'dashboard',
    test: /仪表盘|看板|大屏|数据|统计|报表|分析|dashboard|analytic|metric|overview|admin/i,
    title: [s('运营仪表盘', 'Operations dashboard'), 'Operations dashboard'],
    sub: [s('核心指标与趋势一览', 'Key metrics and trends at a glance'), 'Key metrics and trends at a glance'],
    blocks: ['pageHead', 'kpiRow', 'trendCard', 'dataTable'],
  },
  {
    id: 'chat',
    test: /聊天|对话|客服|助手|消息|chat|assistant|support|inbox/i,
    title: [s('智能助手', 'Assistant'), 'Assistant'],
    sub: [s('与 AI 助手对话', 'Chat with the assistant'), 'Chat with the assistant'],
    blocks: ['pageHead', 'chatThread', 'cardGrid'],
  },
  {
    id: 'shop',
    test: /商城|电商|购物车|商品|结账|店|shop|store|cart|checkout|product/i,
    title: [s('精选商品', 'Featured products'), 'Featured products'],
    sub: [s('本周热销与优惠', 'Best sellers this week'), 'Best sellers this week'],
    blocks: ['pageHead', 'productGrid'],
  },
  {
    id: 'detail',
    test: /详情|明细|档案|订单页|资料页|detail|profile|record/i,
    title: [s('订单详情', 'Order detail'), 'Order detail'],
    sub: [s('#SO-20482 · 2026-03-12', '#SO-20482 · Mar 12, 2026'), '#SO-20482 · Mar 12, 2026'],
    blocks: ['pageHead', 'kpiRow', 'timelineCard'],
  },
  {
    id: 'form',
    test: /表单|新建|编辑|填写|录入|申请|提交页|form|create|edit\b|wizard/i,
    title: [s('新建客户', 'New customer'), 'New customer'],
    sub: [s('填写基础信息即可创建', 'Fill in the basics to create'), 'Fill in the basics to create'],
    blocks: ['pageHead', 'formCard'],
  },
  {
    id: 'list',
    test: /列表|表格|管理|订单|客户|记录|目录|list|table|catalog|crm|order|grid view/i,
    title: [s('客户管理', 'Customers'), 'Customers'],
    sub: [s('共 42 条记录', '42 records'), '42 records'],
    blocks: ['pageHead', 'filterBar', 'dataTable'],
  },
  {
    id: 'blank',
    test: /空白|空页|骨架|blank|empty canvas/i,
    title: [s('空白页面', 'Blank page'), 'Blank page'],
    sub: [s('只有布局骨架', 'Layout skeleton only'), 'Layout skeleton only'],
    blocks: ['pageHead'],
  },
]

const FALLBACK: Blueprint = {
  id: 'overview',
  test: /.*/,
  title: [s('概览', 'Overview'), 'Overview'],
  sub: [s('按你的描述生成的页面', 'Generated from your description'), 'Generated from your description'],
  blocks: ['pageHead', 'kpiRow', 'cardGrid'],
}

/** Keywords that force an extra block on top of the matched blueprint. */
const EXTRAS: Array<[RegExp, string]> = [
  [/表格|列表|明细|table|rows/i, 'dataTable'],
  [/图|趋势|折线|柱|chart|trend|bars/i, 'trendCard'],
  [/表单|输入|字段|form|fields?/i, 'formCard'],
  [/卡片|特性|功能|feature|cards?/i, 'cardGrid'],
  [/时间线|流程|审批|步骤|timeline|steps|approval/i, 'timelineCard'],
  [/指标|统计|KPI|kpi|metric/i, 'kpiRow'],
  [/商品|产品|product|shop/i, 'productGrid'],
  [/对话|聊天|chat/i, 'chatThread'],
]

function pickBlueprint(text: string): Blueprint {
  return BLUEPRINTS.find((b) => b.test.test(text)) ?? FALLBACK
}

/** Compose a page template for the active framework. */
export function composePage(framework: ComposerFramework | string, request: string): ComposedPage {
  const fw: ComposerFramework = framework || 'nuxtui'
  const text = request.trim()
  const bp = pickBlueprint(text)

  const ids: string[] = []
  for (const id of bp.blocks) if (!ids.includes(id)) ids.push(id)
  if (bp.id !== 'login') {
    for (const [re, id] of EXTRAS) {
      if (re.test(text) && !ids.includes(id)) ids.push(id)
    }
  }

  const ctx: Ctx = {
    fw,
    title: bp.title[0],
    sub: bp.sub[0],
  }
  // Titles are stored bilingual; pick by locale at compose time.
  ctx.title = locale.value === 'en-US' ? bp.title[1] : bp.title[0]
  ctx.sub = locale.value === 'en-US' ? bp.sub[1] : bp.sub[0]

  const parts: string[] = []
  const labels: string[] = []
  for (const id of ids) {
    const block = BLOCKS[id]
    if (!block) continue
    const out = block(ctx)
    // `authCard` already ships its own centered container.
    parts.push(id === 'authCard' ? out.html : out.html.trim())
    labels.push(out.label)
  }

  const body = parts.join('\n')
  const template = bp.id === 'login' ? body : `<div class="pp pp--full">\n${body}\n</div>`
  return { title: ctx.title, template, blocks: labels }
}

/** Component cheat-sheet injected into the endpoint prompt. */
export function componentCheatSheet(framework: ComposerFramework | string): string {
  return getKit(framework).cheatSheet
}
