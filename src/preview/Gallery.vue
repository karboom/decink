<script setup lang="ts">
/** 组件墙（Nuxt UI 沙箱）：业务场景贴片，三列瀑布流。
 *
 * 一片 = 一个能看懂的场景片段（一份资料表单、一列会话、一段结算），
 * 而不是单个按钮或单个输入框——所以贴片之间有呼吸、整墙不散。
 * 控件用真实的 `U*` 组件，排布复用 `.pp-*` / `.gt-*`；尺寸由 blocks.css
 * 压到 micro 档，并跟随主题的「密度」。 */
import { ref } from 'vue'

defineProps<{ dark?: boolean }>()

/* ① 表单 */
const city = ref('sh')
const cities = [
  { label: '上海', value: 'sh' },
  { label: '北京', value: 'bj' },
  { label: '深圳', value: 'sz' },
]
const plan = ref('team')
const planItems = [
  { label: '免费版', value: 'free' },
  { label: '团队版', value: 'team' },
  { label: '企业版', value: 'biz' },
]
const prefs = ref({ mail: true, push: false, weekly: true })
const agree = ref(['terms'])

/* ② 好友 */
const friends = [
  { name: '陈晓', sub: '产品 · 在线', on: '', act: '私聊' },
  { name: '李博', sub: '研发 · 会议中', on: 'busy', act: '私聊' },
  { name: '王敏', sub: '设计 · 在线', on: '', act: '私聊' },
  { name: '赵磊', sub: '市场 · 3 天前活跃', on: 'off', act: '添加' },
]
const requests = [
  { name: 'Alice Chen', sub: '同事 · 通过邮箱找到你' },
  { name: '孙悦', sub: '来自「设计评审」群' },
]
const group = ['陈', '李', '王', '赵']
const groups = [
  { label: '同事', n: 12, on: true },
  { label: '同学', n: 6, on: false },
  { label: '家人', n: 4, on: false },
  { label: '其他', n: 9, on: false },
]
const invite = ref('')

/* ③ 消息 */
const convs = [
  { name: '产品二组', sub: '王敏：稿子已更新', time: '09:24', unread: 3, active: true },
  { name: '陈晓', sub: '在吗，看下这个主题', time: '09:02', unread: 1, active: false },
  { name: '设计评审', sub: '你被加入了群聊', time: '昨天', unread: 12, active: false },
  { name: '李博', sub: '导出脚本我提了 PR', time: '周一', unread: 0, active: false },
]
const notes = [
  { t: '主题已保存到云端', rail: 'success', x: '刚刚' },
  { t: '本月导出额度剩余 18%', rail: 'warning', x: '2 小时前' },
  { t: '同步失败，请检查网络后重试', rail: 'danger', x: '昨天' },
]
const menu = [
  { t: '置顶会话', k: '⌥P', danger: false },
  { t: '消息免打扰', k: '⌥M', danger: false },
  { t: '删除会话', k: '⌫', danger: true },
]
const draft = ref('')
const liked = ref(false)

/* ④ 搜索与筛选 */
const query = ref('')
const filters = [
  { t: '全部', on: true },
  { t: '活跃', on: false },
  { t: '待邀请', on: false },
  { t: '已停用', on: false },
]
const sort = ref('updated')
const sorts = [
  { t: '更新', v: 'updated' },
  { t: '创建', v: 'created' },
  { t: '金额', v: 'amount' },
]
const history = ['星河科技', 'chen@xinghe.com', '待报价']

/* ⑤ 任务与日程 */
const todos = ref([
  { t: '整理主题令牌', done: true },
  { t: '补 Element 导出', done: true },
  { t: '评审组件墙', done: false },
  { t: '写迁移说明', done: false },
])
const agenda = [
  { time: '09:30', t: '设计周会', room: '3F 白板区', who: ['陈', '李'] },
  { time: '11:00', t: '主题走查', room: '线上', who: ['王'] },
  { time: '14:00', t: '客户回访 · 星河', room: '腾讯会议', who: ['陈', '赵'] },
]
const task = { title: '补充组件墙贴片', tag: '需求', done: 38, due: '今天 18:00' }

