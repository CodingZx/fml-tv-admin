<template>
  <ElSvgItem v-if="meta.elSvgIcon != ''" :elSvgName='meta.elSvgIcon' />
</template>

<script setup>
import ElSvgItem from './ElSvgItem.vue'
const props = defineProps({
  meta: {
    type: Object,
    default: null
  },
})
let { meta } = props
</script>

