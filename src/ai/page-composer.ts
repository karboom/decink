// Deterministic page composer — the offline counterpart of nl-patch.ts, for the
// "生成当前框架页面" half of the chat (REQUIREMENTS §10.In.6).
//
// It emits a *static* Vue template: only markup + inline literal data, using the
// active framework's globally registered components (`U*` / `el-*`) plus the
// shared `.pp-*` page vocabulary from presets.css. No `<script>`, no hardcoded
// colors — everything visual resolves through `var(--app-*)`, so the generated
// page keeps following the theme live (D7).

import { locale } from '../i18n'

export type ComposerFramework = 'nuxtui' | 'element'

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

function btn(fw: ComposerFramework, label: string, kind: 'primary' | 'default' | 'ghost' = 'default'): string {
  if (fw === 'element') {
    if (kind === 'primary') return `<el-button type="primary">${label}</el-button>`
    if (kind === 'ghost') return `<el-button text>${label}</el-button>`
    return `<el-button>${label}</el-button>`
  }
  if (kind === 'primary') return `<UButton color="primary">${label}</UButton>`
  if (kind === 'ghost') return `<UButton color="neutral" variant="ghost">${label}</UButton>`
  return `<UButton color="neutral" variant="outline">${label}</UButton>`
}

type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'muted'

function tag(fw: ComposerFramework, label: string, tone: Tone = 'primary'): string {
  if (fw === 'element') {
    const type = tone === 'muted' ? 'info' : tone === 'primary' ? 'primary' : tone
    return `<el-tag type="${type}" size="small" effect="light">${label}</el-tag>`
  }
  const color = tone === 'muted' ? 'neutral' : tone
  return `<UBadge color="${color}" variant="subtle" size="sm">${label}</UBadge>`
}

function field(fw: ComposerFramework, label: string, control: string): string {
  if (fw === 'element') return `<el-form-item label="${label}">${control}</el-form-item>`
  return `<UFormField label="${label}">${control}</UFormField>`
}

function input(fw: ComposerFramework, placeholder: string): string {
  return fw === 'element'
    ? `<el-input placeholder="${placeholder}" />`
    : `<UInput placeholder="${placeholder}" style="width:100%" />`
}

