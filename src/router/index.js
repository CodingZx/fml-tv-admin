import { createRouter, createWebHashHistory } from 'vue-router'
import Layout from '@/layout'

export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue'),
      },
    ],
  },
  {
    path: '/login',
    component: () => import('@/views/login/index.vue'),
    hidden: true,
  },
  {
    path: '/404',
    component: () => import('@/views/error-page/404.vue'),
    hidden: true,
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401.vue'),
    hidden: true,
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    hidden: true,
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', elSvgIcon: 'Fold' },
      },
    ],
  },
  {
    path: '/tv',
    component: Layout,
    redirect: '/tv/group/list',
    meta: { title: '视频管理', elSvgIcon: 'VideoCamera' },
    alwaysShow: true,
    children: [
      {
        path: '/tv/group/list',
        name: 'tvGroupList',
        component: () => import('@/views/collection/tv-group.vue'),
        meta: { title: '类型分组', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/tv/type/list',
        name: 'tvTypeList',
        component: () => import('@/views/collection/tv-type.vue'),
        meta: { title: '视频类型', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/tv/vod/list',
        name: 'tvVodList',
        component: () => import('@/views/collection/tv-vod.vue'),
        meta: { title: '视频管理', cachePage: true, elSvgIcon: '' },
      },
    ],
  },
  {
    path: '/collect',
    component: Layout,
    redirect: '/collect/site/list',
    meta: { title: '采集管理', elSvgIcon: 'Collection' },
    alwaysShow: true,
    children: [
      {
        path: '/collect/site/list',
        name: 'collectSiteList',
        component: () => import('@/views/collection/collect-site.vue'),
        meta: { title: '站点管理', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/collect/type/list',
        name: 'collectTypeList',
        component: () => import('@/views/collection/collect-type.vue'),
        meta: { title: '采集分类', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/collect/vod/list',
        name: 'collectVodList',
        component: () => import('@/views/collection/collect-vod.vue'),
        meta: { title: '采集视频', cachePage: true, elSvgIcon: '' },
      },
    ],
  },
  {
    path: '/sys',
    component: Layout,
    redirect: '/sys/account/list',
    meta: { title: '系统管理', elSvgIcon: 'Lock' },
    alwaysShow: true,
    children: [
      {
        path: '/sys/account/list',
        name: 'sysAccountList',
        component: () => import('@/views/system/account.vue'),
        meta: { title: '账号列表', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/sys/oper-log/list',
        name: 'sysOperLogList',
        component: () => import('@/views/system/oper-log.vue'),
        meta: { title: '操作日志', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/sys/login-log/list',
        name: 'sysLoginLogList',
        component: () => import('@/views/system/login-log.vue'),
        meta: { title: '登录日志', cachePage: true, elSvgIcon: '' },
      },
      {
        path: '/sys/queue-msg/list',
        name: 'sysQueueMsgList',
        component: () => import('@/views/system/queue-msg.vue'),
        meta: { title: '队列消息', elSvgIcon: '' },
      },
      {
        path: '/sys/config',
        name: 'sysConfig',
        component: () => import('@/views/system/config.vue'),
        meta: { title: '系统配置', elSvgIcon: '' },
      },
    ],
  },
]
/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
  // systems

  // 404 page must be placed at the end !!!
  // using pathMatch install of "*" in vue-router 4.0
  { path: '/:pathMatch(.*)', redirect: '/404', hidden: true },
]

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: constantRoutes,
})

export default router
