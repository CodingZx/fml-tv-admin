<template>
  <div class="app-container scroll-y">
    <el-form v-loading="editLoading" :model="temp" label-width="150px" class="interfaceForm">
      <el-form-item label="JS扩展:">
        <el-switch v-model="temp.jsEnable" class="ml-2" style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949" />
      </el-form-item>

      <el-form-item label="JS扩展KEY:">
        <el-input v-model="temp.jsKey" autocomplete="off" style="width: 50%" />
      </el-form-item>
      <el-form-item label="JS扩展Label:">
        <el-input v-model="temp.jsLabel" autocomplete="off" style="width: 50%" />
      </el-form-item>
      <el-form-item label="JS扩展Cover:">
        <el-input v-model="temp.jsCover" autocomplete="off" style="width: 50%" />
      </el-form-item>
      <el-form-item label="JS扩展VersionName:">
        <el-input v-model="temp.jsVersionName" autocomplete="off" style="width: 50%" />
      </el-form-item>

      <el-form-item label="JS扩展VersionCode:">
        <el-input v-model="temp.jsVersionCode" autocomplete="off" style="width: 50%" />
      </el-form-item>

      <el-form-item label="JS扩展LibVersion:">
        <el-input v-model="temp.jsLibVer" autocomplete="off" style="width: 50%" />
      </el-form-item>

      <el-form-item label="接口请求地址:">
        <el-input v-model="temp.requestUrl" autocomplete="off" style="width: 50%" />
      </el-form-item>

      <el-form-item label="接口请求Token:">
        <el-input v-model="temp.requestToken" autocomplete="off" style="width: 50%" />
      </el-form-item>

      <el-form-item label=" ">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </el-form-item>

    </el-form>

  </div>
</template>

<script setup name="sysConfig">
import { ElMessage, } from 'element-plus'
import { getConfig, saveConfig } from '@/api/systems'


const state = reactive({
  editLoading: false,
  temp: {},

})
//导出属性到页面中使用
const { temp, editLoading } = toRefs(state)


onMounted(() => {
  initData()
})


const initData = () => {
  state.editLoading = true
  getConfig().then(resp => {
    state.temp = resp.data
    state.editLoading = false
  }).catch((e) => {
    ElMessage.error(e.message)
    state.editLoading = false
  }) 
}

const handleSave = () => {
  state.editLoading = true
  var req = Object.assign({}, state.temp)
  saveConfig(req).then((response) => {
    state.editLoading = false
    state.dialogFormVisible = false
    ElMessage({
      message: '保存成功',
      type: 'success',
    })
  }).catch((e) => {
    ElMessage.error(e.message)
    state.editLoading = false
  }) 
}

</script>
