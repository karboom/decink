import { createApp } from 'vue'
import TDesign from 'tdesign-vue-next'
import 'tdesign-vue-next/es/style/index.css'
import PreviewApp from './PreviewApp.vue'
import { guardSandbox } from './sandbox-guard'
import './styles.css'
import './presets.css'
import './blocks.css'

// TDesign's plugin registers every `t-*` component globally, so generated pages
// and the component gallery can reference tags directly.
const app = createApp(PreviewApp).use(TDesign)
guardSandbox(app)

app.mount('#preview')

