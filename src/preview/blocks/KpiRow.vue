<script setup lang="ts">
const stats = [
  { label: '总用户', value: '12,840', delta: 12.5, up: true },
  { label: '活跃会话', value: '8,642', delta: 8.2, up: true },
  { label: '转化率', value: '3.6%', delta: 0.8, up: false },
  { label: '本月营收', value: '¥48.6k', delta: 5.4, up: true },
]
</script>

<template>
  <section class="gb gb-kpi">
    <div class="gb__head">
      <span class="gb__label">指标卡组</span>
      <span class="gb__meta">KPI</span>
    </div>
    <div class="gb-kpi__grid">
      <div v-for="s in stats" :key="s.label" class="gb-kpi__card">
        <div class="gb-kpi__label">{{ s.label }}</div>
        <div class="gb-kpi__value">{{ s.value }}</div>
        <div class="gb-kpi__delta" :class="s.up ? 'gb-up' : 'gb-down'">
          <span>{{ s.up ? '▲' : '▼' }}</span>{{ s.delta }}%
        </div>
      </div>
    </div>
  </section>
</template>