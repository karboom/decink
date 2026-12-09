<script setup lang="ts">
import { ref } from 'vue'

type ToastType = 'success' | 'info' | 'warning' | 'danger'
interface Toast { id: number; type: ToastType; title: string; msg: string; shown: boolean }

const toasts = ref<Toast[]>([
  { id: 1, type: 'success', title: '保存成功', msg: '主题设置已更新到预览。', shown: true },
  { id: 2, type: 'info', title: '有新版本', msg: '刷新页面以获取最新组件。', shown: true },
  { id: 3, type: 'warning', title: '用量接近上限', msg: '本月 API 调用已使用 82%。', shown: true },
  { id: 4, type: 'danger', title: '同步失败', msg: '请检查网络连接后重试。', shown: true },
])

const icons: Record<ToastType, string> = {
  success: 'M20 6L9 17l-5-5',
  info: 'M12 16v-4M12 8h.01',
  warning: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  danger: 'M12 8v5M12 16h.01',
}
</script>

<template>
  <section class="gb gb-toasts-wrap">
    <div class="gb__head">
      <span class="gb__label">通知 / Toast</span>
      <span class="gb__meta">states</span>
    </div>
    <div class="gb-toasts">
      <template v-for="t in toasts" :key="t.id">
        <div v-if="t.shown" class="gb-toast" :class="'gb-toast--' + t.type">
          <svg class="gb-toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle v-if="t.type === 'info' || t.type === 'danger'" cx="12" cy="12" r="9" />
            <path :d="icons[t.type]" />
          </svg>
          <div>
            <div class="gb-toast__title">{{ t.title }}</div>
            <div class="gb-toast__msg">{{ t.msg }}</div>
          </div>
          <button class="gb-toast__x" aria-label="关闭" @click="t.shown = false">×</button>
        </div>
      </template>
    </div>
  </section>
</template>