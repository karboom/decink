<script setup lang="ts">
import PreviewApp from './PreviewApp.vue'
import { antTheme } from './antd-theme'
</script>

<template>
  <a-config-provider :theme="antTheme">
    <PreviewApp />
  </a-config-provider>
</template>
