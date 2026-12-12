<script setup lang="ts">
import { onErrorCaptured, ref, watch } from 'vue'
import { t } from '../i18n'

/**
 * Render-error guard for the sandbox.
 *
 * A preset — or an AI-generated page — that throws while mounting leaves the DOM
 * half-patched, and Vue then re-throws on every following update: the studio
 * looks frozen and no view tab reacts any more. Catching the error here keeps the
 * sandbox alive and makes the failure visible instead.
 *
 * The broken branch is deliberately left mounted (toggling `failure` only patches
 * the overlay below it), so reporting a crash never triggers a second crash while
 * unmounting a corrupted tree. `branch` changing (a new view tab) clears the panel;
 * the retry button asks the parent to bump the branch key for a clean remount.
 */
const props = defineProps<{ branch: string }>()
const emit = defineEmits<{ retry: [] }>()

const failure = ref('')

onErrorCaptured((err) => {
  failure.value = err instanceof Error ? `${err.name}: ${err.message}` : String(err)
  // Stop the propagation: an unhandled error is what kills the update queue.
  return false
})

watch(
  () => props.branch,
  () => {
    failure.value = ''
  },
)

function retry() {
  failure.value = ''
  emit('retry')
}
</script>

<template>
  <slot />
  <div v-if="failure" class="pp-crash" role="alert">
    <strong>{{ t('pp.crash.title') }}</strong>
    <p>{{ t('pp.crash.hint') }}</p>
    <pre>{{ failure }}</pre>
    <button type="button" class="pp-crash__retry" @click="retry">{{ t('pp.crash.retry') }}</button>
  </div>
</template>
