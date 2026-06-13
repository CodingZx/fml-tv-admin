<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true">
        <el-form-item label=" 队列:">
          <el-input v-model.trim="listQuery.queue" />
        </el-form-item>
        <el-form-item label=" 状态:">
          <el-select v-model="listQuery.status" placeholder="请选择状态" style="width: 200px;">
            <el-option label="全部" value="-99"></el-option>
            <el-option label="等待中" value="0"></el-option>
            <el-option label="执行中" value="1"></el-option>
            <el-option label="执行成功" value="2"></el-option>
            <el-option label="执行失败" value="-1"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Search" @click="fetchData">
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-form :inline="true">
        <el-form-item label="">
          <el-button class="filter-item" type="success" :icon="Refresh" @click="handleResendSelected">
            重发
          </el-button>
          <el-button class="filter-item" type="danger" :icon="Delete" @click="handleDeleteSelected">
            删除
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table ref="dataTable" v-loading="listLoading" :data="list" element-loading-text="加载中" border highlight-current-row :height="tableHeight">
      <el-table-column type="selection" width="55" align="center" />

      <el-table-column label="队列" align="center" width="200">
        <template #default="scope">
          {{ scope.row.queue }}
        </template>
      </el-table-column>

      <el-table-column label="消息内容" align="center" >
        <template #default="scope">
          {{ ellipsis(scope.row.message, 80) }}
        </template>
      </el-table-column>

      <el-table-column label="状态" align="center" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status == 0">等待中</el-tag>
          <el-tag v-if="scope.row.status == 1" type="info">执行中</el-tag>
          <el-tag v-if="scope.row.status == 2" type="success">执行成功</el-tag>
          <el-tag v-if="scope.row.status == -1" type="danger">执行失败</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="发送时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.publishTime }}
        </template>
      </el-table-column>

      <el-table-column label="完成时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.finishTime }}
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="200">
        <template #default="scope">
          <el-tooltip content="详情" placement="top">
            <el-button type="primary" :icon="Opportunity" circle @click="handleShowRow(scope.row)" />
          </el-tooltip>
          <el-tooltip content="重发" placement="top">
            <el-button type="success" :icon="Refresh" circle @click="handleResendRow(scope.row.id)" />
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button type="danger" :icon="Delete" circle @click="handleDeleteRow(scope.row.id)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <Pagination v-model:page='listQuery.page' v-model:limit='listQuery.size' :total='count' @pagination='fetchData' />

    <el-dialog v-model="dialogFormVisible" :close-on-click-modal="false" title="详细信息" width="60%">
      <el-form :model="temp" label-width="100px" class="interfaceForm">
       <el-form-item label="队列:">
          {{temp.queue}}
        </el-form-item>

        <el-form-item label="消息内容:">
          <div style="word-break: break-all; ">
            {{ temp.message }}
          </div>
        </el-form-item>

        <el-form-item label="发送时间:">
          {{temp.publishTime}}
        </el-form-item>
        <el-form-item v-if="temp.status != 0" label="执行时间:">
          {{temp.processTime}}
        </el-form-item>
        <el-form-item v-if="temp.status == 2 || temp.status == -1" label="完成时间:">
          {{temp.finishTime}}
        </el-form-item>

        <el-form-item v-if="temp.status == -1" label="错误原因:">
          {{temp.error}}
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup name="sysQueueMsgList">
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Search, Refresh, Opportunity } from '@element-plus/icons-vue'
import { getQueueMsgList, deleteQueueError, resendMessage } from '@/api/systems'

const dataTable = ref(null)

const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    queue: "",
    status: "-99",
  },
  dialogFormVisible: false,
  temp: {},
})

//导出属性到页面中使用
const { list, listLoading, listQuery, count, dialogFormVisible, temp } = toRefs(state)

onBeforeMount(() => {
   fetchData()
})

const fetchData = () => {
  state.listLoading = true
  getQueueMsgList(state.listQuery).then((response) => {
    var data = response.data
    state.list = data.data
    state.count = Number.parseInt(data.count)
    state.listLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
  }) 
}

const handleResendRow = (id) => {
  ElMessageBox.confirm(
    '确定要重新发送此消息吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    resendMessage([id]).then((response) => {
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

const handleResendSelected = () => {
  var selections = dataTable.value.getSelectionRows().map((m) => m.id)
  if(selections.length == 0) return

  ElMessageBox.confirm(
    '确定要重新发送选中的消息吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    resendMessage(selections).then((response) => {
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
    deleteQueueError([id]).then((response) => {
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

const handleDeleteSelected = () => {
  var selections = dataTable.value.getSelectionRows().map((m) => m.id)
  if(selections.length == 0) return

  ElMessageBox.confirm(
    '确定要删除选中的记录吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    deleteQueueError(selections).then((response) => {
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

const handleShowRow = (row) => {
  state.temp = {
    message: row.message,
    queue: row.queue,
    error: row.error,
    finishTime: row.finishTime,
    status: row.status,
    processTime: row.processTime,
    publishTime: row.publishTime,
  }
  state.dialogFormVisible = true;
}

const ellipsis = (value, count) => {
  if (!value) return ''
  if (value.length > count) {
    return value.slice(0, count) + '...'
  }
  return value
}

const layoutHeight = ' - 100px '
const filterHeight = ' - 50px '
const pageHeight = ' - 50px'
const paddingHeight = ' - 20px'

var tableHeightCalc = '100vh' + layoutHeight + filterHeight + pageHeight + paddingHeight
tableHeightCalc += ' - 50px'
const tableHeight = ref('calc('+ tableHeightCalc +')')
</script>

<style scoped lang="scss"></style>
