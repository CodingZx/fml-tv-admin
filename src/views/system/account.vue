<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true">
        <el-form-item label=" 账号:">
          <el-input v-model.trim="listQueryCopy.username" />
        </el-form-item>

        <el-form-item label=" 姓名:">
          <el-input v-model.trim="listQueryCopy.realName" />
        </el-form-item>
        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Search" @click="filterData">
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-form :inline="true">
        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Plus" @click="handleCreate">
            新增
          </el-button>
          <el-button class="filter-item" type="danger" :icon="Delete" @click="handleDeleteSelected">
            删除
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table ref="dataTable" v-loading="listLoading" :data="list" element-loading-text="加载中" border highlight-current-row :height="tableHeight">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="账号" min-width="200" align="center">
        <template #default="scope">
          {{ scope.row.username }}
        </template>
      </el-table-column>

      <el-table-column label="姓名" align="center" min-width="150">
        <template #default="scope">
          <span>{{ scope.row.realName }}</span>
        </template>
      </el-table-column>

      <el-table-column label="状态" align="center" width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status" type="success">启用</el-tag>
          <el-tag v-else type="danger">禁用</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="修改时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.updateTime }}
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="350">
        <template #default="scope">
          <el-tooltip v-if="scope.row.status" content="禁用" placement="top">
            <el-button v-if="scope.row.status" type="danger" :icon="Close" circle @click="handleUpdateStatus(scope.row, false)" />
          </el-tooltip>
          <el-tooltip v-if="!scope.row.status" content="启用" placement="top">
            <el-button v-if="!scope.row.status" type="success" :icon="Select" circle @click="handleUpdateStatus(scope.row, true)" />
          </el-tooltip>
          <el-tooltip content="重置密码" placement="top">
            <el-button type="info" :icon="Key" circle @click="handleToResetPwd(scope.row)" />
          </el-tooltip>
          <el-tooltip content="编辑" placement="top">
            <el-button type="info" :icon="Edit" circle @click="handleUpdate(scope.row)" />
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button type="danger" :icon="Delete" circle @click="handleDeleteRow(scope.row)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <Pagination v-model:page='listQuery.page' v-model:limit='listQuery.size' :total='count' @pagination='fetchData' />

    <el-dialog v-model="dialogFormVisible" :close-on-click-modal="false" :title="dialogTitle" width="40%">
      <el-form v-loading="editLoading" :model="temp" label-width="80px" class="interfaceForm">
        <el-form-item label="账号:">
          <el-input v-model="temp.username" autocomplete="off" maxlength="20" show-word-limit />
        </el-form-item>
        <el-form-item v-if="showPwd" label="密码:">
          <el-input v-model="temp.password" autocomplete="off" show-password />
        </el-form-item>
        <el-form-item label="姓名:">
          <el-input v-model="temp.realName" autocomplete="off" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog v-model="dialogResetFormVisible" :close-on-click-modal="false" title="重置密码" width="40%">
      <el-form v-loading="resetLoading" :model="reset" label-width="80px" class="interfaceForm">
        <el-form-item label="密码:">
          <el-input v-model="reset.password" autocomplete="off" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogResetFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleReset">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="dialogDeleteFormVisible" :close-on-click-modal="false" title="删除账号" width="30%">
      <el-form v-loading="deleteLoading" :model="deleteTmp" label-width="80px" class="interfaceForm">
          <el-input v-model="deleteTmp.reason" type="textarea" placeholder="请输入删除原因"  :autosize="{ minRows: 4, maxRows: 8 }" />
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogDeleteFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleDelete">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="sysAccountList">
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus, Search, Key, Close, Select } from '@element-plus/icons-vue'
import { getAccountList, saveAccount, deleteAccount, resetAccountPwd, updateAccountStatus } from '@/api/systems'
import { encryptClient } from '@/utils/serverEncrpty'

const dataTable = ref(null)

const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    username:"",
    realName:"",
  },
  listQueryCopy: {
    username:"",
    realName:"",
  },
  dialogFormVisible: false,
  dialogTitle: "",
  temp: {},
  dialogResetFormVisible: false,
  reset: {},

  showPwd: false,
  editLoading: false,
  resetLoading: false,

  dialogDeleteFormVisible: false,
  deleteTmp: {},
  deleteLoading: false,
})

