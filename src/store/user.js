import { loginReq, refreshTokenReq, logoutReq } from '@/api/login'
import { setToken, removeToken } from '@/utils/token'
import router, { asyncRoutes } from '@/router'
import { defineStore } from 'pinia'
import { usePermissionStore } from '@/store/permission'
import { useTagsViewStore } from '@/store/tagsView'
import { encryptClient } from '@/utils/serverEncrpty'

const resetRouter = () => {
  const asyncRouterNameArr = asyncRoutes.map((mItem) => mItem.name)
  asyncRouterNameArr.forEach((name) => {
    if (router.hasRoute(name)) {
      router.removeRoute(name)
    }
  })
}

export const useUserStore = defineStore('user', {
  actions: {
    login(data) {
      return new Promise((resolve, reject) => {
        var pwd = data.password
        pwd = encryptClient(pwd)

        loginReq({
          username: data.userName,
          password: pwd
        })
          .then((res) => {
            if (res.code === 200) {
              let data = res.data
              setToken(data.accessToken, data.refreshToken)
              resolve(null)
            } else {
              reject(res)
            }
          })
          .catch((error) => {
            reject(error)
          })
      })
    },
    refreshToken() {
      return new Promise((resolve, reject) => {
        refreshTokenReq()
          .then((res) => {
            if (res.code === 200) {
              let data = res.data
              setToken(data.accessToken, data.refreshToken)
              resolve(null)
            } else {
              reject(null)
            }
          })
          .catch((error) => {
            reject(error)
          })
      })
    },
    // user logout
    logout() {
      return new Promise((resolve, reject) => {
        logoutReq()
          .then(() => {
            this.resetState()
            resolve(null)
          })
          .catch((error) => {
            reject(error)
          })
      })
    },
    resetState() {
      return new Promise((resolve) => {
        removeToken() // must remove  token  first
        resetRouter() // reset the router
        const permissionStore = usePermissionStore()
        permissionStore.M_isGetUserInfo(false)
        const tagsViewStore = useTagsViewStore()
        tagsViewStore.delAllViews()
        resolve(null)
      })
    }
  }
})
