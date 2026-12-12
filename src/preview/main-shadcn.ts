import { createApp } from 'vue'
import PreviewApp from './PreviewApp.vue'
import { shadcnComponents } from './shadcn'
import { guardSandbox } from './sandbox-guard'
import './shadcn.css'
import './styles.css'
import './presets.css'
import './blocks.css'

// shadcn-vue is copy-in components, not a plugin: the local set under
// `preview/shadcn` is registered globally so generated pages can use `Sc*` tags.
const app = createApp(PreviewApp)
guardSandbox(app)
for (const [name, component] of Object.entries(shadcnComponents)) app.component(name, component)
app.mount('#preview')
