<template>
  <div class="player-wrapper">
    <div ref="artPlayer" style="width: 100%; height: 100%"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Artplayer from 'artplayer'
import Hls from 'hls.js'
import { ElMessage } from 'element-plus'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  title: String,
})

// 监听 src 变化
watch(
  () => props.src,
  (newSrc) => {
    if (newSrc && player) {
      player.switchUrl(newSrc)
    }
  },
  { immediate: false }
)

const artPlayer = ref(null)
let player = null
let hls = null

onMounted(() => {
  initPlayer()
})

onUnmounted(() => {
  destroyPlayer()
})

const initPlayer = () => {
  try {
    player = new Artplayer({
      container: artPlayer.value,
      url: props.src,
      title: props.title || '视频播放器',
      volume: 1,
      isLive: false,
      hotkey: true,
      customType: {
        m3u8: function playM3u8(video, url, art) {
          if (Hls.isSupported()) {
            if (art.hls)
              art.hls.destroy()
            const hls = new Hls()
            hls.loadSource(url)
            hls.attachMedia(video)
            art.hls = hls
            art.on('destroy', () => hls.destroy())
          }
          else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = url
          }
          else {
            art.notice.show = 'Unsupported playback format: m3u8'
          }
        },
      },
      plugins: [
        // 可以添加其他插件
      ]
    })

    // 监听事件
    player.on('error', (error) => {
      ElMessage.error(`播放错误: ${error.message}`)
    })

    player.on('play', () => {
      console.log('开始播放')
    })

    player.on('pause', () => {
      console.log('暂停播放')
    })
  } catch (error) {
    ElMessage.error('播放器初始化失败: ' + error.message)
  }
}


const destroyPlayer = () => {
  if (hls) {
    hls.destroy()
  }
  if (player) {
    player.destroy()
  }
}
</script>

<style scoped>
.player-wrapper {
  width: 100%;
  height: 100%;
  background-color: #000;
}
</style>