//导出属性到页面中使用
const { list, listLoading, listQuery, listQueryCopy, count, dialogFormVisible, temp, dialogTitle, reset, dialogResetFormVisible, showPwd, editLoading, resetLoading } = toRefs(state)
const { dialogDeleteFormVisible, deleteTmp, deleteLoading } = toRefs(state)

onBeforeMount(() => {
  fetchData()
})

const filterData = () => {
  state.listQuery.page = 1
  state.listQuery.realName = state.listQueryCopy.realName
  state.listQuery.username = state.listQueryCopy.username
  fetchData()
}

const fetchData = () => {
  state.listLoading = true
  getAccountList(state.listQuery).then((response) => {
    var data = response.data
    state.list = data.data
    state.count = Number.parseInt(data.count)
    state.listLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
  }) 
}

const handleCreate = () => {
  state.dialogFormVisible = true
  state.editLoading = true

  state.dialogTitle = '新增'
  state.showPwd = true

  state.temp = {
    realName:"",
    password:"",
    username:"",
    version: 1,
  }
  state.editLoading = false
}

const handleUpdate = (row) => {
  state.editLoading = true

  state.dialogTitle = '编辑'
  state.showPwd = false

  state.temp = {
    id: row.id,
    realName: row.realName,
    password: "",
    username: row.username,
    version: row.version,
  }

  state.dialogFormVisible = true
  state.editLoading = false
}

const handleSave = () => {
  state.editLoading = true
  var req = Object.assign({}, state.temp)

  if(req.password != '') {
    var pwd = encryptClient(req.password)

    req.password = pwd
  }
  
  saveAccount(req).then((response) => {
    state.editLoading = false
    state.dialogFormVisible = false
    ElMessage({
      message: '保存成功',
      type: 'success',
    })

    fetchData()
  }).catch((e) => {
    ElMessage.error(e.message)
    state.editLoading = false
  }) 
}

const handleToResetPwd = (row) => {
  state.reset = {
    id: row.id,
    password: "",
    version: row.version,
  }
  state.dialogResetFormVisible = true
}

const handleReset = () => {
  state.resetLoading = true

  var req = Object.assign({}, state.reset)
  req.password = encryptClient(req.password)
  resetAccountPwd(req).then((response) => {
    state.dialogResetFormVisible = false
    state.resetLoading = false
    ElMessage({
      message: '重置成功',
      type: 'success',
    })
  }).catch((e) => {
    ElMessage.error(e.message)
    state.resetLoading = false
  }) 
  
}

const handleUpdateStatus = (row, status) => {
  ElMessageBox.confirm(
    status ? '确定要启用吗?' : '确定要禁用吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    updateAccountStatus({
      id: row.id,
      status: status,
      version: row.version
    }).then((response) => {
      ElMessage({
        message: '操作成功',
        type: 'success',
      })

      fetchData()
    }).catch((e) => {
      ElMessage.error(e.message)
      state.listLoading = false
    }) 
  }).catch(() => {
    console.log("cancel")
  })
}


const handleDeleteSelected = () => {
  var selections = dataTable.value.getSelectionRows()
  if(selections.length == 0) return

  var idVer = []
  for(var i=0;i<selections.length;i++) {
    var obj = selections[i]
    idVer.push({
      id: obj.id,
      version: obj.version,
    })
  }
  
  state.deleteLoading = false
  state.deleteTmp = {
    reason: "",
    idVer: idVer
  }
  state.dialogDeleteFormVisible = true
}

const handleDeleteRow = (row) => {
  state.deleteLoading = false
  state.deleteTmp = {
    reason: "",
    idVer: [{
      id: row.id,
      version: row.version,
    }]
  }
  state.dialogDeleteFormVisible = true
}

const handleDelete = () => {
  state.deleteLoading = true
  deleteAccount(state.deleteTmp)
    .then((response) => {
      ElMessage({
        message: '删除成功',
        type: 'success',
      })
      state.deleteLoading = false
      state.dialogDeleteFormVisible = false
      fetchData()
    }).catch((e) => {
      ElMessage({
        message: e.message,
        type: 'error',
        duration: 2 * 1000
      })
      state.deleteLoading = false
    }) 
}


const layoutHeight = ' - 100px '
const filterHeight = ' - 50px '
const pageHeight = ' - 50px'
const paddingHeight = ' - 20px'

var tableHeightCalc = '100vh' + layoutHeight + filterHeight + pageHeight + paddingHeight
const buttonHeight = ' - 50px'
tableHeightCalc += buttonHeight
const tableHeight = ref('calc('+ tableHeightCalc +')')

</script>
