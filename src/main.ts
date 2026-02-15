import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// 1. 引入 Element Plus 及其样式
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 2. 引入 Element Plus 全局图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 3. 引入原有样式
import './assets/base.css'
import './assets/theme.css'

const app = createApp(App)

// 4. 注册所有图标为全局组件
// 这确保了在 Login.vue 中使用的 prefix-icon="User" 能正常显示
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 5. 挂载插件
app.use(createPinia()) // 状态管理，用于存储用户信息
app.use(router)        // 路由控制
app.use(ElementPlus)   // UI 组件库

app.mount('#app')
