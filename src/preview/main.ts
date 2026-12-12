import { createApp } from 'vue'
import ui from '@nuxt/ui/vue-plugin'
import PreviewNuxtRoot from './PreviewNuxtRoot.vue'
import { guardSandbox } from './sandbox-guard'
import './tailwind.css'
import './styles.css'
import './presets.css'
import './blocks.css'

const app = createApp(PreviewNuxtRoot).use(ui)
guardSandbox(app)

app.mount('#preview')
