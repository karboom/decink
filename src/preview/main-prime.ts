import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import PreviewApp from './PreviewApp.vue'
import { primeComponents } from './prime-components'
import { guardSandbox } from './sandbox-guard'
import './styles.css'
import './presets.css'
import './blocks.css'

const app = createApp(PreviewApp)
guardSandbox(app)

// PrimeVue is pinned to 4.5.5 (MIT). v5 ships a license manager that injects an
// "Invalid PrimeUI License" banner without a key, so the sandbox stays on 4.x.
//
// `darkModeSelector` points at a class we never apply: the adapter publishes
// concrete `--p-*` values for the active mode instead of letting the theme
// stylesheet flip them.
app.use(PrimeVue, {
  ripple: true,
  theme: { preset: Aura, options: { darkModeSelector: '.pv-dark', cssLayer: false } },
})

// PrimeVue does not register components on install; pages compiled at runtime
// resolve tags only when they are registered here.
for (const [name, component] of Object.entries(primeComponents)) app.component(name, component)

app.mount('#preview')
