<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true">
        <el-form-item label=" 名称:">
          <el-input v-model.trim="listQueryCopy.name" />
        </el-form-item>
        <el-form-item label=" 主页:">
          <el-input v-model.trim="listQueryCopy.mainPage" />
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

      <el-table-column label="名称" align="center" min-width="100">
        <template #default="scope">
          <span>{{ scope.row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column label="主页" align="center" min-width="150">
        <template #default="scope">
          {{ scope.row.mainPage }}
        </template>
      </el-table-column>

      <el-table-column label="采集地址" align="center" min-width="150">
        <template #default="scope">
          {{ scope.row.reqUrl }}
        </template>
      </el-table-column>

      <el-table-column label="播放器" align="center" min-width="150">
        <template #default="scope">
          {{ scope.row.player }}
        </template>
      </el-table-column>

      <el-table-column label="全量采集" align="center" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.fullStatus == -2" type="danger">采集失败</el-tag>
          <el-tag v-if="scope.row.fullStatus == 0" type="warning">未采集</el-tag>
          <el-tag v-if="scope.row.fullStatus == 1">采集中</el-tag>
          <el-tag v-if="scope.row.fullStatus == 2" type="success">采集成功</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="增量采集" align="center" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.collectStatus == -2" type="danger">采集失败</el-tag>
          <el-tag v-if="scope.row.collectStatus == 0" type="warning">未采集</el-tag>
          <el-tag v-if="scope.row.collectStatus == 1">采集中</el-tag>
          <el-tag v-if="scope.row.collectStatus == 2" type="success">采集成功</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="状态" align="center" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.status" type="success">启用</el-tag>
          <el-tag v-else type="danger">禁用</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="采集时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.lastTime }}
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.updateTime }}
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="260">
        <template #default="scope">
          <el-tooltip v-if="scope.row.fullStatus != 1"  content="提交全量采集" placement="top">
            <el-button v-if="scope.row.fullStatus != 1" type="warning" :icon="Crop" circle @click="handleSubmitFull(scope.row)" />
          </el-tooltip>
          <el-tooltip v-if="scope.row.fullStatus == 2" content="提交增量采集" placement="top">
            <el-button v-if="scope.row.fullStatus == 2" type="warning" :icon="Crop" circle @click="handleSubmitCollect(scope.row)" />
          </el-tooltip>
          <el-tooltip v-if="scope.row.status && scope.row.fullStatus == 2" content="禁用" placement="top">
            <el-button v-if="scope.row.status && scope.row.fullStatus == 2" type="danger" :icon="Close" circle @click="handleUpdateStatus(scope.row, false)" />
          </el-tooltip>
          <el-tooltip v-if="!scope.row.status && scope.row.fullStatus == 2" content="启用" placement="top">
            <el-button v-if="!scope.row.status && scope.row.fullStatus == 2" type="success" :icon="Select" circle @click="handleUpdateStatus(scope.row, true)" />
          </el-tooltip>
          <el-tooltip v-if="scope.row.fullStatus != 1" content="编辑" placement="top">
            <el-button type="info" :icon="Edit" circle @click="handleUpdate(scope.row)" />
          </el-tooltip>
          <el-tooltip v-if="scope.row.fullStatus != 1" content="删除" placement="top">
            <el-button type="danger" :icon="Delete" circle @click="handleDeleteRow(scope.row)" />
          </el-tooltip>

        </template>
      </el-table-column>
    </el-table>

    <Pagination v-model:page='listQuery.page' v-model:limit='listQuery.size' :total='count' @pagination='fetchData' />

    <el-dialog v-model="dialogFormVisible" :close-on-click-modal="false" :title="dialogTitle" width="40%">
      <el-form v-loading="editLoading" :model="temp" label-width="100px" class="interfaceForm">
        <el-form-item label="名称:">
          <el-input v-model="temp.name" autocomplete="off" />
        </el-form-item>

        <el-form-item label="主页:">
          <el-input v-model="temp.mainPage" autocomplete="off" />
        </el-form-item>

        <el-form-item label="采集地址:">
          <el-input v-model="temp.reqUrl" autocomplete="off" />
        </el-form-item>

        <el-form-item label="播放器:">
          <el-input v-model="temp.player" autocomplete="off" />
        </el-form-item>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="dialogCollectVisible" :close-on-click-modal="false" title="增量采集" width="40%">
      <el-form v-loading="collectLoading" :model="collect" label-width="140px" class="interfaceForm">

        <el-form-item label="最近小时:">
          <el-input-number v-model="collect.hour" controls-position="right" />
        </el-form-item>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogCollectVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveCollect">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="dialogDeleteFormVisible" :close-on-click-modal="false" title="删除站点" width="30%">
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

