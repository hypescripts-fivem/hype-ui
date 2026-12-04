import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource-variable/plus-jakarta-sans'
import '@vezironi/veyra-ui/style.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './style.css'
import App from './App.vue'
import { onAction } from './nui/bridge'
import { setLocales } from './utils/locale'
import { useThemeStore } from './stores/theme'

onAction('locale:set', setLocales)

const app = createApp(App)
app.use(createPinia())
useThemeStore()
app.mount('#app')
