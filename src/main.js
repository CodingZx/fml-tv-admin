import '@/styles/index.scss' // global css

import { createApp } from 'vue'
import App from './App.vue'
const app = createApp(App)
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import router from './router'
import permission from '@/directive/permission'
app.directive('permission', permission)

//import router  intercept
import './permission'

import 'virtual:svg-icons-register' // 必须引入的虚拟模块
import svgIcon from '@/components/SvgIcon.vue'
//element svg icon
import ElSvgIcon from '@/components/ElSvgIcon.vue'


app.component('SvgIcon', svgIcon)
app.component('ElSvgIcon', ElSvgIcon)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}
app.use(createPinia())
app.use(ElementPlus, { size: 'default', locale: zhCn })

app.use(router)
app.mount('#app')
