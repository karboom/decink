import type { App } from 'vue'

/**
 * Last line of defence for every preview sandbox entry.
 *
 * When no component handles a render error, Vue logs `Unhandled error during
 * execution of …` and re-throws it. That throw escapes `flushJobs`, so the
 * scheduler never drains and every later update is dropped — the studio looks
 * alive but stops reacting to the view tabs. Swallowing the error here keeps the
 * queue running; `RenderBoundary.vue` is what surfaces the failure itself.
 */
export function guardSandbox(app: App) {
  app.config.errorHandler = (err, _vm, info) => {
    console.error(`[sandbox] unhandled ${info} error:`, err)
  }
}
