import request from '@/utils/request'

export function getTvGruopList(data) {
  return request({
    url: '/admin/tv/group/list',
    method: 'post',
    data: data,
  })
}

export function saveTvGruop(data) {
  return request({
    url: '/admin/tv/group/save',
    method: 'post',
    data: data,
  })
}

export function deleteTvGruop(data) {
  return request({
    url: '/admin/tv/group/delete',
    method: 'post',
    data: data,
  })
}

// 类型
export function getAllTvType() {
  return request({
    url: '/admin/tv/type/all',
    method: 'post',
  })
}

export function getTvTypeList(data) {
  return request({
    url: '/admin/tv/type/list',
    method: 'post',
    data: data,
  })
}

export function saveTvType(data) {
  return request({
    url: '/admin/tv/type/save',
    method: 'post',
    data: data,
  })
}

export function deleteTvType(data) {
  return request({
    url: '/admin/tv/type/delete',
    method: 'post',
    data: data,
  })
}

// 视频
export function getTvVodList(data) {
  return request({
    url: '/admin/tv/vod/list',
    method: 'post',
    data: data,
  })
}

export function getTvVodEpisode(id) {
  return request({
    url: '/admin/tv/vod/episode',
    method: 'post',
    data: {
      id: id
    },
  })
}

export function updateTvVodStatus(data) {
  return request({
    url: '/admin/tv/vod/status',
    method: 'post',
    data: data,
  })
}



// 采集站点
export function getAllCollectSite() {
  return request({
    url: '/admin/collect/site/all',
    method: 'post',
  })
}

export function getCollectSiteList(data) {
  return request({
    url: '/admin/collect/site/list',
    method: 'post',
    data: data,
  })
}

export function saveCollectSite(data) {
  return request({
    url: '/admin/collect/site/save',
    method: 'post',
    data: data,
  })
}

export function sendCollectFull(data) {
  return request({
    url: '/admin/collect/site/send/full/collect',
    method: 'post',
    data: data,
  })
}

export function sendCollect(data) {
  return request({
    url: '/admin/collect/site/send/collect',
    method: 'post',
    data: data,
  })
}

export function updateCollectSiteStatus(id, status, version) {
  return request({
    url: '/admin/collect/site/update/status',
    method: 'post',
    data: {
      id: id,
      status: status,
      version: version,
    },
  })
}


export function deleteCollectSite(data) {
  return request({
    url: '/admin/collect/site/delete',
    method: 'post',
    data: data,
  })
}

// 采集站点 视频类型
export function getAllCollectType(id) {
  return request({
    url: '/admin/collect/type/all',
    method: 'post',
    data: {
      id: id
    },
  })
}
export function getCollectTypeList(data) {
  return request({
    url: '/admin/collect/type/list',
    method: 'post',
    data: data,
  })
}

export function collectTypeStatus(data) {
  return request({
    url: '/admin/collect/type/status',
    method: 'post',
    data: data,
  })
}

export function collectTypeBind(data) {
  return request({
    url: '/admin/collect/type/bind',
    method: 'post',
    data: data,
  })
}

export function getCollectVodList(data) {
  return request({
    url: '/admin/collect/vod/list',
    method: 'post',
    data: data,
  })
}

export function getCollectVodEpisode(data) {
  return request({
    url: '/admin/collect/vod/episode',
    method: 'post',
    data: data,
  })
}
