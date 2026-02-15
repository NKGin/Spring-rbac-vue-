<template>
  <div class="permission-manage-container">
    <el-card class="box-card">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="用户名">
          <el-input v-model="queryParams.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button type="success" @click="handleAdd">新增用户</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 20px;">
      <el-table :data="userList" border style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              active-value="1"
              inactive-value="0"
              @change="(val) => handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="scope">
            <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="warning" @click="handleResetPwd(scope.row)">重置密码</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 20px; text-align: right;">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="getList"
          @current-change="getList"
        />
      </div>
    </el-card>

    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px" @close="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="角色" prop="roleIds">
          <el-select v-model="form.roleIds" multiple placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roleOptions"
              :key="role.id"
              :label="role.roleName"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getUserPage, addUser, updateUser, deleteUsers, updateUserStatus, resetUserPassword, getRoleListAPI } from '@/api/system/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'

// 数据定义
const loading = ref(false)
const userList = ref([])
const roleOptions = ref([]) // 角色列表
const total = ref(0)
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  username: ''
})

// 表单相关
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const form = reactive({
  id: undefined,
  username: '',
  password: '',
  email: '',
  roleIds: []
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  // 密码仅在新增时校验，简单处理，实际可自定义validator
  email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }]
}

// 初始化
onMounted(() => {
  getList()
  getRoleList()
})

// 获取用户列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getUserPage(queryParams)
    // 根据 Result<Page<UserVO>> 结构
    userList.value = res.records
    total.value = res.total
  } finally {
    loading.value = false
  }
}

// 获取角色列表（用于下拉框）
const getRoleList = async () => {
  const res = await getRoleListAPI()
  roleOptions.value = res // Result<List<Role>>
}

// 查询
const handleQuery = () => {
  queryParams.page = 1
  getList()
}

// 新增
const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增用户'
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  resetForm()
  dialogTitle.value = '修改用户'
  // 填充数据
  form.id = row.id
  form.username = row.username
  form.email = row.email
  form.roleIds = row.roleIds || [] // UserVO 中包含 roleIds
  dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (form.id) {
        await updateUser(form)
        ElMessage.success('修改成功')
      } else {
        await addUser(form)
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      getList()
    }
  })
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除用户 "${row.username}" 吗?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // 接口支持批量删除，传入数组
    await deleteUsers([row.id])
    ElMessage.success('删除成功')
    getList()
  })
}

// 状态修改
const handleStatusChange = async (row) => {
  try {
    const text = row.status === '1' ? '启用' : '禁用'
    await updateUserStatus(row.id, row.status)
    ElMessage.success(`${text}成功`)
  } catch (e) {
    // 失败则回滚开关状态
    row.status = row.status === '1' ? '0' : '1'
  }
}

// 重置密码
const handleResetPwd = (row) => {
  ElMessageBox.confirm(`确认重置用户 "${row.username}" 的密码吗?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await resetUserPassword(row.id)
    ElMessage.success('密码重置成功')
  })
}

// 重置表单
const resetForm = () => {
  form.id = undefined
  form.username = ''
  form.password = ''
  form.email = ''
  form.roleIds = []
  if (formRef.value) formRef.value.resetFields()
}
</script>

<style scoped>
.permission-manage-container {
  padding: 20px;
}
</style>
