// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../views/Layout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login
    },
    {
      path: '/',
      component: Layout,
      redirect: '/system/user', // 修改默认重定向路径
      children: [
        {
          // 对应 Layout 中的 index="/system/user"
          path: 'system/user',
          name: 'UserManagement',
          component: () => import('../views/system/UserManage.vue')
        },
        {
          // 对应 Layout 中的 index="/system/role"
          path: 'system/role',
          name: 'RoleManagement',
          component: () => import('../views/system/RoleManage.vue')
        },
        {
          // 对应 Layout 中的 index="/system/menu"
          path: 'system/menu',
          name: 'MenuManagement',
          component: () => import('../views/system/PermissionManage.vue')
        }
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
