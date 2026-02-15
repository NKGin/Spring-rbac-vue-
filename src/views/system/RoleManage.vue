<template>
  <div class="role-manage-container">
    <el-card class="search-card">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="角色名称">
          <el-input v-model="queryParams.roleName" placeholder="请输入角色名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button type="success" @click="handleAdd">新增角色</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" style="margin-top: 20px;">
      <el-table :data="roleList" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="roleName" label="角色名称" width="200" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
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

    <el-dialog :title="dialog.title" v-model="dialog.visible" width="700px" @close="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" />
        </el-form-item>

        <el-form-item label="分配权限">
          <div style="border: 1px solid #dcdfe6; border-radius: 4px; width: 100%;">
            <el-table
              ref="permTableRef"
              :data="allPermissions"
              height="300"
              @selection-change="handleSelectionChange"
              row-key="id"
              style="width: 100%">
              <el-table-column type="selection" width="55" />
              <el-table-column prop="permissionName" label="权限名称" />
              <el-table-column prop="permissionPath" label="路径" />
              <el-table-column prop="permissionMethod" label="方法" width="80" />
            </el-table>
          </div>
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
import { ref, reactive, onMounted, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getRolePage, addRole, updateRole, deleteRole, getRoleDetail, getPermissionList } from '@/api/system/index.js';

// === 变量定义 ===
const loading = ref(false);
const roleList = ref([]);
const total = ref(0);
const allPermissions = ref([]);

// refs
const permTableRef = ref(null);
const formRef = ref(null); // <--- 【核心修复】必须定义这个，否则无法验证表单

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  roleName: ''
});

const dialog = reactive({
  visible: false,
  title: ''
});

const form = reactive({
  id: undefined,
  roleName: '',
  description: '',
  permissionIds: []
});

const rules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
};

// === 方法 ===

const getList = async () => {
  loading.value = true;
  try {
    const res = await getRolePage(queryParams);
    roleList.value = res.records;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

const loadAllPermissions = async () => {
  if (allPermissions.value.length > 0) return;
  const res = await getPermissionList();
  allPermissions.value = res;
};

// 表格多选变化
const handleSelectionChange = (selection) => {
  form.permissionIds = selection.map(item => item.id);
};

// 查询
const handleQuery = () => {
  queryParams.page = 1;
  getList();
};

// 新增点击
const handleAdd = async () => {
  resetForm();
  dialog.title = '新增角色';
  dialog.visible = true;
  await loadAllPermissions();
  // 清空表格勾选
  nextTick(() => {
    permTableRef.value?.clearSelection();
  });
};

// 编辑点击
const handleEdit = async (row) => {
  resetForm();
  dialog.title = '修改角色';
  dialog.visible = true;

  try {
    // 1. 加载所有权限数据
    await loadAllPermissions();

    // 2. 获取详情
    const roleVO = await getRoleDetail(row.id);

    // 3. 回显基础数据
    form.id = roleVO.id;
    form.roleName = roleVO.roleName;
    form.description = roleVO.description;
    form.permissionIds = roleVO.permissionIds || [];

    // 4. 回显表格勾选
    nextTick(() => {
      if (!permTableRef.value) return;
      permTableRef.value.clearSelection();

      if (form.permissionIds.length > 0) {
        form.permissionIds.forEach(targetId => {
          // 这里的 String() 转换非常重要，防止类型不一致（数字 vs 字符串）导致匹配失败
          const targetRow = allPermissions.value.find(
            item => String(item.id) === String(targetId)
          );
          if (targetRow) {
            permTableRef.value.toggleRowSelection(targetRow, true);
          }
        });
      }
    });
  } catch (error) {
    console.error('回显失败:', error);
    ElMessage.error('获取角色详情失败');
  }
};

// 提交表单
const submitForm = async () => {
  // 安全检查
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id) {
          await updateRole(form);
          ElMessage.success('修改成功');
        } else {
          await addRole(form);
          ElMessage.success('新增成功');
        }
        // 只有成功才关闭弹窗
        dialog.visible = false;
        getList();
      } catch (error) {
        console.error('提交失败', error);
        // 这里不关闭弹窗，方便用户修改后重试
      }
    }
  });
};

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除角色 "${row.roleName}" 吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await deleteRole(row.id);
    ElMessage.success('删除成功');
    getList();
  });
};

// 重置表单
const resetForm = () => {
  form.id = undefined;
  form.roleName = '';
  form.description = '';
  form.permissionIds = [];
  // 这里也要清理一下校验状态，防止打开时就爆红
  if (formRef.value) {
    formRef.value.resetFields();
  }
  if (permTableRef.value) {
    permTableRef.value.clearSelection();
  }
};

// 初始化
onMounted(() => {
  getList();
});
</script>

<style scoped>
.role-manage-container {
  padding: 20px;
}
</style>
