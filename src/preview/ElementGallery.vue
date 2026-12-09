<script setup lang="ts">
/** 组件墙（Element Plus 沙箱）：与 Nuxt UI 墙同一套场景贴片、同样三列瀑布流，
 *  控件换成真实的 `el-*`（统一 size="small"），用来回答「这个库套上主题后长什么样」。 */
import { ref } from 'vue'

/* ① 表单 */
const form = ref({ user: 'chen.xiao', mail: 'chen@', city: 'sh', date: '2026-03-01', note: '' })
const cities = [
  { label: '上海', value: 'sh' },
  { label: '北京', value: 'bj' },
  { label: '深圳', value: 'sz' },
]
const plan = ref('team')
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
  { t: '主题已保存到云端', type: 'success', x: '刚刚' },
  { t: '本月导出额度剩余 18%', type: 'warning', x: '2 小时前' },
  { t: '同步失败，请检查网络后重试', type: 'error', x: '昨天' },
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
const items = ref([
  { name: '无线降噪耳机', spec: '石墨黑 · 标准版', price: 299, qty: 1 },
  { name: '极简阅读台灯', spec: '暖白 · 桌面款', price: 189, qty: 2 },
])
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
  { name: '星河科技', stage: '已成交', type: 'success', amount: '¥128k' },
  { name: '云图数据', stage: '线索', type: 'info', amount: '¥56k' },
  { name: '智联制造', stage: '已成交', type: 'success', amount: '¥320k' },
]
const nav = [
  { t: '工作台', active: true },
  { t: '客户', active: false },
  { t: '订单', active: false },
  { t: '设置', active: false },
]
</script>

