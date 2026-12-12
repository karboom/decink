<script setup lang="ts">
/** TDesign 组件墙：复用 `.gallery.wall` 瀑布流与 `.gt` 贴片，控件换成真实的 `t-*`。 */
import { ref } from 'vue'

const form = ref({ name: '陈晓', mail: 'chen@xinghe.com', city: 'sh', note: '' })
const cities = [
  { label: '上海', value: 'sh' },
  { label: '北京', value: 'bj' },
  { label: '深圳', value: 'sz' },
]
const prefs = ref(true)
const push = ref(false)
const agree = ref(['terms'])
const plan = ref('team')
const dialog = ref(false)
const tab = ref('all')
const page = ref(1)
const query = ref('')

const columns = [
  { colKey: 'name', title: '客户', width: 120 },
  { colKey: 'plan', title: '套餐', width: 80 },
  { colKey: 'amount', title: '金额', width: 90 },
  { colKey: 'status', title: '状态', width: 90 },
]
const rows = [
  { name: '星辰科技', plan: '专业版', amount: '¥12,800', status: '进行中', ok: true },
  { name: '云图设计', plan: '基础版', amount: '¥3,200', status: '待付款', ok: false },
  { name: '蓝湖传媒', plan: '企业版', amount: '¥48,000', status: '已完成', ok: true },
  { name: '方舟物流', plan: '专业版', amount: '¥9,600', status: '已取消', ok: false },
]
</script>

<template>
  <div class="gallery wall td-gallery">
    <!-- ① 表单 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">资料</span>
          <t-form label-align="top" colon>
            <t-form-item label="客户名称">
              <t-input v-model="form.name" />
            </t-form-item>
            <t-form-item label="联系方式">
              <t-input v-model="form.mail" placeholder="name@example.com" />
            </t-form-item>
          </t-form>
          <span class="gt__hint">3–20 个字符，支持中英文</span>
        </div>

        <div class="gt">
          <span class="gt__t">地区与备注</span>
          <t-select v-model="form.city" :options="cities" placeholder="选择城市" clearable />
          <t-textarea v-model="form.note" :autosize="{ minRows: 2 }" placeholder="补充说明…" style="margin-top: 6px" />
        </div>

        <div class="gt">
          <span class="gt__t">偏好设置</span>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">邮件通知</span>
            <t-switch v-model="prefs" size="small" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">推送通知</span>
            <t-switch v-model="push" size="small" />
          </div>
          <t-checkbox-group v-model="agree" style="margin-top: 4px">
            <t-checkbox value="terms">同意服务条款</t-checkbox>
            <t-checkbox value="sms" disabled>短信提醒</t-checkbox>
          </t-checkbox-group>
          <t-radio-group v-model="plan" style="margin-top: 6px">
            <t-radio value="team">团队版</t-radio>
            <t-radio value="ent">企业版</t-radio>
          </t-radio-group>
        </div>

        <div class="gt">
          <span class="gt__t">提交流程</span>
          <t-steps :current="1">
            <t-step-item title="填写" content="基础信息" />
            <t-step-item title="核验" content="人工审核" />
            <t-step-item title="完成" content="开通账号" />
          </t-steps>
          <div class="pp-row pp-between" style="margin-top: 8px">
            <t-button variant="text">取消</t-button>
            <t-button theme="primary">提交申请</t-button>
          </div>
        </div>
      </div>
    </section>

    <!-- ② 反馈 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">提示条</span>
          <t-alert theme="success" message="主题已保存到云端" style="margin-bottom: 6px" />
          <t-alert theme="warning" message="本月导出额度剩余 18%" style="margin-bottom: 6px" />
          <t-alert theme="error" message="同步失败，请稍后重试" />
        </div>

        <div class="gt">
          <span class="gt__t">标签与徽标</span>
          <div class="pp-row" style="flex-wrap: wrap">
            <t-tag theme="primary" variant="light">Primary</t-tag>
            <t-tag theme="success" variant="light">Success</t-tag>
            <t-tag theme="warning" variant="light">Warning</t-tag>
            <t-tag theme="danger" variant="light">Danger</t-tag>
            <t-tag variant="outline">Outline</t-tag>
          </div>
          <div class="pp-row" style="margin-top: 8px; align-items: center">
            <t-avatar>陈</t-avatar>
            <t-avatar>李</t-avatar>
            <t-avatar>王</t-avatar>
            <t-badge count="12" style="margin-left: 4px" />
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">进度</span>
          <t-progress theme="line" :percentage="38" />
          <t-progress theme="line" :percentage="72" status="warning" style="margin-top: 4px" />
          <t-progress theme="line" :percentage="100" status="success" style="margin-top: 4px" />
        </div>

        <div class="gt">
          <span class="gt__t">按钮</span>
          <div class="pp-row" style="flex-wrap: wrap">
            <t-button theme="primary" size="small">主要</t-button>
            <t-button size="small">次要</t-button>
            <t-button variant="outline" size="small">描边</t-button>
            <t-button variant="text" size="small">文字</t-button>
            <t-button theme="danger" variant="outline" size="small">删除</t-button>
          </div>
        </div>
      </div>
    </section>

    <!-- ③ 数据 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt gt--flush" style="grid-column: span 2">
          <t-table row-key="name" size="small" :data="rows" :columns="columns" :bordered="false" />
        </div>
        <div class="gt">
          <span class="gt__t">分页</span>
          <t-pagination :current="page" :total="42" :page-size="10" size="small" @current-change="(p: number) => (page = p)" />
          <div class="pp-row" style="margin-top: 8px">
            <t-input v-model="query" placeholder="搜索名称 / 编号" clearable />
            <t-button variant="outline" size="small">筛选</t-button>
          </div>
        </div>
      </div>
    </section>

    <!-- ④ 导航与浮层 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">标签页</span>
          <t-tabs v-model="tab" size="small">
            <t-tab-panel value="all" label="全部" />
            <t-tab-panel value="active" label="活跃" />
            <t-tab-panel value="paused" label="已停用" />
          </t-tabs>
        </div>

        <div class="gt">
          <span class="gt__t">对话框</span>
          <t-button size="small" @click="dialog = true">打开对话框</t-button>
          <t-dialog v-model:visible="dialog" header="新建客户" :confirm-btn="{ content: '保存', theme: 'primary' }">
            <t-input placeholder="客户名称" />
          </t-dialog>
          <span class="gt__hint">遮罩、圆角与按钮均取自 --td-* 令牌</span>
        </div>

        <div class="gt">
          <span class="gt__t">卡片</span>
          <t-card title="主题令牌" :bordered="true" size="small">
            <div class="pp-sub">主色 / 圆角 / 密度都会同步到卡片内部控件。</div>
          </t-card>
        </div>
      </div>
    </section>
  </div>
</template>
