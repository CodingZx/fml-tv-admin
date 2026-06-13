<!--suppress ALL -->
<template>
  <div class="login-container columnCC">

    <div class="login-form-block">
      <el-form ref="refloginForm" class="login-form" :model="formInline">
        <div class="title-container">
          <h3 class="title text-center">{{ title }}</h3>
        </div>
        <el-form-item prop="userName">
          <div class="rowSC flex-1">
            <span class="svg-container">
              <svg-icon icon-class="user" />
            </span>
            <el-input v-model="formInline.userName" placeholder="用户名" />
            <!--占位-->
            <!-- <div class="show-pwd" /> -->
          </div>
        </el-form-item>
        <!--<el-form-item prop="password" :rules="formRules.passwordValid">-->
        <el-form-item prop="password" style="margin-top: 30px;">
          <div class="rowSC flex-1">
            <span class="svg-container">
              <svg-icon icon-class="password" />
            </span>
            <el-input :key="passwordType" ref="refPassword" v-model="formInline.password" :type="passwordType"
              name="password" placeholder="密码" @keyup.enter="handleLogin" />
            <span class="show-pwd" @click="showPwd">
              <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
            </span>
          </div>
        </el-form-item>
        <div class="tip-message">{{ tipMessage }}</div>
        <el-button :loading="loading" type="primary" class="login-btn" size="default" @click.prevent="handleLogin">
          登录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>

import { getTitle } from '@/utils/getPageTitle'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
//form
let formInline = reactive({
  userName: '',
  password: ''
})
let state = reactive({
  otherQuery: {},
  redirect: undefined,
})

let title = getTitle()

/* listen router change  */
const route = useRoute()
let getOtherQuery = (query) => {
  return Object.keys(query).reduce((acc, cur) => {
    if (cur !== 'redirect') {
      acc[cur] = query[cur]
    }
    return acc
  }, {})
}

watch(
  () => route.query,
  (query) => {
    if (query) {
      state.redirect = query.redirect
      state.otherQuery = getOtherQuery(query)
    }
  },
  { immediate: true }
)

/*
 *  login relative
 * */
let loading = ref(false)
let tipMessage = ref('')

const refloginForm = ref(null)
let handleLogin = () => {
  refloginForm.value.validate((valid) => {
    if (valid) {
      loginReq()
    } else {
      return false
    }
  })
}

//use the auto import from vite.config.js of AutoImport
const router = useRouter()
let loginReq = () => {
  loading.value = true
  const userStore = useUserStore()
  userStore
    .login(formInline)
    .then(() => {
      ElMessage({ message: '登录成功', type: 'success' })
      router.push({ path: state.redirect || '/', query: state.otherQuery })
    })
    .catch((res) => {
      tipMessage.value = res.message
      sleep(30)
        .then(() => {
          loading.value = false
        })
    })
}

const sleep = (time) => {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      clearTimeout(timer)
      resolve(null)
    }, time)
  })
}
/*
 *  password show or hidden
 * */
let passwordType = ref('password')
const refPassword = ref(null)
let showPwd = () => {
  if (passwordType.value === 'password') {
    passwordType.value = ''
  } else {
    passwordType.value = 'password'
  }
  nextTick(() => {
    refPassword.value.focus()
  })
}
</script>

<style lang="scss" scoped>
$bg: rgba(219, 237, 255, 1);
$dark_gray: #889aa4;
$light_gray: #eee;

.login-container {
  height: 100vh;
  width: 100%;
  background-color: #2d3a4b;


  .login-form-block {
    opacity: 1;
    border-radius: 30px;
    background: rgba(255, 255, 255, 0.7);
    border: 2px solid rgba(255, 255, 255, 1);
    padding: 100px;
  }

  .login-form {
    width: 360px;
  }

  .title-container {
    .title {
      font-size: 30px;
      font-weight: 700;
      line-height: 30px;
      color: rgba(0, 0, 0, 1);
      margin: 0px auto 45px auto;
      text-align: center;
      font-weight: bold;
    }
  }
}

.svg-container {
  padding-left: 20px;
  //color: $dark_gray;
  text-align: center;
  width: 30px;
}

//错误提示信息
.tip-message {
  color: #e4393c;
  height: 30px;
  margin-top: -12px;
  font-size: 12px;
}

//登录按钮
.login-btn {
  width: 100%;
  margin-bottom: 30px;
  background: linear-gradient(182.83deg, rgba(75, 123, 248, 1) 0%, rgba(57, 145, 255, 1) 100%);
  height: 55px;
  border-radius: 27.5px;
}

.show-pwd {
  width: 50px;
  font-size: 16px;
  color: $dark_gray;
  cursor: pointer;
  text-align: center;
}
</style>

<style lang="scss">
//css 样式重置 增加个前缀避免全局污染
.login-container {
  opacity: 0.79;
  background-image: url('@/assets/login-background.png');
  background-size: cover;
  background-repeat: no-repeat;

  .el-form-item {
    border: 1px solid rgba(219, 237, 255, 1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 27.5px;
  }

  .el-input__wrapper {
    background-color: transparent;
    box-shadow: none !important;

    .is-focus {
      box-shadow: none !important;
    }
  }

  .el-input input {
    background: transparent;
    border: 0px;
    border-radius: 0px;
    padding: 10px 5px 10px 15px;
    height: 55px; //此处调整item的高度
  }

  //hiden the input border
  .el-input__inner {
    box-shadow: none !important;
  }
}
</style>