<template>
  <div class="el-gallery wall">
    <!-- ① 表单 -->
    <section class="g-section">
      <h2 class="g-section__title">表单 <small>Form</small></h2>
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">资料</span>
          <el-form label-position="top">
            <el-form-item label="用户名" style="margin-bottom: 6px">
              <el-input v-model="form.user" size="small" />
            </el-form-item>
            <el-form-item label="邮箱" error="邮箱格式不正确" style="margin-bottom: 4px">
              <el-input v-model="form.mail" size="small" />
            </el-form-item>
          </el-form>
          <span class="gt__hint">用户名 3–20 个字符，支持中英文</span>
        </div>

        <div class="gt">
          <span class="gt__t">地区与时间</span>
          <div class="pp-row">
            <el-select v-model="form.city" size="small" style="flex: 1">
              <el-option v-for="c in cities" :key="c.value" :label="c.label" :value="c.value" />
            </el-select>
            <el-date-picker v-model="form.date" size="small" type="date" style="width: 120px" />
          </div>
          <el-input v-model="form.note" type="textarea" :rows="2" size="small" placeholder="补充说明…" />
        </div>

        <div class="gt">
          <span class="gt__t">偏好设置</span>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">邮件通知</span>
            <el-switch v-model="prefs.mail" size="small" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">推送通知</span>
            <el-switch v-model="prefs.push" size="small" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">每周摘要</span>
            <el-switch v-model="prefs.weekly" size="small" />
          </div>
          <el-checkbox-group v-model="agree" size="small" style="margin-top: 2px">
            <el-checkbox value="terms">同意服务条款</el-checkbox>
            <el-checkbox value="sms" disabled>短信提醒</el-checkbox>
          </el-checkbox-group>
        </div>

        <div class="gt">
          <span class="gt__t">提交流程</span>
          <el-steps :active="1" align-center>
            <el-step title="填写" />
            <el-step title="核验" />
            <el-step title="完成" />
          </el-steps>
          <div class="pp-row pp-between">
            <el-button size="small" text>取消</el-button>
            <el-button size="small" type="primary">提交申请</el-button>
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
              <span class="gt-avwrap">
                <el-avatar :size="20">{{ f.name[0] }}</el-avatar>
                <i class="gt-on" :class="f.on && 'gt-on--' + f.on" />
              </span>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ f.name }}</div>
                <div class="gt-r__s">{{ f.sub }}</div>
              </div>
              <el-button size="small">{{ f.act }}</el-button>
            </div>
          </div>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">新的好友（2）</span>
          <div class="gt-list">
            <div v-for="r in requests" :key="r.name" class="gt-r">
              <el-avatar :size="20">{{ r.name[0] }}</el-avatar>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ r.name }}</div>
                <div class="gt-r__s">{{ r.sub }}</div>
              </div>
              <div class="pp-row" style="gap: 4px">
                <el-button size="small" type="primary">接受</el-button>
                <el-button size="small" text>忽略</el-button>
              </div>
            </div>
          </div>
          <div style="padding: 0 5px">
            <el-button size="small" link type="primary">全部通过</el-button>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">分组与邀请</span>
          <div class="gt-chips">
            <el-check-tag v-for="g in groups" :key="g.label" :checked="g.on">{{ g.label }} {{ g.n }}</el-check-tag>
          </div>
          <div class="pp-row">
            <div class="gt-stack">
              <el-avatar v-for="g in group" :key="g" :size="17">{{ g }}</el-avatar>
              <span class="gt-more">+5</span>
            </div>
            <span class="gt__hint" style="margin-left: auto">共 9 人</span>
          </div>
          <div class="pp-row">
            <el-input v-model="invite" size="small" placeholder="邮箱或手机号" style="flex: 1" />
            <el-button size="small" type="primary">邀请</el-button>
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
              <el-badge :value="c.unread" :hidden="!c.unread" :offset="[-2, 1]">
                <el-avatar :size="20">{{ c.name[0] }}</el-avatar>
              </el-badge>
              <div class="gt-r__m">
                <div class="gt-r__n">{{ c.name }}</div>
                <div class="gt-r__s">{{ c.sub }}</div>
              </div>
              <span class="gt-r__x">{{ c.time }}</span>
            </div>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">对话</span>
          <div class="gt-chat">
            <div class="gt-b">这个主题能再紧凑点吗？<small>09:21</small></div>
            <div class="gt-b gt-b--me">已经把贴片压到三列瀑布流了<small>09:22</small></div>
            <div class="gt-r" style="padding-left: 0">
              <el-avatar :size="20">陈</el-avatar>
              <span class="gt-typing"><i /><i /><i /></span>
            </div>
          </div>
          <div class="pp-row">
            <el-input v-model="draft" size="small" placeholder="发消息…" style="flex: 1" />
            <el-button size="small" type="primary">发送</el-button>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">通知中心</span>
          <div class="gt-r" v-for="n in notes" :key="n.t">
            <el-alert :type="n.type" :title="n.t" :closable="false" show-icon style="flex: 1" />
            <span class="gt-rail__x">{{ n.x }}</span>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">评论与操作</span>
          <div class="gt-r" style="padding-left: 0">
            <el-avatar :size="20">李</el-avatar>
            <div class="gt-r__m">
              <div class="gt-r__n">李博 <span class="gt-r__x">2 小时前</span></div>
              <div class="gt-r__s" style="white-space: normal">圆角在暗色下有点糊，建议 +1px 边框。</div>
            </div>
          </div>
          <div class="pp-row" style="gap: 10px; padding-left: 2px">
            <el-button size="small" link type="primary">回复</el-button>
            <el-button size="small" link :type="liked ? 'danger' : 'primary'" @click="liked = !liked">
              {{ liked ? '已赞 13' : '点赞 12' }}
            </el-button>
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
          <el-breadcrumb separator="›">
            <el-breadcrumb-item>工作台</el-breadcrumb-item>
            <el-breadcrumb-item>客户</el-breadcrumb-item>
            <el-breadcrumb-item>列表</el-breadcrumb-item>
          </el-breadcrumb>
          <el-input v-model="query" size="small" clearable placeholder="搜索客户、联系人或邮箱…" />
          <div class="gt-chips">
            <el-tag v-for="h in history" :key="h" size="small" type="info" effect="plain">{{ h }}</el-tag>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">筛选与排序</span>
          <div class="gt-chips">
            <el-check-tag v-for="f in filters" :key="f.t" :checked="f.on">{{ f.t }}</el-check-tag>
          </div>
          <div class="pp-row pp-between">
            <el-radio-group v-model="sort" size="small">
              <el-radio-button value="updated">更新</el-radio-button>
              <el-radio-button value="created">创建</el-radio-button>
              <el-radio-button value="amount">金额</el-radio-button>
            </el-radio-group>
            <span class="gt__hint">已选 1 项</span>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">结果</span>
          <div class="pp-row pp-between">
            <el-pagination small layout="prev, pager, next" :total="128" :page-size="10" />
            <span class="gt__hint">共 128 条</span>
          </div>
          <el-empty description="没有找到「星河」" :image-size="26">
            <el-button size="small">清除筛选</el-button>
          </el-empty>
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
              <el-checkbox v-model="t.done" size="small">
                <span :style="t.done ? 'text-decoration: line-through; color: var(--app-text-disabled)' : ''">{{ t.t }}</span>
              </el-checkbox>
            </div>
          </div>
          <div style="padding: 2px 5px 0">
            <el-progress :percentage="50" :stroke-width="5" :show-text="false" />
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
                <el-avatar v-for="w in a.who" :key="w" :size="17">{{ w }}</el-avatar>
              </span>
            </div>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">任务卡</span>
          <div class="pp-row pp-between">
            <span class="gt-r__n">{{ task.title }}</span>
            <el-tag size="small" type="primary" effect="light">{{ task.tag }}</el-tag>
          </div>
          <el-progress :percentage="task.done" :stroke-width="4" :show-text="false" />
          <div class="pp-row pp-between">
            <div class="gt-stack">
              <el-avatar v-for="g in group.slice(0, 2)" :key="g" :size="17">{{ g }}</el-avatar>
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
              <el-input-number v-model="it.qty" size="small" :min="1" :max="9" controls-position="right" style="width: 78px" />
            </div>
          </div>
          <div class="pp-row pp-between" style="padding: 2px 5px 0">
            <el-tag size="small" type="warning" effect="light">待收货</el-tag>
            <el-button size="small">查看物流</el-button>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">优惠与价格</span>
          <div class="gt-coupon">
            <span class="gt-coupon__v">¥20<small> 立减</small></span>
            <span class="gt-r__s" style="flex: 1">满 199 可用 · 3 天</span>
            <el-button size="small" type="primary" plain>使用</el-button>
          </div>
          <div class="pp-row pp-between">
            <span class="gt-price">¥647<small>¥747</small></span>
            <el-tag size="small" type="danger" effect="dark">省 ¥100</el-tag>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">支付方式</span>
          <el-radio-group v-model="pay" style="display: block">
            <div v-for="p in pays" :key="p.v" class="gt-r">
              <el-radio :value="p.v">{{ p.t }}</el-radio>
              <el-tag v-if="p.def" size="small" type="success" effect="plain" style="margin-left: auto">默认</el-tag>
            </div>
          </el-radio-group>
          <div class="gt-chips">
            <el-tag size="small" type="info" effect="light">退款处理中</el-tag>
            <el-tag size="small" type="success" effect="light">已退款</el-tag>
            <el-tag size="small" type="danger" effect="light">已驳回</el-tag>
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
            <el-button size="small" style="margin-left: auto" @click="payFailed = false">重试</el-button>
          </div>
          <el-button v-else size="small" type="primary" style="width: 100%" @click="payFailed = true">确认支付 ¥647</el-button>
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
            <el-progress type="circle" :width="42" :stroke-width="4" :percentage="68" />
            <div>
              <div class="gt__hint">17 / 25 项</div>
              <div class="gt-kv"><span>延期</span><span class="gt-down">3 项</span></div>
            </div>
          </div>
          <div class="gt-kv"><span>本周到期</span><span>5 项</span></div>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">客户明细</span>
          <el-table :data="rows" size="small" style="width: 100%">
            <el-table-column prop="name" label="客户" min-width="90" />
            <el-table-column label="阶段" width="82">
              <template #default="{ row }">
                <el-tag :type="row.type" size="small" effect="light">{{ row.stage }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="金额" width="72" align="right" />
          </el-table>
        </div>

        <div class="gt gt--flush">
          <span class="gt__t">侧边导航</span>
          <div>
            <div v-for="n in nav" :key="n.t" class="pp-nav-item" :class="{ active: n.active }">{{ n.t }}</div>
          </div>
          <span class="gt__t" style="padding: 2px 5px 0">加载骨架</span>
          <div style="padding: 0 5px 2px">
            <el-skeleton animated>
              <template #template>
                <el-skeleton-item variant="text" style="width: 100%" />
                <el-skeleton-item variant="text" style="width: 72%; margin-top: 4px" />
                <div class="pp-row" style="margin-top: 4px">
                  <el-skeleton-item variant="text" style="width: 48%" />
                  <span class="gt-typing" style="margin-left: auto"><i /><i /><i /></span>
                </div>
              </template>
            </el-skeleton>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
