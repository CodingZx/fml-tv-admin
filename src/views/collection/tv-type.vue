<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true">
        <el-form-item label=" 名称：">
          <el-input v-model.trim="listQueryCopy.name" />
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
      <el-table-column label="名称" min-width="200" align="center">
        <template #default="scope">
          {{ scope.row.name }}
        </template>
      </el-table-column>


      <el-table-column label="排序值" align="center" min-width="150">
        <template #default="scope">
          <span>{{ scope.row.sortNum }}</span>
        </template>
      </el-table-column>

      <el-table-column label="修改时间" align="center" width="180">
        <template #default="scope">
          {{ scope.row.updateTime }}
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="350">
        <template #default="scope">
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
        <el-form-item label="名称:">
          <el-input v-model="temp.name" autocomplete="off" maxlength="255" show-word-limit />
        </el-form-item>

        <el-form-item label="排序值:">
          <el-input-number v-model="temp.sortNum" controls-position="right" />
        </el-form-item>
        
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确认</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup name="tvTypeList">
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus, Search, Key, Close, Select } from '@element-plus/icons-vue'
import { getTvTypeList, saveTvType, deleteTvType } from '@/api/collect'

const dataTable = ref(null)

const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    name:"",
  },
  listQueryCopy: {
    name:"",
  },
  dialogFormVisible: false,
  dialogTitle: "",
  temp: {},

})

//导出属性到页面中使用
const { list, listLoading, listQuery, listQueryCopy, count, dialogFormVisible, temp, dialogTitle, editLoading } = toRefs(state)

onBeforeMount(() => {
  fetchData()
})

const filterData = () => {
  state.listQuery.page = 1
  state.listQuery.name = state.listQueryCopy.name
  fetchData()
}

const fetchData = () => {
  state.listLoading = true
  getTvTypeList(state.listQuery).then((response) => {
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
  state.temp = {
    name: "",
    sortNum: 1,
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
    name: row.name,
    sortNum: row.sortNum,
    version: row.version,
  }

  state.dialogFormVisible = true
  state.editLoading = false
}

const handleSave = () => {
  state.editLoading = true
  var req = Object.assign({}, state.temp)
  saveTvType(req).then((response) => {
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

const handleDeleteSelected = () => {
  var selections = dataTable.value.getSelectionRows().map((m) => m.id)
  if (selections.length == 0) return

  ElMessageBox.confirm('确定要删除选中的记录吗?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
      state.listLoading = true
      deleteTvType({
        id: selections
      }).then((response) => {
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

const handleDeleteRow = (row) => {
  ElMessageBox.confirm('确定要删除此记录吗?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
      state.listLoading = true
      deleteTvType({
        id: [row.id]
      }).then((response) => {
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


const layoutHeight = ' - 100px '
const filterHeight = ' - 50px '
const pageHeight = ' - 50px'
const paddingHeight = ' - 20px'

var tableHeightCalc = '100vh' + layoutHeight + filterHeight + pageHeight + paddingHeight
const buttonHeight = ' - 50px'
tableHeightCalc += buttonHeight
const tableHeight = ref('calc('+ tableHeightCalc +')')

</script>
