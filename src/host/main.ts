import { createApp, watchEffect } from 'vue'
import App from './App.vue'
import { state } from './store'
import './styles.css'

createApp(App).mount('#app')

// The host chrome follows the preview's dark mode so the two halves of the
// studio never disagree about what "dark" means.
watchEffect(() => {
  const root = document.documentElement
  root.dataset.theme = state.dark ? 'dark' : 'light'
  root.style.colorScheme = state.dark ? 'dark' : 'light'
})