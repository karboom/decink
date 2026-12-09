<script setup lang="ts">
const products = [
  { name: '无线降噪耳机', price: 299, was: 399, rate: 5, reviews: 128 },
  { name: '极简阅读台灯', price: 189, was: 0, rate: 4, reviews: 64 },
  { name: '手作陶瓷马克杯', price: 59, was: 79, rate: 4, reviews: 212 },
]
</script>

<template>
  <section class="gb gb-products-wrap">
    <div class="gb__head">
      <span class="gb__label">商品卡</span>
      <span class="gb__meta">Store</span>
    </div>
    <div class="gb-products">
      <article v-for="p in products" :key="p.name" class="gb-product">
        <div class="gb-thumb">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 8h12l-1 12H7L6 8z" />
            <path d="M9 8a3 3 0 0 1 6 0" />
          </svg>
        </div>
        <div class="gb-product__body">
          <div class="gb-product__name">{{ p.name }}</div>
          <el-rate :model-value="p.rate" disabled size="small" />
          <div class="gb-price">
            ¥{{ p.price }}<small v-if="p.was">¥{{ p.was }}</small>
          </div>
          <el-button type="primary" size="small" style="width: 100%">加入购物车</el-button>
        </div>
      </article>
    </div>
  </section>
</template>