<template>
  <div class="app-container scroll-y">
    <div class="filter-container">
      <el-form :inline="true" >
        <el-form-item label=" 名称：">
          <el-input v-model.trim="listQuery.name" />
        </el-form-item>
        <el-form-item label=" 采集站:">
          <el-select v-model="listQuery.siteId" placeholder="请选择站点" @change="changeCollect" style="width: 200px;">
              <el-option v-for="item in allCollect" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label=" 分类:">
          <el-select v-model="listQuery.typeId" placeholder="请选择分类" @change="filterData" style="width: 200px;">
              <el-option v-for="item in allTypes" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="">
          <el-button class="filter-item" type="primary" :icon="Search" @click="filterData">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table ref="dataTable" v-loading="listLoading" :data="list" element-loading-text="加载中" border highlight-current-row :height="tableHeight">
       <el-table-column label="视频名称" align="center" width="250">
        <template #default="scope">
          {{ scope.row.vodName }}
        </template>
      </el-table-column>
      
       <el-table-column label="封面" align="center" width="150">
        <template #default="scope">
            <el-popover v-if="scope.row.vodPic != ''" placement="bottom" trigger="hover" width="300">
              <el-image v-if="scope.row.vodPic != ''" :src="scope.row.vodPic" fit="cover" width="300"/>
              <template #reference>
                <el-image :src="scope.row.vodPic" fit="cover" style="height:80px" />
              </template>
            </el-popover>
        </template>
      </el-table-column>

      <el-table-column label="分类" align="center" width="120">
        <template #default="scope">
          {{ scope.row.collectType }}
        </template>
      </el-table-column>
      
      <el-table-column label="剧集" align="center" width="100">
        <template #default="scope">
          {{ scope.row.episodeCount }}
        </template>
      </el-table-column>

      <el-table-column label="介绍" align="center" min-width="300">
        <template #default="scope">
          <el-popover
            placement="top-start"
            :width="500"
            trigger="hover"
            :content="scope.row.vodBlurb"
          >
            <template #reference>
              {{ scope.row.shortMsg }}
            </template>
          </el-popover>
        </template>
      </el-table-column>

       <el-table-column label="创建时间" align="center" width="200">
        <template #default="scope">
          {{ scope.row.createTime }}
        </template>
      </el-table-column>
      
      <el-table-column label="操作" align="center" width="120">
        <template #default="scope">
          <el-tooltip content="查看" placement="top">
            <el-button type="primary" :icon="View" circle @click="handleWatch(scope.row)" />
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

<script setup name="collectVodList">
import Pagination from '@/components/Pagination/index.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Search, Position, WarnTriangleFilled } from '@element-plus/icons-vue'
import { getAllCollectSite, getAllCollectType, getCollectVodList, getCollectVodEpisode } from '@/api/collect'
import { uuid } from '@/utils/uuid'


const state = reactive({
  list: [],
  count: 0,
  listLoading: true,
  listQuery: {
    page: 1,
    size: 20,
    name: "",
    collectId: "all",
    typeId: "all",
  },

  allCollect: [],
  allTypes: [],

  dialogLoading: false,
  dialogFormVisible: false,
  lines: [],
  episodes:[],
  
  selectLine: "",
  selectEpisode: "",
  showEpisodes: [],
  showVideoUrl: "",
  showVideoName: "",
  showPlayer: "",
})

//导出属性到页面中使用
const { list, listLoading, listQuery, count, allCollect, allTypes, lines, dialogLoading, dialogFormVisible } = toRefs(state)
const { selectLine, selectEpisode, showEpisodes, showVideoUrl, showVideoName, showPlayer } = toRefs(state)

onBeforeMount(() => {
  state.allTypes = []
  state.allTypes.push({
    id:"all",
    name: "全部",
  })
  getAllCollectSite().then(res => {
    state.allCollect = []
    for(var i=0;i<res.data.length;i++) {
      var v = res.data[i]
      state.allCollect.push(v)
      if(i == 0) {
        state.listQuery.siteId = v.id
      }
    }
    
    changeCollect()
    // fetchData()
  }).catch((e) => {
    ElMessage.error(e.message)
    state.listLoading = false
  }) 
})

const changeCollect = () => {
  state.allTypes = []
  state.allTypes.push({
    id:"all",
    name: "全部",
  })
  getAllCollectType(state.listQuery.siteId).then(res => {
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
  if(state.listQuery.typeId == 'all') {
    filterData()
  }
  state.listQuery.typeId = 'all'
}

const filterData = () => {
  state.listQuery.page = 1
  fetchData()
}

const fetchData = () => {
  if(state.listQuery.siteId == "") return;

  var req = {
    page: state.listQuery.page,
    size: state.listQuery.size,
    name: state.listQuery.name,
    siteId: state.listQuery.siteId,
    typeId: state.listQuery.typeId,
  }

  state.listLoading = true
  getCollectVodList(req).then((response) => {
    var data = response.data
     for(var i=0;i<data.data.length;i++) {
      var v = data.data[i]
      if(v.vodBlurb.length > 40) {
        v.shortMsg = v.vodBlurb.substr(0, 40)
      } else {
        v.shortMsg = v.vodBlurb
      }
    }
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
  getCollectVodEpisode({
    siteId: row.siteId,
    vodId: row.id,
  }).then(res => {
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

const layoutHeight = ' - 100px '
const filterHeight = ' - 50px '
const pageHeight = ' - 50px'
const paddingHeight = ' - 20px'

var tableHeightCalc = '100vh' + layoutHeight + filterHeight + pageHeight + paddingHeight
const tableHeight = ref('calc(' + tableHeightCalc + ')')
</script>

<style scoped lang="scss"></style>
