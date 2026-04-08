import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

if (import.meta.env.DEV) {
  import('@varlet/ui/es/varlet.css')
}
import './style.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
