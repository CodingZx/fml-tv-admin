const AccessTokenKey = 'fml-access-token'
const RefreshTokenKey = 'fml-refresh-token'

export function getAccessToken() {
  return localStorage.getItem(AccessTokenKey)
}

export function getRefreshToken() {
  return localStorage.getItem(RefreshTokenKey)
}

export function setToken(access, refresh) {
  localStorage.setItem(AccessTokenKey, access)
  localStorage.setItem(RefreshTokenKey, refresh)
}

export function removeToken() {
  localStorage.removeItem(AccessTokenKey)
  localStorage.removeItem(RefreshTokenKey)
}


export function checkPermissions(permissions) {
  return false
}