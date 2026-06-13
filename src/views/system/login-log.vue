<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true">
        <el-form-item label=" IP:">
          <el-input v-model.trim="listQueryCopy.ip" />
        </el-form-item>

        <el-form-item label=" 账号:">
          <el-input v-model.trim="listQueryCopy.userName" />
        </el-form-item>
        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Search" @click="filterData">查询</el-button>
        </el-form-item>
      </el-form>

      <el-form :inline="true">
        <el-form-item label="">
          <el-button class="filter-item" type="danger" :icon="Delete" @click="handleDeleteSelected">
            删除
          </el-button>
          <el-button class="filter-item" type="danger" :icon="CloseBold" @click="handleClear">
            清空
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-table ref="dataTable" v-loading="listLoading" :data="list" element-loading-text="加载中" border highlight-current-row :height="tableHeight">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="IP地址" width="300" align="center">
        <template #default="scope">
          {{ scope.row.ip }}
        </template>
      </el-table-column>

      <el-table-column label="账号" align="center" >
        <template #default="scope">
          {{ scope.row.userName }}
        </template>
      </el-table-column>
      
      <el-table-column label="密码" align="center" >
        <template #default="scope">
          {{ scope.row.password }}
        </template>
      </el-table-column>
      
      <el-table-column label="创建时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.createTime }}
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="120">
        <template #default="scope">
          <el-tooltip content="删除" placement="top">
            <el-button type="danger" :icon="Delete" circle @click="handleDeleteRow(scope.row.id)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <Pagination v-model:page='listQuery.page' v-model:limit='listQuery.size' :total='count' @pagination='fetchData' />
  </div>
</template>

<script setup name="sysLoginLogList">
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Search, CloseBold } from '@element-plus/icons-vue'
import { getLoginLogList, clearLoginLog, deleteLoginLog } from '@/api/systems'

const dataTable = ref(null)

const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    ip: "",
    userName: "",
  },
  listQueryCopy: {
    ip: "",
    userName: "",
  }
})

//导出属性到页面中使用
const { list, listLoading, listQuery, listQueryCopy, count } = toRefs(state)

onBeforeMount(() => {
  fetchData()
})

const filterData = () => {
  state.listQuery.page = 1
  state.listQuery.ip = state.listQueryCopy.ip
  state.listQuery.userName = state.listQueryCopy.userName
  fetchData()
}

const fetchData = () => {

  state.listLoading = true
  getLoginLogList(state.listQuery).then((response) => {
    var data = response.data
    state.list = data.data
    state.count = Number.parseInt(data.count)
    state.listLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
  }) 
}

const handleDeleteSelected = () => {
  var selections = dataTable.value.getSelectionRows().map((m) => m.id)
  if (selections.length == 0) return

  ElMessageBox.confirm('确定要删除选中的记录吗?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'danger'
  })
    .then(() => {
      state.listLoading = true
      deleteLoginLog(selections)
        .then((response) => {
          ElMessage({
            message: '删除成功',
            type: 'success'
          })

          fetchData()
        })
        .catch((e) => {
          ElMessage.error(e.message)
          state.listLoading = false
        })
    })
    .catch(() => {
      console.log('cancel')
    })
}

const handleDeleteRow = (id) => {
  ElMessageBox.confirm(
    '确定要删除此记录吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    deleteLoginLog([id]).then((response) => {
      ElMessage({
        message: '删除成功',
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

const handleClear = () => {
  ElMessageBox.confirm('确定要清空所有记录吗?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'danger'
  })
    .then(() => {
      state.listLoading = true
      clearLoginLog()
        .then((response) => {
          ElMessage({
            message: '清空成功',
            type: 'success'
          })

          fetchData()
        })
        .catch((e) => {
          ElMessage.error(e.message)
          state.listLoading = false
        })
    })
    .catch(() => {
      console.log('cancel')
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

<style scoped lang="scss"></style>
