import { checkPermissions } from '@/utils/token'

async function checkPermission(el, binding) {
  const { value } = binding
  if (value && value instanceof Array) {
    if (value.length > 0) {
      if (!checkPermissions(value)) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  } else {
    throw new Error(`need roles! Like v-permission="['permissionCode']"`)
  }
}

export default {
  mounted(el, binding) {
    checkPermission(el, binding)
  },
  componentUpdated(el, binding) {
    checkPermission(el, binding)
  }
}