/* ⑥ 交易 */
const items = [
  { name: '无线降噪耳机', spec: '石墨黑 · 标准版', price: 299, qty: 1 },
  { name: '极简阅读台灯', spec: '暖白 · 桌面款', price: 189, qty: 2 },
]
const pay = ref('wx')
const pays = [
  { t: '微信支付', v: 'wx', def: true },
  { t: '支付宝', v: 'ali', def: false },
  { t: '企业对公', v: 'bank', def: false },
]
const cart = [
  { k: '商品小计', v: '¥667' },
  { k: '运费', v: '免运费' },
  { k: '优惠', v: '-¥20', good: true },
]
const payFailed = ref(true)

/* ⑦ 数据概览 */
const kpis = [
  { l: '总用户', v: '12,840', d: '+12.5%', up: true },
  { l: '转化率', v: '3.6%', d: '-0.8%', up: false },
]
const bars = [42, 66, 38, 74, 55, 82, 61, 90]
const legend = [
  { k: '本周', v: '8,642' },
  { k: '上周', v: '7,918' },
]
const rows = [
  { name: '星河科技', stage: '已成交', color: 'success', amount: '¥128k' },
  { name: '云图数据', stage: '线索', color: 'neutral', amount: '¥56k' },
  { name: '智联制造', stage: '已成交', color: 'success', amount: '¥320k' },
]
const nav = [
  { t: '工作台', active: true },
  { t: '客户', active: false },
  { t: '订单', active: false },
  { t: '设置', active: false },
]
</script>

