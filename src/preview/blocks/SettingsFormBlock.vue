<script setup lang="ts">
import { ref } from 'vue'

const email = ref(true)
const push = ref(false)
const lang = ref('zh-CN')
const tz = ref('Asia/Shanghai')
</script>

<template>
  <section class="gb gb-settings">
    <div class="gb__head">
      <span class="gb__label">通知设置</span>
      <span class="gb__meta">Preferences</span>
    </div>

    <div class="gb-rows">
      <div class="gb-row">
        <div>
          <div class="gb-row__label">邮件通知</div>
          <div class="gb-row__desc">接收账户与订单相关的邮件提醒</div>
        </div>
        <button
          class="gb-switch"
          :class="{ on: email }"
          role="switch"
          :aria-checked="email"
          @click="email = !email"
        />
      </div>

      <div class="gb-row">
        <div>
          <div class="gb-row__label">推送通知</div>
          <div class="gb-row__desc">应用内实时消息与提醒</div>
        </div>
        <button
          class="gb-switch"
          :class="{ on: push }"
          role="switch"
          :aria-checked="push"
          @click="push = !push"
        />
      </div>

      <div class="gb-row">
        <div>
          <div class="gb-row__label">界面语言</div>
          <div class="gb-row__desc">影响菜单与提示文案</div>
        </div>
        <div class="gb-row__control">
          <select v-model="lang" class="u-input">
            <option value="zh-CN">简体中文</option>
            <option value="en-US">English</option>
          </select>
        </div>
      </div>

      <div class="gb-row">
        <div>
          <div class="gb-row__label">时区</div>
          <div class="gb-row__desc">用于日期与报表展示</div>
        </div>
        <div class="gb-row__control">
          <select v-model="tz" class="u-input">
            <option value="Asia/Shanghai">(UTC+8) 上海</option>
            <option value="Europe/London">(UTC+0) 伦敦</option>
            <option value="America/New_York">(UTC-5) 纽约</option>
          </select>
        </div>
      </div>
    </div>

    <div class="gb-foot">
      <button class="u-btn u-btn--ghost">取消</button>
      <button class="u-btn u-btn--primary">保存更改</button>
    </div>
  </section>
</template>