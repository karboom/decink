import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Every `preview*.html` at the root is a framework sandbox entry. Scanning the
// folder keeps a new adapter from having to touch the build config: add the
// html + its entry script and the bundle picks it up.
const sandboxEntries = Object.fromEntries(
  readdirSync(__dirname)
    .filter((file) => /^preview(-[a-z0-9-]+)?\.html$/.test(file))
    .map((file) => [file.replace(/\.html$/, ''), resolve(__dirname, file)]),
)

// `base` is the URL prefix the site is served under. Static hosting (see
// deploy/upload_s3.sh) puts the studio behind a path prefix, so the build must
// emit /<prefix>/assets/... or every chunk 404s. Defaults to '/' for `vite dev`.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [
    vue(),
    // Nuxt UI (Vue flavor). router/colorMode disabled: this is a sandbox, and
    // dark mode is driven explicitly through the theme protocol.
    ui({ router: false, colorMode: false, dts: false }),
    // No React plugin on purpose: Vite's esbuild loader compiles `.tsx` from
    // tsconfig (`jsx: react-jsx`), and @vitejs/plugin-react would inject its
    // dev-time Fast Refresh preamble into *every* html entry — including the six
    // Vue sandboxes, whose documents must stay free of another runtime.
  ],
  build: {
    rollupOptions: {
      input: {
        host: resolve(__dirname, 'index.html'),
        ...sandboxEntries,
      },
      // antd ships ESM with a "use client" banner on every module; rollup emits
      // one warning per file (hundreds) for a directive that has no meaning in
      // this bundle.
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.id?.includes('node_modules')) return
        warn(warning)
      },
    },
  },
})