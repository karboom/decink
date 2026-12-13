// Ant Design 5 sandbox entry. antd's reset CSS is scoped to this document only:
// every sandbox is its own html entry, so one library's global styles never leak
// into another's.

import { boot, type SandboxState } from './boot'
import reactAntdAdapter from '../adapter/react-antd'
import { AntdThemeProvider } from './components/antd-provider'
import AntdGallery from './gallery/antd'
import { SandboxRoot } from './SandboxRoot'
import { antdPageRegistry } from './page-registry-antd'
import 'antd/dist/reset.css'
import '../preview/styles.css'
import '../preview/presets.css'
import '../preview/blocks.css'

boot(
  reactAntdAdapter,
  (props: SandboxState) => (
    <AntdThemeProvider>
      <SandboxRoot {...props} Wall={AntdGallery} registry={antdPageRegistry} />
    </AntdThemeProvider>
  ),
  'mode-antd',
)
