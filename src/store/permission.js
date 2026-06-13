import { defineStore } from 'pinia'
import Layout from '@/layout'
import { asyncRoutes, constantRoutes } from '@/router'

export function filterAsyncRoutes(asyncRoutes) {
  const accessedRouters = []
  if (typeof menus == 'undefined' || menus == null || menus.length == 0) return accessedRouters

  return accessedRouters
}

export const usePermissionStore = defineStore('permission', {
  /***
   *类似于组件的 data数据的 ,用来存储全局状态的
   * 1、必须是箭头函数
   */
  state: () => {
    return {
      isGetUserInfo: false, // get userInfo
      routes: [], //将过滤后的异步路由和静态路由集合
      addRoutes: [], //过滤后的异步路由
      permission: [], // 权限
      lock: false,
    }
  },

  /***
   *封装处理数据的函数（业务逻辑)：修改数据
   */
  actions: {
    M_routes(routes) {
      this.$patch((state) => {
        state.addRoutes = routes
        state.routes = constantRoutes.concat(routes)
      })
    },
    M_isGetUserInfo(data) {
      this.$patch((state) => {
        state.isGetUserInfo = data
      })
    },
    generateRoutes() {
      return new Promise(async (resolve) => {
        let accessedRoutes = await filterAsyncRoutes(asyncRoutes)
        resolve(accessedRoutes)
      })
    },
    sleep(ms) {
      const start = Date.now()
      while (Date.now() - start < ms) {
        // 空循环阻塞主线程
      }
    },
  },
})
