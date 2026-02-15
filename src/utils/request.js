import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'
// 创建 axios 实例
const service = axios.create({
  baseURL: 'http://localhost:8080', // 这里配合 Vite 的代理使用，或者直接写后端地址 'http://localhost:8080'
  timeout: 5000
})

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 从 localStorage 获取 token
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `${token}`
    console.log(token)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    const res = response.data
    // 业务逻辑成功
    if (res.code === 1) {
      return res.data
    } else {
      ElMessage.error(res.msg || '系统错误')
      return Promise.reject(new Error(res.msg || 'Error'))
    }
  },
  (error) => {
    // 2. 新增：判断 401 状态码
    if (error.response && error.response.status === 401) {
      ElMessage.error('登录已过期，请重新登录') // 提示用户
      localStorage.removeItem('token')       // 清除本地失效的 token
      router.push('/login')                  // 强制跳转到登录页
    }
    // 原有的 403 处理
    else if (error.response && error.response.status === 403) {
      ElMessage.error('没有权限执行此操作')
    } else {
      ElMessage.error(error.message || '请求失败')
    }
    return Promise.reject(error)
  }
)
export default service
