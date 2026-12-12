import { reactive } from 'vue'
import { theme } from 'ant-design-vue'
import { registerThemeHandler } from '../core/theme-bridge'

// Ant Design Vue computes styles in JS from a token object, so the adapter
// hands the resolved tokens over through the framework-agnostic bridge. This
// module is the only place that knows about Ant's algorithm switches.
export const antTheme = reactive<Record<string, unknown>>({
  algorithm: theme.defaultAlgorithm,
  token: {},
})

registerThemeHandler('antd', ({ dark, tokens }) => {
  antTheme.token = tokens ?? {}
  antTheme.algorithm = dark ? theme.darkAlgorithm : theme.defaultAlgorithm
})
