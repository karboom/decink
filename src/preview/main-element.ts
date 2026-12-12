import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import PreviewApp from './PreviewApp.vue'
import { guardSandbox } from './sandbox-guard'
import './styles.css'
import './presets.css'
import './blocks.css'

const app = createApp(PreviewApp).use(ElementPlus)
guardSandbox(app)

app.mount('#preview')
