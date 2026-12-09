<script setup lang="ts">
import { ref } from 'vue'

type AlertType = 'success' | 'info' | 'warning' | 'error'
interface Item { id: number; type: AlertType; title: string; msg: string; shown: boolean }

const toasts = ref<Item[]>([
  { id: 1, type: 'success', title: '保存成功', msg: '主题设置已更新到预览。', shown: true },
  { id: 2, type: 'info', title: '有新版本', msg: '刷新页面以获取最新组件。', shown: true },
  { id: 3, type: 'warning', title: '用量接近上限', msg: '本月 API 调用已使用 82%。', shown: true },
  { id: 4, type: 'error', title: '同步失败', msg: '请检查网络连接后重试。', shown: true },
])
</script>

<template>
  <section class="gb gb-toasts-wrap">
    <div class="gb__head">
      <span class="gb__label">通知 / Alert</span>
      <span class="gb__meta">states</span>
    </div>
    <div class="gb-toasts">
      <el-alert
        v-for="t in toasts"
        v-show="t.shown"
        :key="t.id"
        :type="t.type"
        :title="t.title"
        :description="t.msg"
        show-icon
        @close="t.shown = false"
      />
    </div>
  </section>
</template>