<template>
  <div class="gallery wall">
    <!-- ① 表单 -->
    <section class="g-section">
      <h2 class="g-section__title">表单 <small>Form</small></h2>
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">资料</span>
          <div>
            <label class="pp-label">用户名</label>
            <UInput size="xs" model-value="chen.xiao" class="w-full" />
            <span class="gt__hint">3–20 个字符，支持中英文</span>
          </div>
          <div>
            <label class="pp-label">邮箱</label>
            <UInput size="xs" color="error" model-value="chen@" class="w-full" />
            <span class="gt__err">邮箱格式不正确</span>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">地区与时间</span>
          <div class="pp-row">
            <USelect size="xs" v-model="city" :items="cities" style="flex: 1" />
            <UInput size="xs" type="date" style="width: 118px" />
          </div>
          <UTextarea size="xs" :rows="2" placeholder="补充说明…" class="w-full" />
        </div>

        <div class="gt">
          <span class="gt__t">偏好设置</span>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">邮件通知</span>
            <USwitch size="xs" v-model="prefs.mail" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">推送通知</span>
            <USwitch size="xs" v-model="prefs.push" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">每周摘要</span>
            <USwitch size="xs" v-model="prefs.weekly" />
          </div>
          <div class="pp-row pp-wrap" style="margin-top: 2px">
            <UCheckbox size="xs" v-model="agree" value="terms" label="同意服务条款" />
            <UCheckbox size="xs" :model-value="false" disabled label="短信提醒" />
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">提交流程</span>
          <ul class="gt-steps">
            <li class="done"><i>✓</i>填写</li>
            <li class="now"><i>2</i>核验</li>
            <li><i>3</i>完成</li>
          </ul>
          <div class="pp-row pp-between">
            <UButton size="xs" color="neutral" variant="ghost">取消</UButton>
            <UButton size="xs" color="primary">提交申请</UButton>
          </div>
        </div>
      </div>
    </section>

    <!-- ② 好友 -->
    <section class="g-section">
      <h2 class="g-section__title">好友 <small>People</small></h2>
      <div class="g-modules">
        <div class="gt gt--flush">
          <span class="gt__t">好友列表</span>
          <div class="gt-list">
            <div v-for="f in friends" :key="f.name" class="gt-r">
              <span class="gt-av">{{ f.name[0] }}<i class="gt-on" :class="f.on && 'gt-on--' + f.on" /></span>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ f.name }}</div>
                <div class="gt-r__s">{{ f.sub }}</div>
              </div>
              <UButton size="xs" color="neutral" variant="subtle">{{ f.act }}</UButton>
            </div>
          </div>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">新的好友（2）</span>
          <div class="gt-list">
            <div v-for="r in requests" :key="r.name" class="gt-r">
              <span class="gt-av">{{ r.name[0] }}</span>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ r.name }}</div>
                <div class="gt-r__s">{{ r.sub }}</div>
              </div>
              <div class="pp-row" style="gap: 4px">
                <UButton size="xs" color="primary">接受</UButton>
                <UButton size="xs" color="neutral" variant="ghost">忽略</UButton>
              </div>
            </div>
          </div>
          <div style="padding: 0 5px">
            <UButton size="xs" color="neutral" variant="link">全部通过</UButton>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">分组与邀请</span>
          <div class="gt-chips">
            <button v-for="g in groups" :key="g.label" class="pp-chip" :class="{ active: g.on }">
              {{ g.label }} {{ g.n }}
            </button>
          </div>
          <div class="pp-row">
            <div class="gt-stack">
              <span v-for="g in group" :key="g" class="gt-av gt-av--sm">{{ g }}</span>
              <span class="gt-more">+5</span>
            </div>
            <span class="gt__hint" style="margin-left: auto">共 9 人</span>
          </div>
          <div class="pp-row">
            <UInput size="xs" v-model="invite" placeholder="邮箱或手机号" style="flex: 1" />
            <UButton size="xs" color="primary">邀请</UButton>
          </div>
        </div>
      </div>
    </section>

    <!-- ③ 消息 -->
    <section class="g-section">
      <h2 class="g-section__title">消息 <small>Messages</small></h2>
      <div class="g-modules">
        <div class="gt gt--flush">
          <span class="gt__t">会话列表</span>
          <div class="gt-list">
            <div v-for="c in convs" :key="c.name" class="gt-r" :class="{ 'gt-r--on': c.active }">
              <span class="gt-av">{{ c.name[0] }}<i class="gt-on" /></span>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ c.name }}</div>
                <div class="gt-r__s">{{ c.sub }}</div>
              </div>
              <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px">
                <span class="gt-r__x">{{ c.time }}</span>
                <span v-if="c.unread" class="gt-unread">{{ c.unread }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">对话</span>
          <div class="gt-chat">
            <div class="gt-b">这个主题能再紧凑点吗？<small>09:21</small></div>
            <div class="gt-b gt-b--me">已经把贴片压到三列瀑布流了<small>09:22</small></div>
            <div class="gt-r" style="padding-left: 0">
              <span class="gt-av">陈</span>
              <span class="gt-typing"><i /><i /><i /></span>
            </div>
          </div>
          <div class="pp-row">
            <UInput size="xs" v-model="draft" placeholder="发消息…" style="flex: 1" />
            <UButton size="xs" color="primary">发送</UButton>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">通知中心</span>
          <div class="gt-rail" :class="'gt-rail--' + n.rail" v-for="n in notes" :key="n.t">
            <span class="gt-rail__t">{{ n.t }}</span>
            <span class="gt-rail__x">{{ n.x }}</span>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">评论与操作</span>
          <div class="gt-r" style="padding-left: 0">
            <span class="gt-av">李</span>
            <div class="gt-r__m">
              <div class="gt-r__n">李博 <span class="gt-r__x">2 小时前</span></div>
              <div class="gt-r__s" style="white-space: normal">圆角在暗色下有点糊，建议 +1px 边框。</div>
            </div>
          </div>
          <div class="pp-row" style="gap: 10px; padding-left: 2px">
            <UButton size="xs" color="neutral" variant="link">回复</UButton>
            <UButton size="xs" :color="liked ? 'error' : 'neutral'" variant="link" @click="liked = !liked">
              {{ liked ? '已赞 13' : '点赞 12' }}
            </UButton>
          </div>
          <div class="gt-menu">
            <button v-for="m in menu" :key="m.t" :class="{ danger: m.danger }">{{ m.t }}<kbd>{{ m.k }}</kbd></button>
          </div>
        </div>
      </div>
    </section>

    <!-- ④ 搜索与筛选 -->
    <section class="g-section">
      <h2 class="g-section__title">搜索与筛选 <small>Search</small></h2>
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">搜索</span>
          <div class="gt-crumb">工作台<i>›</i>客户<i>›</i><b>列表</b></div>
          <UInput size="xs" v-model="query" placeholder="搜索客户、联系人或邮箱…" class="w-full" />
          <div class="gt-chips">
            <button v-for="h in history" :key="h" class="pp-chip">{{ h }}</button>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">筛选与排序</span>
          <div class="gt-chips">
            <button v-for="f in filters" :key="f.t" class="pp-chip" :class="{ active: f.on }">{{ f.t }}</button>
          </div>
          <div class="pp-row pp-between">
            <div class="gt-tabs">
              <button
                v-for="s in sorts"
                :key="s.v"
                :class="{ active: sort === s.v }"
                @click="sort = s.v"
              >{{ s.t }}</button>
            </div>
            <span class="gt__hint">已选 1 项</span>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">结果</span>
          <div class="pp-row pp-between">
            <div class="gt-pager">
              <button disabled>‹</button>
              <button class="active">1</button>
              <button>2</button>
              <button>3</button>
              <button>›</button>
            </div>
            <span class="gt__hint">共 128 条</span>
          </div>
          <div class="gt-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></svg>
            <strong>没有找到「星河」</strong>
            <span>换个关键词，或清除筛选条件</span>
            <UButton size="xs" color="neutral" variant="subtle">清除筛选</UButton>
          </div>
        </div>
      </div>
    </section>

    <!-- ⑤ 任务与日程 -->
    <section class="g-section">
      <h2 class="g-section__title">任务与日程 <small>Tasks</small></h2>
      <div class="g-modules">
        <div class="gt gt--flush">
          <span class="gt__t">待办（4）</span>
          <div class="gt-list">
            <div v-for="t in todos" :key="t.t" class="gt-r">
              <UCheckbox size="xs" v-model="t.done" />
              <span class="gt-r__n" :style="t.done ? 'text-decoration: line-through; color: var(--app-text-disabled)' : ''">{{ t.t }}</span>
            </div>
          </div>
          <div style="padding: 2px 5px 0">
            <div class="gt-bar"><i style="width: 50%" /></div>
            <div class="gt-kv"><span>已完成</span><span>2 / 4</span></div>
          </div>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">今日日程</span>
          <div class="gt-list">
            <div v-for="a in agenda" :key="a.time" class="gt-r">
              <span class="gt-r__x" style="width: 34px">{{ a.time }}</span>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ a.t }}</div>
                <div class="gt-r__s">{{ a.room }}</div>
              </div>
              <span class="gt-stack">
                <span v-for="w in a.who" :key="w" class="gt-av gt-av--sm">{{ w }}</span>
              </span>
            </div>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">任务卡</span>
          <div class="pp-row pp-between">
            <span class="gt-r__n">{{ task.title }}</span>
            <UBadge size="xs" color="primary" variant="subtle">{{ task.tag }}</UBadge>
          </div>
          <div class="gt-bar"><i style="width: 38%" /></div>
          <div class="pp-row pp-between">
            <div class="gt-stack">
              <span v-for="g in group.slice(0, 2)" :key="g" class="gt-av gt-av--sm">{{ g }}</span>
            </div>
            <span class="gt__hint">{{ task.due }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ⑥ 交易 -->
    <section class="g-section">
      <h2 class="g-section__title">交易 <small>Commerce</small></h2>
      <div class="g-modules">
        <div class="gt gt--flush">
          <span class="gt__t">订单商品</span>
          <div class="gt-list">
            <div v-for="it in items" :key="it.name" class="gt-r">
              <span class="gt-thumb">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>
              </span>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ it.name }}</div>
                <div class="gt-r__s">{{ it.spec }} · ¥{{ it.price }}</div>
              </div>
              <div class="gt-num">
                <button @click="it.qty = Math.max(1, it.qty - 1)">−</button>
                <span>{{ it.qty }}</span>
                <button @click="it.qty++">+</button>
              </div>
            </div>
          </div>
          <div class="pp-row pp-between" style="padding: 2px 5px 0">
            <UBadge size="xs" color="warning" variant="soft">待收货</UBadge>
            <UButton size="xs" color="neutral" variant="outline">查看物流</UButton>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">优惠与价格</span>
          <div class="gt-coupon">
            <span class="gt-coupon__v">¥20<small> 立减</small></span>
            <span class="gt-r__s" style="flex: 1">满 199 可用 · 3 天</span>
            <UButton size="xs" color="primary" variant="soft">使用</UButton>
          </div>
          <div class="pp-row pp-between">
            <span class="gt-price">¥647<small>¥747</small></span>
            <UBadge size="xs" color="danger" variant="soft">省 ¥100</UBadge>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">支付方式</span>
          <div class="gt-r" v-for="p in pays" :key="p.v">
            <input type="radio" name="gt-pay" class="pp-check" :checked="pay === p.v" @change="pay = p.v" />
            <span class="gt-r__n" style="flex: 1">{{ p.t }}</span>
            <UBadge v-if="p.def" size="xs" color="success" variant="subtle">默认</UBadge>
          </div>
          <div class="gt-chips">
            <UBadge size="xs" color="info" variant="subtle">退款处理中</UBadge>
            <UBadge size="xs" color="success" variant="subtle">已退款</UBadge>
            <UBadge size="xs" color="error" variant="subtle">已驳回</UBadge>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">结算</span>
          <div class="gt-kv" v-for="c in cart" :key="c.k">
            <span>{{ c.k }}</span>
            <span :style="c.good ? 'color: var(--app-success)' : ''">{{ c.v }}</span>
          </div>
          <div class="gt-kv" style="border-top: 1px solid var(--app-border-subtle); padding-top: 4px">
            <span>应付合计</span>
            <span class="gt-price" style="font-size: 13px">¥647</span>
          </div>
          <div v-if="payFailed" class="gt-note gt-note--danger">
            支付回调超时，未扣款
            <UButton size="xs" color="neutral" variant="outline" style="margin-left: auto" @click="payFailed = false">重试</UButton>
          </div>
          <UButton v-else size="xs" color="primary" class="w-full" @click="payFailed = true">确认支付 ¥647</UButton>
        </div>
      </div>
    </section>

    <!-- ⑦ 数据概览 -->
    <section class="g-section">
      <h2 class="g-section__title">数据概览 <small>Data</small></h2>
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">关键指标</span>
          <div class="pp-row" style="gap: 14px">
            <div v-for="k in kpis" :key="k.l">
              <div class="gt-kpi__l">{{ k.l }}</div>
              <div class="gt-kpi__v">{{ k.v }}</div>
              <div class="gt-kpi__d" :class="k.up ? 'gt-up' : 'gt-down'">{{ k.up ? '▲' : '▼' }} {{ k.d }}</div>
            </div>
          </div>
          <div class="gt-kv"><span>统计周期</span><span>近 7 天</span></div>
        </div>

        <div class="gt">
          <span class="gt__t">访问趋势</span>
          <svg class="gt-spark" viewBox="0 0 100 28" preserveAspectRatio="none">
            <path class="fill" d="M0 22 L14 16 L28 19 L42 10 L56 14 L70 6 L84 11 L100 3 L100 28 L0 28 Z" />
            <path class="stroke" d="M0 22 L14 16 L28 19 L42 10 L56 14 L70 6 L84 11 L100 3" />
          </svg>
          <div class="gt-bars">
            <i v-for="b in bars" :key="b" :style="{ height: b + '%' }" />
          </div>
          <div class="gt-kv" v-for="l in legend" :key="l.k"><span>{{ l.k }}</span><span>{{ l.v }}</span></div>
        </div>

        <div class="gt">
          <span class="gt__t">完成度</span>
          <div class="gt-ring">
            <svg viewBox="0 0 36 36">
              <circle class="track" cx="18" cy="18" r="15" />
              <circle class="ring" cx="18" cy="18" r="15" stroke-dasharray="68 100" pathLength="100" />
            </svg>
            <div>
              <div class="gt-ring__v">68%</div>
              <div class="gt__hint">17 / 25 项</div>
            </div>
          </div>
          <div class="gt-kv"><span>延期</span><span class="gt-down">3 项</span></div>
          <div class="gt-kv"><span>本周到期</span><span>5 项</span></div>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">客户明细</span>
          <table class="pp-table">
            <thead>
              <tr><th>客户</th><th>阶段</th><th style="text-align: right">金额</th></tr>
            </thead>
            <tbody>
              <tr v-for="r in rows" :key="r.name">
                <td>{{ r.name }}</td>
                <td><UBadge size="xs" :color="r.color" variant="subtle">{{ r.stage }}</UBadge></td>
                <td style="text-align: right">{{ r.amount }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">侧边导航</span>
          <div>
            <div v-for="n in nav" :key="n.t" class="pp-nav-item" :class="{ active: n.active }">{{ n.t }}</div>
          </div>
          <span class="gt__t" style="padding: 2px 5px 0">加载骨架</span>
          <div style="padding: 0 5px 2px">
            <USkeleton class="gt-skel w-full" />
            <USkeleton class="gt-skel w-3/4" style="margin-top: 4px" />
            <div class="pp-row" style="margin-top: 4px">
              <USkeleton class="gt-skel w-1/2" />
              <span class="gt-typing" style="margin-left: auto"><i /><i /><i /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
