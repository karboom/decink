<script setup lang="ts">
// stacked column pairs: [returning, new] heights in %
const series = [
  { a: 40, b: 24 }, { a: 52, b: 18 }, { a: 44, b: 28 }, { a: 64, b: 22 },
  { a: 48, b: 26 }, { a: 58, b: 16 }, { a: 42, b: 30 },
]
</script>

<template>
  <section class="gb gb-trend">
    <div class="gb__head">
      <span class="gb__label">访问趋势</span>
      <span class="gb__meta">近 7 天</span>
    </div>
    <div class="gb-trend__bars">
      <div v-for="(s, i) in series" :key="i" class="gb-trend__col">
        <div class="gb-bar gb-bar--soft" :style="{ height: s.b + '%' }" />
        <div class="gb-bar" :style="{ height: s.a + '%' }" />
      </div>
    </div>
    <div class="gb-trend__legend">
      <span class="gb-legend"><i style="background: var(--ui-primary)" />新访客</span>
      <span class="gb-legend"><i style="background: color-mix(in srgb, var(--ui-primary) 42%, transparent)" />回访</span>
    </div>
  </section>
</template>