function select(fw: ComposerFramework, items: string[]): string {
  const list = items.slice(0, 4).map((i) => `'${i.replace(/'/g, '')}'`).join(', ')
  if (fw === 'element') {
    return `<el-select placeholder="${items[0]}" style="width:160px">${items
      .slice(0, 3)
      .map((i) => `<el-option label="${i}" value="${i}" />`)
      .join('')}</el-select>`
  }
  return `<USelect :items="[${list}]" placeholder="${items[0]}" />`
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
  html:
    fw === 'element'
      ? `<section class="pp-card" style="padding:0;overflow:hidden;margin-bottom:16px">
      <el-table :data="[
        { name: '${s('星辰科技', 'Stellar Tech')}', plan: '${s('专业版', 'Pro')}', amount: '¥12,800', status: '${s('进行中', 'Active')}', ok: true },
        { name: '${s('云图设计', 'CloudForm')}', plan: '${s('基础版', 'Basic')}', amount: '¥3,200', status: '${s('待付款', 'Unpaid')}', ok: false },
        { name: '${s('蓝湖传媒', 'BlueLake')}', plan: '${s('企业版', 'Enterprise')}', amount: '¥48,000', status: '${s('已完成', 'Done')}', ok: true },
        { name: '${s('方舟物流', 'Ark Logistics')}', plan: '${s('专业版', 'Pro')}', amount: '¥9,600', status: '${s('已取消', 'Cancelled')}', ok: false }
      ]" style="width:100%">
        <el-table-column prop="name" label="${s('客户', 'Customer')}" min-width="160" />
        <el-table-column prop="plan" label="${s('套餐', 'Plan')}" width="120" />
        <el-table-column prop="amount" label="${s('金额', 'Amount')}" width="120" />
        <el-table-column label="${s('状态', 'Status')}" width="120">
          <template #default="{ row }">
            <el-tag :type="row.ok ? 'success' : 'info'" size="small" effect="light">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="${s('操作', 'Actions')}" width="140">
          <template #default>
            <el-button text size="small">${s('查看', 'View')}</el-button>
            <el-button text size="small">${s('编辑', 'Edit')}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${s('共 42 条', '42 rows')}</span>
        <el-pagination layout="prev, pager, next" :total="42" :page-size="10" />
      </div>
    </section>`
      : `<section class="pp-card" style="padding:0;overflow:hidden;margin-bottom:16px">
      <table class="pp-table">
        <thead>
          <tr>
            <th>${s('客户', 'Customer')}</th><th>${s('套餐', 'Plan')}</th><th>${s('金额', 'Amount')}</th><th>${s('状态', 'Status')}</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in [
            { name: '${s('星辰科技', 'Stellar Tech')}', plan: '${s('专业版', 'Pro')}', amount: '¥12,800', status: '${s('进行中', 'Active')}', ok: true },
            { name: '${s('云图设计', 'CloudForm')}', plan: '${s('基础版', 'Basic')}', amount: '¥3,200', status: '${s('待付款', 'Unpaid')}', ok: false },
            { name: '${s('蓝湖传媒', 'BlueLake')}', plan: '${s('企业版', 'Enterprise')}', amount: '¥48,000', status: '${s('已完成', 'Done')}', ok: true },
            { name: '${s('方舟物流', 'Ark Logistics')}', plan: '${s('专业版', 'Pro')}', amount: '¥9,600', status: '${s('已取消', 'Cancelled')}', ok: false }
          ]" :key="r.name">
            <td><div class="pp-cell-name"><span class="pp-avatar">{{ r.name.slice(0, 1) }}</span>{{ r.name }}</div></td>
            <td>{{ r.plan }}</td>
            <td>{{ r.amount }}</td>
            <td><span class="pp-badge" :class="r.ok ? 'pp-badge--success' : 'pp-badge--muted'">{{ r.status }}</span></td>
            <td style="text-align:right">${btn(fw, s('查看', 'View'), 'ghost')}</td>
          </tr>
        </tbody>
      </table>
      <div class="pp-row pp-between" style="padding:12px 14px">
        <span class="pp-sub">${s('共 42 条', '42 rows')}</span>
        <div class="pp-row">${btn(fw, s('上一页', 'Prev'), 'ghost')}${btn(fw, s('下一页', 'Next'), 'ghost')}</div>
      </div>
    </section>`,
})