<script setup name="collectSiteList">
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus, Search, Close, Select, Crop } from '@element-plus/icons-vue'
import { getCollectSiteList, saveCollectSite, deleteCollectSite, updateCollectSiteStatus, sendCollectFull, sendCollect } from '@/api/collect'

const dataTable = ref(null)


const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    name: "",
    mainPage: "",
  },
  listQueryCopy: {
    name: "",
    mainPage: "",
  },
  dialogFormVisible: false,
  dialogTitle: "",
  temp: {},
  editLoading: false,

  collect: {},
  collectLoading: false,
  dialogCollectVisible: false,

  dialogDeleteFormVisible: false,
  deleteTmp: {},
  deleteLoading: false,
})

//导出属性到页面中使用
const { list, listLoading, listQuery, listQueryCopy, count, dialogFormVisible, editLoading, temp, dialogTitle } = toRefs(state)
const { collect, collectLoading, dialogCollectVisible } = toRefs(state)
const { dialogDeleteFormVisible, deleteTmp, deleteLoading } = toRefs(state)

onBeforeMount(() => {
  fetchData()
})

const filterData = () => {
  state.listQuery.page = 1
  state.listQuery.name = state.listQueryCopy.name
  state.listQuery.mainPage = state.listQueryCopy.mainPage
  fetchData()
}

const fetchData = () => {
  state.listLoading = true
  getCollectSiteList(state.listQuery).then((response) => {
    var data = response.data
    state.list = data.data
    state.count = Number.parseInt(data.count)
    state.listLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
  })
}

const handleCreate = () => {
  state.editLoading = true
  state.dialogFormVisible = true
  state.dialogTitle = '新增'

  state.temp = {
    name: "",
    mainPage: "",
    host: "",
    reqUrl: "",
    version: 1,
    player:"",
  }
  state.editLoading = false
}

const handleUpdate = (row) => {
  state.editLoading = true
  state.dialogTitle = '编辑'

  state.temp = {
    id: row.id,
    name: row.name,
    mainPage: row.mainPage,
    reqUrl: row.reqUrl,
    version: row.version,
    player: row.player,
  }
  state.dialogFormVisible = true
  state.editLoading = false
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

const handleDelete = () => {
  state.deleteLoading = true
  deleteCollectSite(state.deleteTmp)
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

const handleSave = () => {
  state.editLoading = true;
  var save = Object.assign({}, state.temp)
  saveCollectSite(save).then((response) => {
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
    updateCollectSiteStatus(row.id, status, row.version).then((response) => {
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


const handleSubmitFull = (row) => {
  ElMessageBox.confirm(
    '确定要提交全量拉取吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    var param = {
      id: row.id,
      version: row.version,
    }
    sendCollectFull(param).then((response) => {
      ElMessage({
        message: '提交成功',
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

const handleSubmitCollect = (row) => {
  state.collectLoading = true
  state.dialogCollectVisible = true

  state.collect = {
    id: row.id,
    hour: 24,
    version:  row.version,
  }
  state.collectLoading = false
}

const handleSaveCollect = () => {
  var data = Object.assign({}, state.collect)
  sendCollect(data).then((response) => {
    state.collectLoading = false
    state.dialogCollectVisible = false
    ElMessage({
      message: '提交成功',
      type: 'success',
    })

    fetchData()
  }).catch((e) => {
    ElMessage.error(e.message)
    state.collectLoading = false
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
