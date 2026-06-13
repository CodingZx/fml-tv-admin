import request from '@/utils/request'

export function loginReq(data) {
  return request({
    url: '/admin/login',
    method: 'post',
    data: data,
  })
}

export function refreshTokenReq() {
  return request({
    url: '/admin/token/refresh',
    method: 'post',
    refresh: true,
  })
}

export function updatePwdReq(data) {
  return request({
    url: '/admin/update/pwd',
    method: 'post',
    data
  })
}

export function logoutReq() {
  return request({
    url: '/admin/logout',
    method: 'post'
  })
}
