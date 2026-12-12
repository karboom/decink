import { createApp } from 'vue'
import ui from '@nuxt/ui/vue-plugin'
import PreviewNuxtRoot from './PreviewNuxtRoot.vue'
import { nuxtuiComponents } from './nuxtui-components'
import { guardSandbox } from './sandbox-guard'
import './tailwind.css'
import './styles.css'
import './presets.css'
import './blocks.css'

const app = createApp(PreviewNuxtRoot).use(ui)
guardSandbox(app)

// AI-generated pages reference components by tag name only; without this they
// fall back to unknown elements (see nuxtui-components.ts).
for (const [name, component] of Object.entries(nuxtuiComponents)) app.component(name, component)

app.mount('#preview')
