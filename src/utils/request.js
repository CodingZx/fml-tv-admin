import axios from 'axios'
import router from '@/router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAccessToken, getRefreshToken } from '@/utils/token'
import { useUserStore } from '@/store/user'


// 全局状态
let isRefreshing = false; // 是否正在刷新Token
let refreshSubscribers = []; // 刷新期间被挂起的请求队列
let pendingRequests = []; // 等待刷新完成的请求队列

function getApiUrl() {
  // 优先使用 Docker 注入的变量
  if (window.__API_BASE_URL__) {
    return window.__API_BASE_URL__;
  }
  // 备用值
  return import.meta.env.VITE_API_HOST || 'http://127.0.0.1:18099';
}

const service = axios.create({
  timeout: 15000,
  baseURL: getApiUrl(),
  headers: {
    "Content-Type": "application/json;charset=utf-8"
  },
})

// 请求拦截
service.interceptors.request.use(
  (request) => {
    if (isRefreshing && !request.refresh) {
      return new Promise((resolve, reject) => {
        pendingRequests.push({ resolve, reject, request });
      })
    }
    return buildSign(request)
  },
  (err) => {
    Promise.reject(err)
  }
)

// 响应拦截
service.interceptors.response.use(
  (res) => {
    // 如果是下载文件直接返回
    if (res.request.responseType == 'blob') {
      return res.data // 下载文件
    }
    const { message, code } = res.data

    if (code == 200) {
      return res.data
    } else if(code == 999){
      const originalRequest = res.config;
      // Token失效
      if (!originalRequest._isRetry && !originalRequest.refresh) {
        // 如果正在刷新，将原请求加入队列等待
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            refreshSubscribers.push({ resolve, reject, config: originalRequest });
          });
        }

        // 标记刷新状态并执行Token刷新
        originalRequest._isRetry = true;
        isRefreshing = true;

        return new Promise((resolve, reject) => {
          const userStore = useUserStore()
          userStore.refreshToken().then(() => {
            // 处理所有等待中的请求
            processWaitingRequests();

            // 重试原请求
            resolve(service(originalRequest));
          }).catch((refreshError) => {
              // 清空队列并重置状态
              pendingRequests = [];
              refreshSubscribers = [];
              isRefreshing = false;
              ElMessageBox.alert('登录失效, 请重新登录', '提示', {
                confirmButtonText: 'OK',
                callback: (action) => {
                  const userStore = useUserStore()
                  userStore.resetState().then(() => {
                    router.push({ path: '/login' })
                  })
                },
              });
              return;
            });
        });
      }
    } else {
      console.log("resp => ", res.data)
      return Promise.reject({
        code: code,
        message: message,
      })
    }
  },
  (error) => {
    console.log(error)
    return Promise.reject({
      message: error.message
    })
  }
)

// 处理等待中的请求
function processWaitingRequests(error = null) {
  // 处理刷新期间被挂起的请求（pendingRequests）
  pendingRequests.forEach((item) => {
    if (error) {
      item.reject(error);
    } else {
      item.resolve(item.config);
    }
  });

  // 处理401后加入的请求（refreshSubscribers）
  refreshSubscribers.forEach((item) => {
    if (error) {
      item.reject(error);
    } else {
      // 使用新Token更新配置并重试
      service(item.config).then(item.resolve).catch(item.reject);
    }
  });

  // 清空队列并重置状态
  pendingRequests = [];
  refreshSubscribers = [];
  isRefreshing = false;
}

// 签名
function buildSign(request) {
  var extraHeaders = request.extraHeaders
  for (var prop in extraHeaders) {
    request.headers[prop] = extraHeaders[prop]
  }

  // token setting
  var userToken = request.refresh ? getRefreshToken() : getAccessToken()
  if (typeof (userToken) != 'undefined' && userToken != null) {
    request.headers['F-Access-Token'] = userToken
  }

  // download file
  if (request.isDownLoadFile) {
    request.responseType = 'blob'
  }

  //Upload file
  if (request.isUploadFile) {
    request.headers['Content-Type'] = 'multipart/form-data'
  } 

  return request
}

export function request({
  baseURL,
  url,
  data,
  method,
  params,
  headers,
  isUploadFile,
  isDownLoadFile,
  timeout,
  refresh,
}) {
  return service({
    baseURL: baseURL ?? import.meta.env.VITE_APP_BASE_URL,
    url: url,
    method: method ?? 'get',
    data: data ?? {},
    params: params ?? {},
    extraHeaders: headers ?? {},
    isUploadFile: isUploadFile ?? false,
    isDownLoadFile: isDownLoadFile ?? false,
    timeout: timeout ?? 15000,
    refresh: refresh ?? false,
  })
}

export default request
