<script setup lang="ts">
/** Ant Design Vue 组件墙：主题通过 ConfigProvider token 下发（见 antd-theme.ts）。 */
import { ref } from 'vue'

const form = ref({ name: '陈晓', mail: 'chen@xinghe.com', city: 'sh', note: '' })
const prefs = ref(true)
const push = ref(false)
const agree = ref(true)
const plan = ref('team')
const dialog = ref(false)
const tab = ref('all')
const query = ref('')

const columns = [
  { title: '客户', dataIndex: 'name', key: 'name' },
  { title: '套餐', dataIndex: 'plan', key: 'plan' },
  { title: '金额', dataIndex: 'amount', key: 'amount' },
  { title: '状态', dataIndex: 'status', key: 'status' },
]
const rows = [
  { key: '1', name: '星辰科技', plan: '专业版', amount: '¥12,800', status: '进行中' },
  { key: '2', name: '云图设计', plan: '基础版', amount: '¥3,200', status: '待付款' },
  { key: '3', name: '蓝湖传媒', plan: '企业版', amount: '¥48,000', status: '已完成' },
  { key: '4', name: '方舟物流', plan: '专业版', amount: '¥9,600', status: '已取消' },
]
</script>

<template>
  <div class="gallery wall ant-gallery">
    <!-- ① 表单 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">资料</span>
          <a-form layout="vertical">
            <a-form-item label="客户名称">
              <a-input v-model:value="form.name" />
            </a-form-item>
            <a-form-item label="联系方式">
              <a-input v-model:value="form.mail" placeholder="name@example.com" />
            </a-form-item>
          </a-form>
          <span class="gt__hint">输入框边框取自 token.colorBorder</span>
        </div>

        <div class="gt">
          <span class="gt__t">地区与备注</span>
          <a-select
            v-model:value="form.city"
            style="width: 100%"
            :options="[
              { value: 'sh', label: '上海' },
              { value: 'bj', label: '北京' },
              { value: 'sz', label: '深圳' },
            ]"
          />
          <a-textarea
            v-model:value="form.note"
            :rows="2"
            placeholder="补充说明…"
            style="margin-top: 6px"
          />
        </div>

        <div class="gt">
          <span class="gt__t">偏好设置</span>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">邮件通知</span>
            <a-switch v-model:checked="prefs" size="small" />
          </div>
          <div class="gt-r">
            <span class="gt-r__n" style="flex: 1">推送通知</span>
            <a-switch v-model:checked="push" size="small" />
          </div>
          <div style="margin-top: 6px">
            <a-checkbox v-model:checked="agree">同意服务条款</a-checkbox>
          </div>
          <a-radio-group v-model:value="plan" style="margin-top: 6px">
            <a-radio value="team">团队版</a-radio>
            <a-radio value="ent">企业版</a-radio>
          </a-radio-group>
        </div>

        <div class="gt">
          <span class="gt__t">标签与按钮</span>
          <div class="pp-row" style="flex-wrap: wrap">
            <a-tag color="blue">Primary</a-tag>
            <a-tag color="green">Success</a-tag>
            <a-tag color="gold">Warning</a-tag>
            <a-tag color="red">Danger</a-tag>
            <a-tag>Default</a-tag>
          </div>
          <div class="pp-row" style="margin-top: 8px; flex-wrap: wrap">
            <a-button type="primary" size="small">主要</a-button>
            <a-button size="small">次要</a-button>
            <a-button type="text" size="small">文字</a-button>
            <a-button danger size="small">删除</a-button>
          </div>
        </div>
      </div>
    </section>

    <!-- ② 反馈 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">提示</span>
          <a-alert type="success" message="主题已保存到云端" show-icon style="margin-bottom: 6px" />
          <a-alert type="warning" message="本月导出额度剩余 18%" show-icon style="margin-bottom: 6px" />
          <a-alert type="error" message="同步失败，请稍后重试" show-icon />
        </div>

        <div class="gt">
          <span class="gt__t">进度与头像</span>
          <a-progress :percent="38" size="small" />
          <a-progress :percent="72" size="small" />
          <a-progress :percent="100" size="small" status="success" />
          <div class="pp-row" style="align-items: center; margin-top: 8px">
            <a-avatar style="background: var(--app-primary)">陈</a-avatar>
            <a-avatar>李</a-avatar>
            <a-avatar>王</a-avatar>
            <a-badge :count="12" />
          </div>
        </div>

        <div class="gt">
          <span class="gt__t">卡片</span>
          <a-card title="主题令牌" size="small">
            <div class="pp-sub">主色 / 圆角 / 密度都会同步到卡片内部控件。</div>
          </a-card>
        </div>

        <div class="gt">
          <span class="gt__t">步骤</span>
          <a-steps :current="1" size="small">
            <a-step title="填写" description="基础信息" />
            <a-step title="核验" description="人工审核" />
            <a-step title="完成" description="开通账号" />
          </a-steps>
        </div>
      </div>
    </section>

    <!-- ③ 数据 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt gt--flush" style="grid-column: span 2">
          <a-table
            :columns="columns"
            :data-source="rows"
            :pagination="false"
            size="small"
          />
        </div>
        <div class="gt">
          <span class="gt__t">筛选与分页</span>
          <a-input v-model:value="query" placeholder="搜索名称 / 编号" />
          <div style="margin-top: 8px">
            <a-pagination :total="42" :page-size="10" size="small" />
          </div>
        </div>
      </div>
    </section>

    <!-- ④ 浮层 -->
    <section class="g-section">
      <div class="g-modules">
        <div class="gt">
          <span class="gt__t">对话框</span>
          <a-button size="small" @click="dialog = true">打开对话框</a-button>
          <a-modal v-model:open="dialog" title="新建客户" :footer="null">
            <a-input placeholder="客户名称" />
          </a-modal>
          <span class="gt__hint">弹层背景取自 token.colorBgElevated</span>
        </div>

        <div class="gt">
          <span class="gt__t">标签页</span>
          <a-tabs v-model:active-key="tab" size="small">
            <a-tab-pane key="all" tab="全部" />
            <a-tab-pane key="active" tab="活跃" />
            <a-tab-pane key="paused" tab="已停用" />
          </a-tabs>
          <span class="gt__hint">当前：{{ tab }}</span>
        </div>
      </div>
    </section>
  </div>
</template>
