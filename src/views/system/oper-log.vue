<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true">
        <el-form-item label=" 时间:">
          <el-date-picker v-model="listQueryCopy.time" type="datetimerange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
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
      <el-table-column label="标题" align="center">
        <template #default="scope">
          {{ scope.row.title }}
        </template>
      </el-table-column>
      <el-table-column label="URI" align="center">
        <template #default="scope">
          {{ scope.row.uri }}
        </template>
      </el-table-column>
      <el-table-column label="请求方式" align="center" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.reqMethod == 'PUT'">PUT</el-tag>
          <el-tag v-if="scope.row.reqMethod == 'GET'" type="success">GET</el-tag>
          <el-tag v-if="scope.row.reqMethod == 'POST'" type="info">POST</el-tag>
          <el-tag v-if="scope.row.reqMethod == 'DELETE'" type="danger">DELETE</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作IP" align="center" width="150">
        <template #default="scope">
          {{ scope.row.reqIp }}
        </template>
      </el-table-column>

      <el-table-column label="请求状态" align="center" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.success" type="success">成功</el-tag>
          <el-tag v-else type="danger">失败</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作人" align="center">
        <template #default="scope">
          {{ scope.row.operName }}
        </template>
      </el-table-column>

      <el-table-column label="创建时间" align="center">
        <template #default="scope">
          {{ scope.row.createTime }}
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-tooltip content="详情" placement="top">
            <el-button type="info" :icon="Document" circle @click="handleDetail(scope.row.id)" />
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button type="danger" :icon="Delete" circle @click="handleDeleteRow(scope.row.id)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <Pagination v-model:page="listQuery.page" v-model:limit="listQuery.size" :total="count" @pagination="fetchData" />
    <el-dialog v-model="dialogFormVisible" :close-on-click-modal="false" title="详情" width="60%">
      <el-form v-loading="detailLoading" :model="temp" label-width="100px" class="interfaceForm">
        <el-row>
          <el-col :span="12">
            <el-form-item label="标题:">
              {{ temp.title }}
            </el-form-item>
            <el-form-item label="请求地址:">{{ temp.reqMethod }} &nbsp;&nbsp; {{ temp.uri }}</el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="操作类型:">
              {{ temp.bisType }}
            </el-form-item>

            <el-form-item label="执行时间:">{{ temp.execTime }}ms</el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="操作人:">
          {{ temp.operName }} &nbsp;&nbsp;|&nbsp;&nbsp; {{ temp.reqIp }} &nbsp;&nbsp;|&nbsp;&nbsp;
          {{ temp.createTime }} &nbsp;&nbsp;
        </el-form-item>

        <el-form-item v-if="temp.reqParam != ''" label="请求参数:">
          {{ temp.reqParam }}
        </el-form-item>
        <el-form-item v-if="temp.errorMsg != ''" label="错误信息:">
          {{ temp.errorMsg }}
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup name="sysOperLogList">
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, CloseBold, Search, Document } from '@element-plus/icons-vue'
import { getOperLogList, deleteOperLog, clearOperLog, findOperLogDetail } from '@/api/systems'

const dataTable = ref(null)

const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    start: '',
    end: ''
  },
  listQueryCopy: {
    time: []
  },
  dialogFormVisible: false,
  temp: {},
  detailLoading: false
})

//导出属性到页面中使用
const { list, listLoading, listQuery, listQueryCopy, count, dialogFormVisible, temp, detailLoading } = toRefs(state)

onBeforeMount(() => {
  fetchData()
})

const filterData = () => {
  state.listQuery.page = 1
  if (state.listQueryCopy.time && state.listQueryCopy.time.length > 0) {
    state.listQuery.start = state.listQueryCopy.time[0]
    state.listQuery.end = state.listQueryCopy.time[1]
  } else {
    state.listQuery.start = ''
    state.listQuery.end = ''
  }

  fetchData()
}

const fetchData = () => {
  state.listLoading = true
  getOperLogList(state.listQuery)
    .then((response) => {
      var data = response.data
      state.list = data.data
      state.count = Number.parseInt(data.count)
      state.listLoading = false
    })
    .catch((e) => {
      ElMessage.error(e.message)
    })
}

const handleDetail = (id) => {
  state.dialogFormVisible = true
  state.detailLoading = true
  findOperLogDetail(id)
    .then((response) => {
      state.temp = response.data

      state.detailLoading = false
    })
    .catch((e) => {
      ElMessage.error(e.message)
      state.detailLoading = false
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
      deleteOperLog(selections)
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
  ElMessageBox.confirm('确定要删除此记录吗?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'danger'
  })
    .then(() => {
      state.listLoading = true
      deleteOperLog([id])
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

const handleClear = () => {
  ElMessageBox.confirm('确定要清空所有记录吗?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'danger'
  })
    .then(() => {
      state.listLoading = true
      clearOperLog()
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

const tableHeight = ref('calc(' + tableHeightCalc + ')')

</script>

<style scoped lang="scss"></style>
