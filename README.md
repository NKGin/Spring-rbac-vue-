# Spring RBAC Vue Admin

<p align="center">
  <img alt="Vue" src="https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript" />
  <img alt="Element Plus" src="https://img.shields.io/badge/Element_Plus-2.9-409EFF?style=flat-square&logo=element-plus" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />
</p>

> 🚀 一个基于 **Vue 3 + Vite + TypeScript** 的现代化 RBAC（Role-Based Access Control）权限管理系统前端项目。

## 📖 项目介绍

**Spring RBAC Vue** 是一个企业级的后台管理系统前端解决方案。它不仅实现了标准的 RBAC 权限模型（用户-角色-权限），还提供了完善的前端工程化实践。

项目深度整合了 **Element Plus** UI 组件库，并通过 **Pinia** 进行状态管理。它与后端（Spring Boot + Spring Security）配合，实现了基于 JWT 的无状态认证、动态路由权限控制以及细粒度的按钮级权限屏蔽。

### 核心特性

* **🔐 安全认证**：完善的 JWT 登录流程，包含 Token 自动存储、过期自动跳转（401 拦截）、请求头自动注入。
* **🛡️ 权限管理**：
    * **用户管理**：用户的增删改查、状态启停、密码重置。
    * **角色管理**：角色的创建与维护，支持为角色分配特定权限。
    * **菜单/权限管理**：可视化的权限树配置。
* **🛠️ 工程化封装**：
    * **Axios 二次封装**：统一的请求/响应拦截、全局异常处理、错误消息提示。
    * **环境区分**：支持开发（Development）、生产（Production）等多环境配置。
* **⚡ 高性能**：基于 Vite 构建，秒级热更新，极致的开发体验。
* **🎨 现代化 UI**：使用 Element Plus 组件库，支持暗黑模式（Dark Mode）与自定义主题。

---

## 🛠️ 技术栈

| 模块 | 技术选型 | 说明 |
| :--- | :--- | :--- |
| **核心框架** | [Vue 3](https://vuejs.org/) | 采用 Composition API 和 `<script setup>` 语法 |
| **构建工具** | [Vite](https://vitejs.dev/) | 下一代前端开发与构建工具 |
| **语言** | [TypeScript](https://www.typescriptlang.org/) | 强类型 JavaScript 超集 |
| **UI 组件库** | [Element Plus](https://element-plus.org/) | 基于 Vue 3 的组件库 |
| **状态管理** | [Pinia](https://pinia.vuejs.org/) | Vue 官方推荐的新一代状态管理库 |
| **路由** | [Vue Router 4](https://router.vuejs.org/) | 页面路由管理 |
| **HTTP 客户端** | [Axios](https://axios-http.com/) | Promise 网络请求库 |
| **CSS 预处理** | [Sass](https://sass-lang.com/) | CSS 扩展语言 |
| **代码规范** | ESLint + Prettier | 代码质量与风格统一 |

---

## 📂 目录结构

```text
spring-rbac-vue/
├── public/              # 静态资源
├── src/
│   ├── api/             # API 接口管理 (按业务模块划分)
│   │   └── system/      # 系统管理相关接口 (User, Role, Menu)
│   ├── assets/          # 静态资源 (CSS, Images)
│   ├── components/      # 公共组件
│   ├── router/          # 路由配置 (含路由守卫)
│   ├── stores/          # Pinia 状态管理
│   ├── utils/           # 工具库 (Axios 封装等)
│   ├── views/           # 页面组件
│   │   ├── system/      # 系统管理页面 (UserManage, RoleManage...)
│   │   ├── Layout.vue   # 整体布局
│   │   └── Login.vue    # 登录页
│   ├── App.vue          # 根组件
│   └── main.ts          # 入口文件
├── .env                 # 环境变量配置
├── package.json         # 依赖配置
├── vite.config.ts       # Vite 配置
└── README.md            # 项目说明

```

---

## 💻 快速开始

### 1. 环境准备

确保您的本地环境已安装：

* [Node.js](https://nodejs.org/) (推荐 v18.0.0+)
* [npm](https://www.npmjs.com/) 或 [yarn](https://yarnpkg.com/) / [pnpm](https://pnpm.io/)

### 2. 安装依赖

```bash
# 进入项目目录
cd spring-rbac-vue

# 安装依赖
npm install
# 或者
yarn install

```

### 3. 启动开发服务器

```bash
npm run dev

```

启动后，访问 `http://localhost:5173` 即可看到项目页面。

### 4. 构建生产环境

```bash
npm run build

```

构建产物将输出到 `dist` 目录。

---

## 🔗 后端关联

本项目作为前端 UI，依赖配套的后端 API 服务。
后端通常采用 **Spring Boot** 技术栈，需提供以下基础接口：

* `/login` (POST): 用户登录，返回 JWT Token。
* `/user/*` (GET/POST/PUT/DELETE): 用户数据的 CRUD。
* `/role/*`: 角色数据的 CRUD。
* `/permission/*`: 权限数据的 CRUD。

> **注意**：请在 `src/utils/request.js` 或 `.env` 文件中配置正确的后端接口地址（Base URL）。

---

## 📄 License

[MIT](https://opensource.org/licenses/MIT) © 2026 NKGin Team

```

```