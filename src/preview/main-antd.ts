import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import AntRoot from './AntRoot.vue'
import { guardSandbox } from './sandbox-guard'
import './styles.css'
import './presets.css'
import './blocks.css'

// Ant Root wraps the preview in a ConfigProvider fed by the adapter bridge.
const app = createApp(AntRoot).use(Antd)
guardSandbox(app)

app.mount('#preview')

