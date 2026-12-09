import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [
    vue(),
    // Nuxt UI (Vue flavor). router/colorMode disabled: this is a sandbox, and
    // dark mode is driven explicitly through the theme protocol.
    ui({ router: false, colorMode: false, dts: false }),
  ],
  build: {
    rollupOptions: {
      input: {
        host: resolve(__dirname, 'index.html'),
        // Nuxt UI sandbox (Tailwind + UApp)
        preview: resolve(__dirname, 'preview.html'),
        // Element Plus sandbox (isolated: no Tailwind preflight)
        'preview-element': resolve(__dirname, 'preview-element.html'),
      },
    },
  },
})