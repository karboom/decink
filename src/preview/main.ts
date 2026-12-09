import { createApp } from 'vue'
import ui from '@nuxt/ui/vue-plugin'
import PreviewNuxtRoot from './PreviewNuxtRoot.vue'
import './tailwind.css'
import './styles.css'
import './presets.css'
import './blocks.css'

createApp(PreviewNuxtRoot).use(ui).mount('#preview')