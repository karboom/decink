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
        <el-switch v-model="email" />
      </div>

      <div class="gb-row">
        <div>
          <div class="gb-row__label">推送通知</div>
          <div class="gb-row__desc">应用内实时消息与提醒</div>
        </div>
        <el-switch v-model="push" />
      </div>

      <div class="gb-row">
        <div>
          <div class="gb-row__label">界面语言</div>
          <div class="gb-row__desc">影响菜单与提示文案</div>
        </div>
        <el-select v-model="lang" style="width: 130px">
          <el-option label="简体中文" value="zh-CN" />
          <el-option label="English" value="en-US" />
        </el-select>
      </div>

      <div class="gb-row">
        <div>
          <div class="gb-row__label">时区</div>
          <div class="gb-row__desc">用于日期与报表展示</div>
        </div>
        <el-select v-model="tz" style="width: 150px">
          <el-option label="(UTC+8) 上海" value="Asia/Shanghai" />
          <el-option label="(UTC+0) 伦敦" value="Europe/London" />
          <el-option label="(UTC-5) 纽约" value="America/New_York" />
        </el-select>
      </div>
    </div>

    <div class="gb-foot">
      <el-button>取消</el-button>
      <el-button type="primary">保存更改</el-button>
    </div>
  </section>
</template>