<script setup lang="ts">
import { adapterList } from '../../adapter'
import { t } from '../../i18n'
import Icon from './Icon.vue'

const emit = defineEmits<{ select: [id: string] }>()

const frameworks = adapterList.map((a) => ({
  id: a.id,
  label: a.capabilities.label,
  version: a.capabilities.libraryVersion,
  descKey: `fw.${a.id}.desc`,
  ready: a.capabilities.ready !== false,
}))
</script>

<template>
  <div class="fw-select">
    <header>
      <span class="fw-eyebrow">
        <span class="brand__mark"><Icon name="grid" :size="13" :stroke="2" /></span>
        decink
      </span>
      <h1>{{ t('app.title') }}</h1>
      <p>{{ t('app.subtitle') }}</p>
    </header>
    <div class="fw-grid">
      <button
        v-for="fw in frameworks"
        :key="fw.id"
        class="fw-card"
        :disabled="!fw.ready"
        @click="emit('select', fw.id)"
      >
        <div class="fw-card__top">
          <strong>{{ fw.label }}</strong>
          <span class="tag" :class="{ 'tag--soon': !fw.ready }">{{ fw.ready ? t('fw.ready') : t('fw.soon') }}</span>
        </div>
        <div class="fw-card__ver">{{ fw.version }}</div>
        <p class="fw-card__desc">{{ t(fw.descKey) }}</p>
      </button>
    </div>
  </div>
</template>