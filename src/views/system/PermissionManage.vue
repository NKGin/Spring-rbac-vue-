<template>
  <div class="permission-manage-container">
    <el-card class="search-card">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="权限名称">
          <el-input v-model="queryParams.name" placeholder="请输入权限名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button type="success" @click="handleAdd">新增权限</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" style="margin-top: 20px;">
      <el-table :data="permissionList" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="permissionName" label="权限名称" width="180" />
        <el-table-column prop="permissionPath" label="路径 (URL)" width="200" />

        <el-table-column prop="permissionMethod" label="请求方法" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getMethodTagColor(scope.row.permissionMethod)">
              {{ scope.row.permissionMethod || 'ALL' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="description" label="描述" />

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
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

    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" @close="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="权限名称" prop="permissionName">
          <el-input v-model="form.permissionName" placeholder="例如: 查看用户" />
        </el-form-item>
        <el-form-item label="请求路径" prop="permissionPath">
          <el-input v-model="form.permissionPath" placeholder="例如: /user/page" />
        </el-form-item>
        <el-form-item label="请求方法" prop="permissionMethod">
          <el-select v-model="form.permissionMethod" placeholder="请选择方法">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
            <el-option label="PUT" value="PUT" />
            <el-option label="DELETE" value="DELETE" />
            <el-option label="所有(ALL)" value="*" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getPermissionPage, addPermission, updatePermission, deletePermission } from '@/api/system/index.js';

const loading = ref(false);
const permissionList = ref([]);
const total = ref(0);
// 【关键修复】定义 formRef，否则点击新增/编辑会报错并导致弹窗不显示
const formRef = ref(null);

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  name: ''
});

const dialog = reactive({
  visible: false,
  title: ''
});

// 对应 PermissionDTO
const form = reactive({
  id: undefined,
  permissionName: '',
  permissionPath: '',
  permissionMethod: 'GET',
  description: ''
});

const rules = {
  permissionName: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
  permissionPath: [{ required: true, message: '请输入路径', trigger: 'blur' }]
};

// 获取列表
const getList = async () => {
  loading.value = true;
  try {
    const res = await getPermissionPage(queryParams);
    // 适配 Page 返回结构: Result<Page<Permission>>
    permissionList.value = res.records;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.page = 1;
  getList();
};

const handleAdd = () => {
  resetForm();
  dialog.title = '新增权限';
  dialog.visible = true;
};

const handleEdit = (row) => {
  resetForm();
  // Object.assign 是浅拷贝，如果 row 里有 form 没有的字段也没关系
  // 如果你需要更严谨，可以手动一个个赋值
  Object.assign(form, row);
  dialog.title = '修改权限';
  dialog.visible = true;
};

const submitForm = async () => {
  if (!formRef.value) return; // 安全检查

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id) {
          await updatePermission(form);
          ElMessage.success('修改成功');
        } else {
          await addPermission(form);
          ElMessage.success('新增成功');
        }
        dialog.visible = false;
        getList();
      } catch (error) {
        console.error('提交失败:', error);
        // 捕获错误，防止控制台爆红，且不关闭弹窗，让用户知道出错了
      }
    }
  });
};

const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除权限 "${row.permissionName}" 吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deletePermission(row.id);
      ElMessage.success('删除成功');
      getList();
    } catch (error) {
      console.error('删除失败', error);
    }
  });
};

const resetForm = () => {
  form.id = undefined;
  form.permissionName = '';
  form.permissionPath = '';
  form.permissionMethod = 'GET';
  form.description = '';
  // 必须确保 formRef 存在才能调用
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

// 辅助方法：Tag 颜色
const getMethodTagColor = (method) => {
  switch (method) {
    case 'GET': return 'primary';
    case 'POST': return 'success';
    case 'PUT': return 'warning';
    case 'DELETE': return 'danger';
    default: return 'info';
  }
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.permission-manage-container {
  padding: 20px;
}
</style>
