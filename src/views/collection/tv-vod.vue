<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true" >
        <el-form-item label=" 名称：">
          <el-input v-model.trim="listQuery.name" />
        </el-form-item>
        <el-form-item label=" 分类:">
          <el-select v-model="listQuery.typeId" placeholder="请选择分类" @change="filterData" style="width: 200px;">
              <el-option label="全部" value="all"></el-option>
              <el-option v-for="item in allTypes" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label=" 显示状态:">
          <el-select v-model="listQuery.showStatus" placeholder="请选择显示状态" @change="filterData" style="width: 200px;">
              <el-option label="全部" value="all"></el-option>
              <el-option label="显示" value="true"></el-option>
              <el-option label="隐藏" value="false"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Search" @click="filterData">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table ref="dataTable" v-loading="listLoading" :data="list" element-loading-text="加载中" border highlight-current-row :height="tableHeight">
       <el-table-column label="视频名称" align="center" width="300">
        <template #default="scope">
          {{ scope.row.name }}
        </template>
      </el-table-column>
      
       <el-table-column label="封面" align="center" width="180">
        <template #default="scope">
          <div v-if="scope.row.pic != ''">
            <el-popover v-if="scope.row.vodPic != ''" placement="bottom" trigger="hover" width="300">
              <el-image v-if="scope.row.vodPic != ''" :src="scope.row.vodPic" fit="cover" width="300"/>
              <template #reference>
                <el-image :src="scope.row.vodPic" fit="cover" style="height:80px" />
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="剧集" align="center" width="120">
        <template #default="scope">
          {{ scope.row.episodeCount }}
        </template>
      </el-table-column>

      <el-table-column label="视频分类" align="center" width="140">
        <template #default="scope">
          {{ scope.row.typeName }}
        </template>
      </el-table-column>
      
      <el-table-column label="所在站点" align="center" min-width="150">
        <template #default="scope">
          <el-tag v-for="(it, idx) in scope.row.collectSites" type="primary" :key="idx" style="margin-top: 3px; margin-left: 3px;">{{ it }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="隐藏状态" align="center" width="130">
        <template #default="scope">
         <el-tag v-if="scope.row.show" type="success">显示</el-tag>
         <el-tag v-else type="danger">隐藏</el-tag>
        </template>
      </el-table-column>


       <el-table-column label="创建时间" align="center" width="200">
        <template #default="scope">
          {{ scope.row.createTime }}
        </template>
      </el-table-column>
      
      <el-table-column label="操作" align="center" width="220">
        <template #default="scope">
          <el-tooltip content="查看" placement="top">
            <el-button type="primary" :icon="View" circle @click="handleWatch(scope.row)" />
          </el-tooltip>

          <el-tooltip v-if="scope.row.show" content="隐藏" placement="top">
            <el-button v-if="scope.row.show" type="danger" :icon="Close" circle @click="handleUpdateStatus(scope.row, false)" />
          </el-tooltip>
          <el-tooltip v-if="!scope.row.show" content="显示" placement="top">
            <el-button v-if="!scope.row.show" type="success" :icon="Select" circle @click="handleUpdateStatus(scope.row, true)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <Pagination v-model:page='listQuery.page' v-model:limit='listQuery.size' :total='count' @pagination='fetchData' />

    <el-dialog v-model="dialogFormVisible" :close-on-click-modal="false" title="查看" width="60%" destroy-on-close>
      <el-form v-loading="dialogLoading" label-width="80px" class="interfaceForm">
        <el-form :inline="true" >
          <el-form-item label=" 线路:">
            <el-select v-model="selectLine" placeholder="请选择线路" @change="changeLine" style="width: 200px;">
                <el-option v-for="item in lines" :key="item.idx" :label="item.name" :value="item.idx"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label=" 剧集:">
            <el-select v-model="selectEpisode" placeholder="请选择剧集" @change="changeEpisode" style="width: 200px;">
                <el-option v-for="item in showEpisodes" :key="item.id" :label="item.name" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        
        <VideoPlayer v-if="showPlayer == ''" :src="showVideoUrl" :title="showVideoName" style="width: 100%; height: 600px;" />
        <iframe v-else :src="showPlayer + '' + showVideoUrl" frameborder="0" style="height: 600px; width: 100%;" />
      </el-form>
    </el-dialog>

  </div>
</template>

<script setup name="tvVodList">
import Pagination from '@/components/Pagination/index.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Search, Close, Select, Warning, CircleCheck } from '@element-plus/icons-vue'
import { getAllTvType, getTvVodList, getTvVodEpisode, updateTvVodStatus } from '@/api/collect'
import { uuid } from '@/utils/uuid'


const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    name: "",
    typeId: "all",
    showStatus: "all",
  },

  allTypes: [],

  dialogLoading: false,
  dialogFormVisible: false,
  lines: [],
  episodes: [],

  selectLine: "",
  selectEpisode: "",
  showEpisodes: [],
  showVideoUrl: "",
  showVideoName: "",
  showPlayer: "",
})

