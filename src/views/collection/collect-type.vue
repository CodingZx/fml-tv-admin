<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true" >
        <el-form-item label=" 采集站:">
          <el-select v-model="listQuery.id" placeholder="请选择采集站" @change="filterData" style="width: 200px;">
              <el-option v-for="item in allCollect" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Plus" @click="handleToBind">
            绑定分类
          </el-button>
        </el-form-item>
      </el-form>
      <el-form :inline="true">
        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Select" @click="handleStatusSelected(true)">
            显示
          </el-button>
          <el-button class="filter-item" type="danger" :icon="Close" @click="handleStatusSelected(false)">
            隐藏
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table ref="dataTable" v-loading="listLoading" :data="list" element-loading-text="加载中" border highlight-current-row :height="tableHeight">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="类型名称" align="center" min-width="200">
        <template #default="scope">
          <span>{{ scope.row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column label="绑定分类" align="center" min-width="200">
        <template #default="scope">
          <el-tag type="primary" style="margin-left: 5px;" v-for="(it, index) in scope.row.bindType" :key="index">{{ it }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="隐藏状态" align="center"  width="130">
        <template #default="scope">
         <el-tag v-if="scope.row.show" type="success">显示</el-tag>
         <el-tag v-else type="danger">隐藏</el-tag>
        </template>
      </el-table-column>
      
      <el-table-column label="视频数量" align="center" min-width="200">
        <template #default="scope">
          <el-tag>{{ scope.row.vodCount }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="260">
        <template #default="scope">
          <el-tooltip v-if="scope.row.show" content="隐藏" placement="top">
            <el-button v-if="scope.row.show" type="danger" :icon="Close" circle @click="handleUpdateStatus(scope.row, false)" />
          </el-tooltip>
          <el-tooltip v-if="!scope.row.show" content="显示" placement="top">
            <el-button v-if="!scope.row.show" type="success" :icon="Select" circle @click="handleUpdateStatus(scope.row, true)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogFormVisible" :close-on-click-modal="false" title="绑定类型" width="40%">
      <el-form v-loading="editLoading" label-width="100px" class="interfaceForm">
        <el-form-item v-for="it in temp" :key="it.id" :label="it.name + ':'">
          <el-select v-model="it.bindId" placeholder="请选择视频类型" multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="2" filterable style="width: 80%;">
            <el-option label="不关联" value="not"></el-option>
            <el-option v-for="item in allType" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
          &nbsp;&nbsp; 数量:{{ it.vodCount }}
        </el-form-item>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleBind">确认</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup name="collectTypeList">
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Close, Select, Warning, CircleCheck } from '@element-plus/icons-vue'
import { getAllCollectSite, getCollectTypeList, getAllTvType, collectTypeBind, collectTypeStatus } from '@/api/collect'

const dataTable = ref(null)

const state = reactive({
  list: [],
  listLoading: true,
  listQuery: {
    id: "",
  },

  allCollect: [],
  allType: [],

  dialogFormVisible: false,
  temp: [],
  editLoading: false,
})

//导出属性到页面中使用
const { list, listLoading, listQuery, allCollect, allType } = toRefs(state)
const { dialogFormVisible, editLoading, temp } = toRefs(state)

onBeforeMount(() => {
  getAllCollectSite().then(res => {
    state.allCollect = []
    for(var i=0;i<res.data.length;i++) {
      var v = res.data[i]
      state.allCollect.push(v)
      if(i == 0) {
        state.listQuery.id = v.id
      }
    }
    
    fetchData()
  }).catch((e) => {
    ElMessage.error(e.message)
    state.editLoading = false
  }) 
})

const filterData = () => {
  fetchData()
}

const fetchData = () => {
  state.listLoading = true
  getCollectTypeList(state.listQuery).then((response) => {
    var data = response
    state.list = data.data
    state.listLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
  })
}

const handleToBind = () => {
  state.dialogFormVisible = true
  state.editLoading = true
  state.temp = []
  state.allType = []

  getAllTvType().then(resp => {
    state.allType = resp.data

    for(var i=0;i < state.list.length;i++) {
      var obj = state.list[i]
      
      state.temp.push({
        id: obj.id,
        name: obj.name,
        bindId: obj.bindId,
        vodCount: obj.vodCount
      })
    }
    state.editLoading = false
  }).catch((e) => {
    state.dialogFormVisible = false
    state.editLoading = false
    ElMessage.error(e.message)
  })
}

const handleBind = () => {
  if(state.listQuery.id == "") return;

  var param = {
    siteId: state.listQuery.id,
    bind:[],
  }
  for(var i=0;i<state.temp.length;i++) {
    var tmpObj = state.temp[i]
    // if(tmpObj.bindId == "not") continue;

    param.bind.push({
      collectTypeId: tmpObj.id,
      tvTypeId: tmpObj.bindId,
    })
  }
  collectTypeBind(param).then((response) => {
    state.editLoading = false
    state.dialogFormVisible = false
    ElMessage({
      message: '操作成功',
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
    status ? '确定要显示吗?' : '确定要隐藏吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    collectTypeStatus({
      id: [row.id],
      show: status,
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

const handleStatusSelected = (status) => {
  var selections = dataTable.value.getSelectionRows()
  if(selections.length == 0) return

  var ids = []
  for(var i=0;i<selections.length;i++) {
    var obj = selections[i]
    ids.push(obj.id)
  }

  ElMessageBox.confirm(
    status ? '确定要显示吗?' : '确定要隐藏吗?',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger',
    }
  ).then(() => {
    state.listLoading = true
    collectTypeStatus({
      id: ids,
      show: status,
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
const layoutHeight = ' - 100px '
const filterHeight = ' - 50px '
const pageHeight = ' - 50px '
const paddingHeight = ' - 20px'

var tableHeightCalc = '100vh' + layoutHeight + filterHeight + pageHeight + paddingHeight
const tableHeight = ref('calc(' + tableHeightCalc + ')')
</script>

<style scoped lang="scss"></style>
