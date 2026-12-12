<script setup lang="ts">
/** shadcn-vue 组件墙：本地组件集 + 裸 HSL 令牌，一眼看清 shadcn 语汇。 */
import { ref } from 'vue'

const form = ref({ name: '陈晓', mail: 'chen@xinghe.com', city: '', note: '' })
const prefs = ref(true)
const push = ref(false)
const agree = ref(true)
const dialog = ref(false)
const tab = ref('all')
const query = ref('')

const rows = [
  { name: '星辰科技', plan: '专业版', amount: '¥12,800', status: '进行中', tone: 'success' },
  { name: '云图设计', plan: '基础版', amount: '¥3,200', status: '待付款', tone: 'warning' },
  { name: '蓝湖传媒', plan: '企业版', amount: '¥48,000', status: '已完成', tone: 'success' },
  { name: '方舟物流', plan: '专业版', amount: '¥9,600', status: '已取消', tone: 'secondary' },
]
</script>

<template>
  <div class="gallery wall sc-gallery">
    <!-- ① 表单 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">资料</span>
          <div class="sc-field" style="margin-bottom: 8px">
            <ScLabel>客户名称</ScLabel>
            <ScInput v-model="form.name" placeholder="客户名称" />
          </div>
          <div class="sc-field">
            <ScLabel>联系方式</ScLabel>
            <ScInput v-model="form.mail" placeholder="name@example.com" />
          </div>
          <span class="gt__hint">边框为 hsl(var(--border))，聚焦环用 --ring</span>
        </div>

        <div class="gt">
          <span class="gt__t">地区与备注</span>
          <ScSelect
            v-model="form.city"
            :options="[
              { label: '上海', value: 'sh' },
              { label: '北京', value: 'bj' },
              { label: '深圳', value: 'sz' },
            ]"
            placeholder="选择城市"
          />
          <ScTextarea v-model="form.note" :rows="2" placeholder="补充说明…" style="margin-top: 6px" />
        </div>

        <div class="gt">
          <span class="gt__t">偏好设置</span>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">邮件通知</span>
            <ScSwitch v-model="prefs" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">推送通知</span>
            <ScSwitch v-model="push" />
          </div>
          <div style="margin-top: 6px">
            <ScCheckbox v-model="agree">同意服务条款</ScCheckbox>
          </div>
          <div style="margin-top: 6px">
            <ScCheckbox :model-value="false" disabled>短信提醒</ScCheckbox>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">按钮与徽标</span>
          <div class="pp-row" style="flex-wrap: wrap">
            <ScButton size="sm">主要</ScButton>
            <ScButton size="sm" variant="secondary">次要</ScButton>
            <ScButton size="sm" variant="outline">描边</ScButton>
            <ScButton size="sm" variant="ghost">幽灵</ScButton>
            <ScButton size="sm" variant="destructive">删除</ScButton>
          </div>
          <div class="pp-row" style="flex-wrap: wrap; margin-top: 8px">
            <ScBadge>Primary</ScBadge>
            <ScBadge variant="secondary">Secondary</ScBadge>
            <ScBadge variant="success">Success</ScBadge>
            <ScBadge variant="warning">Warning</ScBadge>
            <ScBadge variant="danger">Danger</ScBadge>
            <ScBadge variant="outline">Outline</ScBadge>
          </div>
        </div>
      </div>
    </section>

    <!-- ② 反馈 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">提示</span>
          <ScAlert variant="success" title="主题已保存到云端" style="margin-bottom: 6px">
            主色与圆角已同步到所有组件。
          </ScAlert>
          <ScAlert variant="warning" title="本月导出额度剩余 18%" style="margin-bottom: 6px" />
          <ScAlert variant="danger" title="同步失败，请稍后重试" />
        </div>

        <div class="gt">
          <span class="gt__t">进度与头像</span>
          <ScProgress :value="38" />
          <ScProgress :value="72" style="margin-top: 6px" />
          <ScProgress :value="100" style="margin-top: 6px" />
          <div class="pp-row" style="align-items: center; margin-top: 8px">
            <ScAvatar text="陈" />
            <ScAvatar text="李" />
            <ScAvatar text="王" />
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">卡片</span>
          <ScCard>
            <ScCardHeader>
              <ScCardTitle>主题令牌</ScCardTitle>
              <ScBadge variant="secondary">Tokens</ScBadge>
            </ScCardHeader>
            <ScCardContent>主色 / 圆角 / 密度会同步到卡片内的所有控件。</ScCardContent>
          </ScCard>
          <ScSeparator style="margin: 8px 0" />
          <div class="pp-sub">分隔线与卡片边框同源。</div>
        </div>

        <div class="gt">
          <span class="gt__t">标签页</span>
          <ScTabs
            v-model="tab"
            :options="[
              { label: '全部', value: 'all' },
              { label: '活跃', value: 'active' },
              { label: '已停用', value: 'paused' },
            ]"
          />
          <span class="gt__hint">当前：{{ tab }}</span>
        </div>
      </div>
    </section>

    <!-- ③ 数据 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt gt--flush" style="grid-column: span 2">
          <table class="sc-table">
            <thead>
              <tr><th>客户</th><th>套餐</th><th>金额</th><th>状态</th></tr>
            </thead>
            <tbody>
              <tr v-for="r in rows" :key="r.name">
                <td>
                  <span class="pp-cell-name"><span class="pp-avatar">{{ r.name.slice(0, 1) }}</span>{{ r.name }}</span>
                </td>
                <td>{{ r.plan }}</td>
                <td>{{ r.amount }}</td>
                <td><ScBadge :variant="r.tone">{{ r.status }}</ScBadge></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="gt">
          <span class="gt__t">搜索</span>
          <ScInput v-model="query" placeholder="搜索名称 / 编号" />
          <div class="pp-row" style="margin-top: 8px">
            <ScButton size="sm" variant="outline">上一页</ScButton>
            <ScButton size="sm" variant="outline">下一页</ScButton>
          </div>
        </div>
      </div>
    </section>

    <!-- ④ 浮层 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">对话框</span>
          <ScButton size="sm" @click="dialog = true">打开对话框</ScButton>
          <ScDialog v-model="dialog" title="新建客户">
            <ScInput placeholder="客户名称" style="margin-bottom: 8px" />
            <div class="pp-row pp-between">
              <ScButton size="sm" variant="ghost" @click="dialog = false">取消</ScButton>
              <ScButton size="sm" @click="dialog = false">保存</ScButton>
            </div>
          </ScDialog>
          <span class="gt__hint">遮罩与弹层使用 --popover / --foreground</span>
        </div>
      </div>
    </section>
  </div>
</template>
