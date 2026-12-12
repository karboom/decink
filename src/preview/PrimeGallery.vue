<script setup lang="ts">
/** PrimeVue 组件墙：真实 `Button / DataTable / Dialog` 等，令牌由 --p-* 驱动。 */
import { ref } from 'vue'

const form = ref({ name: '陈晓', mail: 'chen@xinghe.com', city: 'sh', note: '' })
const cities = ['上海', '北京', '深圳']
const prefs = ref(true)
const push = ref(false)
const agree = ref(true)
const plan = ref('team')
const dialog = ref(false)
const tab = ref('all')
const query = ref('')
const amount = ref(12800)

const rows = [
  { name: '星辰科技', plan: '专业版', amount: '¥12,800', status: '进行中', ok: true },
  { name: '云图设计', plan: '基础版', amount: '¥3,200', status: '待付款', ok: false },
  { name: '蓝湖传媒', plan: '企业版', amount: '¥48,000', status: '已完成', ok: true },
  { name: '方舟物流', plan: '专业版', amount: '¥9,600', status: '已取消', ok: false },
]
</script>

<template>
  <div class="gallery wall prime-gallery">
    <!-- ① 表单 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">资料</span>
          <div class="pp-stack" style="gap: 8px">
            <label class="pp-label">客户名称</label>
            <InputText v-model="form.name" placeholder="客户名称" style="width: 100%" />
            <label class="pp-label">联系方式</label>
            <InputText v-model="form.mail" placeholder="name@example.com" style="width: 100%" />
          </div>
          <span class="gt__hint">输入框边框取自 --p-form-field-*</span>
        </div>

        <div class="gt">
          <span class="gt__t">地区与备注</span>
          <Select v-model="form.city" :options="cities" placeholder="选择城市" style="width: 100%" />
          <Textarea v-model="form.note" :rows="2" placeholder="补充说明…" style="width: 100%; margin-top: 6px" />
          <div class="pp-row" style="margin-top: 6px">
            <InputNumber v-model="amount" mode="currency" currency="CNY" locale="zh-CN" />
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">偏好设置</span>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">邮件通知</span>
            <ToggleSwitch v-model="prefs" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">推送通知</span>
            <ToggleSwitch v-model="push" />
          </div>
          <div class="pp-row" style="margin-top: 6px">
            <Checkbox v-model="agree" binary inputId="terms" />
            <label for="terms" style="font-size: 12.5px">同意服务条款</label>
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">标签</span>
          <div class="pp-row" style="flex-wrap: wrap">
            <Tag value="Primary" />
            <Tag value="Success" severity="success" />
            <Tag value="Warning" severity="warn" />
            <Tag value="Danger" severity="danger" />
            <Tag value="Info" severity="info" />
          </div>
          <div class="pp-row" style="margin-top: 8px; gap: 6px">
            <Button label="主要" size="small" />
            <Button label="次要" size="small" severity="secondary" outlined />
            <Button label="文字" size="small" text />
            <Button label="删除" size="small" severity="danger" outlined />
          </div>
        </div>
      </div>
    </section>

    <!-- ② 反馈 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">提示</span>
          <Message severity="success" :closable="false" style="margin-bottom: 6px">主题已保存到云端</Message>
          <Message severity="warn" :closable="false" style="margin-bottom: 6px">本月导出额度剩余 18%</Message>
          <Message severity="error" :closable="false">同步失败，请稍后重试</Message>
        </div>

        <div class="gt">
          <span class="gt__t">进度与头像</span>
          <ProgressBar :value="38" style="height: 7px; margin-bottom: 6px" />
          <ProgressBar :value="72" style="height: 7px; margin-bottom: 8px" />
          <div class="pp-row" style="align-items: center">
            <Avatar label="陈" shape="circle" />
            <Avatar label="李" shape="circle" />
            <Avatar label="王" shape="circle" />
            <Badge value="12" severity="danger" />
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">卡片</span>
          <Card>
            <template #title>主题令牌</template>
            <template #content>
              <div class="pp-sub">主色 / 圆角 / 密度会同步到卡片内的所有控件。</div>
            </template>
          </Card>
          <Divider />
          <div class="pp-sub">Divider 与卡片边框同样跟随令牌。</div>
        </div>
      </div>
    </section>

    <!-- ③ 数据 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt gt--flush" style="grid-column: span 2">
          <DataTable :value="rows" dataKey="name" size="small">
            <Column field="name" header="客户" />
            <Column field="plan" header="套餐" />
            <Column field="amount" header="金额" />
            <Column field="status" header="状态">
              <template #body="{ data }">
                <Tag :value="data.status" :severity="data.ok ? 'success' : 'secondary'" />
              </template>
            </Column>
          </DataTable>
        </div>

        <div class="gt">
          <span class="gt__t">筛选与分页</span>
          <InputText v-model="query" placeholder="搜索名称 / 编号" style="width: 100%" />
          <div style="margin-top: 8px">
            <Paginator :totalRecords="42" :rows="10" template="PrevPageLink CurrentPageReport NextPageLink" />
          </div>
        </div>
      </div>
    </section>

    <!-- ④ 浮层 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">对话框</span>
          <Button label="打开对话框" size="small" @click="dialog = true" />
          <Dialog v-model:visible="dialog" header="新建客户" :modal="true" :style="{ width: '340px' }">
            <InputText placeholder="客户名称" style="width: 100%" />
          </Dialog>
          <span class="gt__hint">遮罩、圆角与按钮均来自 --p-overlay-*</span>
        </div>

        <div class="gt">
          <span class="gt__t">分段选择</span>
          <div class="pp-row">
            <Button
              v-for="t in ['all', 'active', 'paused']"
              :key="t"
              :label="t === 'all' ? '全部' : t === 'active' ? '活跃' : '已停用'"
              size="small"
              :severity="tab === t ? 'primary' : 'secondary'"
              :outlined="tab !== t"
              @click="tab = t"
            />
          </div>
          <span class="gt__hint">当前：{{ tab }}</span>
        </div>
      </div>
    </section>
  </div>
</template>