//导出属性到页面中使用
const { list, listLoading, listQuery, count, allTypes, lines, dialogLoading, dialogFormVisible } = toRefs(state)
const { selectLine, selectEpisode, showEpisodes, showVideoUrl, showVideoName, showPlayer } = toRefs(state)

onBeforeMount(() => {
  state.allTypes = []
  
  state.listLoading = true
  getAllTvType(state.listQuery.siteId).then(res => {
    for(var i=0;i<res.data.length;i++) {
      var v = res.data[i]
      state.allTypes.push(v)
    }
    filterData()
  }).catch((e) => {
    console.log(e)
    ElMessage.error(e.message)
    state.listLoading = false
  }) 
})

const filterData = () => {
  state.listQuery.page = 1
  fetchData()
}

const fetchData = () => {
  state.listLoading = true
  getTvVodList(state.listQuery).then((response) => {
    var data = response.data
    state.list = data.data
    state.count = Number.parseInt(data.count)
    state.listLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
  })
}

const handleWatch = (row) => {
  state.dialogLoading = true
  state.lines = []
  state.episodes = []
  getTvVodEpisode(row.id).then(res => {
    var data = res.data
    for(var i=0;i<data.length;i++) {
      var line = data[i]

      state.lines.push({
        idx: i + '',
        player: line.player,
        name: line.line
      })

      for(var j=0;j<line.episodes.length;j++) {
        var episode = line.episodes[j]
        state.episodes.push({
          id: uuid(),
          line: i + '',
          name: episode.name,
          url: episode.url,
        })
      }
    }

    if(state.episodes.length == 0) {
      ElMessage.error("无播放数据")
      state.dialogLoading = false
      state.dialogFormVisible = false
      return;
    }

    state.selectLine = "0"
    changeLine()
    state.dialogLoading = false
    state.dialogFormVisible = true
  }).catch((e) => {
    ElMessage.error(e.message)
    console.log(e)
    state.dialogLoading = false
    state.dialogFormVisible = false
  })
}

const changeLine = () => {
  for(var i=0;i<state.lines.length;i++) {
    if(state.lines[i].idx == state.selectLine) {
      state.showPlayer = state.lines[i].player
      break
    }
  }

  state.selectEpisode = ""
  state.showEpisodes = []
  for(var i=0;i<state.episodes.length;i++) {
    var obj = state.episodes[i]
    if(obj.line == state.selectLine) {
      state.showEpisodes.push(obj)

      if(state.selectEpisode == "") {
        state.selectEpisode = obj.id
        changeEpisode()
      }
    }
  }
}

const changeEpisode = () => {
  for(var i=0;i<state.showEpisodes.length;i++) {
    var obj = state.showEpisodes[i]
    if(obj.id == state.selectEpisode) {
      state.showVideoName = obj.name
      state.showVideoUrl = obj.url
    }
  }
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
    updateTvVodStatus({
      id: row.id,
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
const pageHeight = ' - 50px'
const paddingHeight = ' - 20px'

var tableHeightCalc = '100vh' + layoutHeight + filterHeight + pageHeight + paddingHeight
const tableHeight = ref('calc(' + tableHeightCalc + ')')
</script>

<style scoped lang="scss"></style>