const formCard: Block = ({ fw }) => ({
  label: s('表单', 'Form'),
  html: `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${s('基本信息', 'Details')}</div>
      ${
        fw === 'element'
          ? `<el-form label-position="top">
        <div class="pp-grid pp-grid--2">
          ${field(fw, s('客户名称', 'Customer'), input(fw, s('请输入客户名称', 'Customer name')))}
          ${field(fw, s('负责人', 'Owner'), select(fw, ['Alice', 'Bob', 'Carol']))}
          ${field(fw, s('金额', 'Amount'), input(fw, '0.00'))}
          ${field(fw, s('周期', 'Period'), select(fw, [s('按月', 'Monthly'), s('按年', 'Yearly')]))}
        </div>
        ${field(fw, s('备注', 'Notes'), `<el-input type="textarea" :rows="3" placeholder="${s('补充说明…', 'Add notes…')}" />`)}
        <div class="pp-row">${btn(fw, s('提交', 'Submit'), 'primary')}${btn(fw, s('取消', 'Cancel'))}</div>
      </el-form>`
          : `<div class="pp-stack" style="gap:14px">

        <div class="pp-grid pp-grid--2">
          ${field(fw, s('客户名称', 'Customer'), input(fw, s('请输入客户名称', 'Customer name')))}
          ${field(fw, s('负责人', 'Owner'), select(fw, ['Alice', 'Bob', 'Carol']))}
          ${field(fw, s('金额', 'Amount'), input(fw, '0.00'))}
          ${field(fw, s('周期', 'Period'), select(fw, [s('按月', 'Monthly'), s('按年', 'Yearly')]))}
        </div>
        ${field(fw, s('备注', 'Notes'), `<UTextarea :rows="3" placeholder="${s('补充说明…', 'Add notes…')}" style="width:100%" />`)}
        <div class="pp-row">${btn(fw, s('提交', 'Submit'), 'primary')}${btn(fw, s('取消', 'Cancel'))}</div>
      </div>`
      }
    </section>`,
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
  html: `<section class="pp-card" style="margin-bottom:16px">
      <div class="pp-h2" style="margin-bottom:14px">${s('审批进度', 'Progress')}</div>
      ${
        fw === 'element'
          ? `<el-steps :active="2" finish-status="success" align-center>
        <el-step title="${s('提交申请', 'Submitted')}" description="${s('03-12 10:24', 'Mar 12, 10:24')}" />
        <el-step title="${s('主管审批', 'Manager')}" description="${s('已通过', 'Approved')}" />
        <el-step title="${s('财务复核', 'Finance')}" description="${s('处理中', 'In review')}" />
        <el-step title="${s('归档', 'Archive')}" description="${s('待处理', 'Pending')}" />
      </el-steps>`
          : `<div class="pp-stack" style="gap:0">
        <div v-for="(st, i) in [
          { t: '${s('提交申请', 'Submitted')}', d: '${s('03-12 10:24 · 张三', 'Mar 12, 10:24 · Ann')}', done: true },
          { t: '${s('主管审批', 'Manager')}', d: '${s('已通过 · 李四', 'Approved · Bob')}', done: true },
          { t: '${s('财务复核', 'Finance')}', d: '${s('处理中', 'In review')}', done: false }
        ]" :key="st.t" class="pp-row" style="align-items:flex-start;gap:12px;padding:10px 0" :style="{ borderBottom: i < 2 ? '1px solid var(--app-border)' : 'none' }">
          <span class="pp-avatar" :style="{ background: st.done ? 'var(--app-primary)' : 'var(--app-primary-soft)', color: st.done ? 'var(--app-on-primary)' : 'var(--app-primary)' }">
            {{ st.done ? '✓' : (i + 1) }}
          </span>
          <div>
            <div style="font-weight:600">{{ st.t }}</div>
            <div class="pp-sub">{{ st.d }}</div>
          </div>
        </div>
      </div>`
      }
    </section>`,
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
  const fw: ComposerFramework = framework === 'element' ? 'element' : 'nuxtui'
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
  if (framework === 'element') {
    return [
      'el-button(type|size|text|link), el-input(type|rows|placeholder), el-select + el-option,',
      'el-table(:data) + el-table-column(prop|label|width) 内可用 <template #default="{ row }">,',
      'el-tag(type|effect), el-card, el-avatar, el-alert, el-form(label-position) + el-form-item(label),',
      'el-steps(:active) + el-step(title|description), el-pagination(:total|layout), el-switch, el-checkbox, el-radio-group, el-date-picker, el-progress, el-descriptions + el-descriptions-item.',
    ].join('\n')
  }
  return [
    'UButton(color|variant|size|block|trailing-icon), UInput(placeholder|icon), UTextarea, USelect(:items), UCheckbox, USwitch,',
    'UCard, UBadge(color|variant), UAvatar(text|size), UAlert(title|description), UFormField(label), UProgress(:value),',
    'USeparator, UAccordion(:items), UTimeline? 不存在时用 .pp-avatar 列表代替；表格用 <table class="pp-table">（UTable 需 TanStack 配置，禁用）。',
  ].join('\n')
}
