import request from '@/utils/request'

// Sys Accounts
export function getAccountList(data) {
  return request({
    url: '/admin/sys/account/list',
    method: 'post',
    data: data,
  })
}

export function saveAccount(data) {
  return request({
    url: '/admin/sys/account/save',
    method: 'post',
    data: data,
  })
}

export function deleteAccount(data) {
  return request({
    url: '/admin/sys/account/delete',
    method: 'post',
    data: data,
  })
}

export function updateAccountStatus(data) {
  return request({
    url: '/admin/sys/account/update/status',
    method: 'post',
    data: data,
  })
}

export function resetAccountPwd(data) {
  return request({
    url: '/admin/sys/account/reset/pwd',
    method: 'post',
    data: data,
  })
}

// Sys Oper Logs

export function getOperLogList(data) {
  return request({
    url: '/admin/sys/oper-log/list',
    method: 'post',
    data: data,
  })
}

export function deleteOperLog(id) {
  return request({
    url: '/admin/sys/oper-log/delete',
    method: 'post',
    data: {
      id: id,
    },
  })
}

export function clearOperLog() {
  return request({
    url: '/admin/sys/oper-log/clear',
    method: 'post',
  })
}

export function findOperLogDetail(id) {
  return request({
    url: '/admin/sys/oper-log/detail',
    method: 'post',
    data: {
      id: id,
    },
  })
}

// Sys Login Log
export function getLoginLogList(data) {
  return request({
    url: '/admin/sys/login-log/list',
    method: 'post',
    data: data,
  })
}

export function deleteLoginLog(id) {
  return request({
    url: '/admin/sys/login-log/delete',
    method: 'post',
    data: {
      id: id,
    },
  })
}

export function clearLoginLog() {
  return request({
    url: '/admin/sys/login-log/clear',
    method: 'post',
  })
}

// Sys Message
export function getQueueMsgList(data) {
  return request({
    url: '/admin/sys/queue-msg/list',
    method: 'post',
    data: data,
  })
}

export function deleteQueueError(id) {
  return request({
    url: '/admin/sys/queue-msg/delete',
    method: 'post',
    data: {
      id: id,
    },
  })
}

export function resendMessage(id) {
  return request({
    url: '/admin/sys/queue-msg/resend',
    method: 'post',
    data: {
      id: id,
    },
  })
}


// Sys Config
export function getConfig() {
  return request({
    url: '/admin/sys/config/detail',
    method: 'post',
  })
}

export function saveConfig(data) {
  return request({
    url: '/admin/sys/config/save',
    method: 'post',
    data: data,
  })
}
