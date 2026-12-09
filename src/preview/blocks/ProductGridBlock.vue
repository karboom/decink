<script setup lang="ts">
const products = [
  { name: '无线降噪耳机', price: 299, was: 399, stars: '★★★★★', reviews: 128 },
  { name: '极简阅读台灯', price: 189, was: 0, stars: '★★★★☆', reviews: 64 },
  { name: '手作陶瓷马克杯', price: 59, was: 79, stars: '★★★★☆', reviews: 212 },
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
          <div class="gb-stars">{{ p.stars }}<span>({{ p.reviews }})</span></div>
          <div class="gb-price">
            ¥{{ p.price }}<small v-if="p.was">¥{{ p.was }}</small>
          </div>
          <button class="u-btn u-btn--primary">加入购物车</button>
        </div>
      </article>
    </div>
  </section>
</template>