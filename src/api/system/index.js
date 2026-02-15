import request from '@/utils/request.js'

// 登录
export const login = (data) => {
  return request({
    url: '/login', // 对应 JwtLoginFilter 拦截的路径
    method: 'post',
    data
  })
}

// ============ 用户管理 (UserController) ============

// 分页查询用户
export const getUserPage = (params) => {
  return request({
    url: '/user/page',
    method: 'get',
    params
  })
}

// 新增用户
export const addUser = (data) => {
  return request({
    url: '/user',
    method: 'post',
    data
  })
}

// 修改用户
export const updateUser = (data) => {
  return request({
    url: '/user',
    method: 'put',
    data
  })
}

// 删除用户 (批量)
export const deleteUsers = (ids) => {
  return request({
    url: `/user/${ids}`,
    method: 'delete'
  })
}

// 修改状态
export const updateUserStatus = (id, status) => {
  return request({
    url: `/user/status/${id}/${status}`,
    method: 'post'
  })
}

// 重置密码
export const resetUserPassword = (id) => {
  return request({
    url: `/user/resetPassword/${id}`,
    method: 'put'
  })
}

// ============ 角色管理 (RoleController) ============

// 分页获取角色列表
export const getRolePageAPI = (params) => request.get('/role/page', { params });

// 获取所有角色列表 (用于下拉框)
export const getRoleListAPI = () => request.get('/role/list');

// ... (原有的登录和用户接口保持不变)

// ============ 角色管理 (RoleController) ============

// 分页查询角色
export const getRolePage = (params) => request.get('/role/page', { params })

// 获取所有角色 (用于下拉)
export const getAllRoles = () => request.get('/role/list')

// 获取角色详情 (包含 permissionIds 回显)
export const getRoleDetail = (id) => request.get(`/role/${id}`)

// 新增角色
export const addRole = (data) => request.post('/role', data)

// 修改角色
export const updateRole = (data) => request.put('/role', data)

// 删除角色
export const deleteRole = (id) => request.delete(`/role/${id}`)


// ============ 权限管理 (PermissionController) ============

// 分页查询权限
export const getPermissionPage = (params) => request.get('/permission/page', { params })

// 获取所有权限 (用于角色分配时的列表加载)
export const getPermissionList = () => request.get('/permission/list')

// 新增权限
export const addPermission = (data) => request.post('/permission', data)

// 修改权限
export const updatePermission = (data) => request.put('/permission', data)

// 删除权限
export const deletePermission = (id) => request.delete(`/permission/${id}`)
