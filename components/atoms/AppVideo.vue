<script setup lang="ts">
// Atom: sessiz arka plan videosu. Video yüklenene kadar (veya yüklenemezse) poster görseli görünür.
// - playing: oynatma durumu dışarıdan yönetilir (slayt, duraklat düğmesi).
// - lazy: video ancak ekrana yaklaşınca indirilir; ekrandan çıkınca durur.
// - "Hareketi azalt" tercihi açık olan kullanıcılarda video otomatik başlamaz.
// Olaylar: state (oynuyor mu), progress (0..1), ended (loop kapalıyken video bitince)
const props = withDefaults(
  defineProps<{ src: string; poster?: string; label?: string; playing?: boolean; lazy?: boolean; loop?: boolean; priority?: boolean }>(),
  {
    poster: '',
    label: '',
    playing: true,
    lazy: false,
    loop: true,
    // priority: kapak görseli sayfanın ilk ekranındaysa önce indirilir
    priority: false
  }
)
const emit = defineEmits<{ state: [playing: boolean]; progress: [value: number]; ended: [] }>()

const el = ref<HTMLVideoElement | null>(null)
const failed = ref(false)
const visible = ref(!props.lazy)
// lazy videolar ancak ekranda görünür ve oynatılması istendiğinde indirilir (slayttaki diğer videolar beklemede kalır)
const armed = ref(!props.lazy)
let reducedMotion = false
let observer: IntersectionObserver | undefined

function sync(): void {
  if (props.playing && visible.value) armed.value = true
  const video = el.value
  if (!video || failed.value) return
  if (props.playing && visible.value && !reducedMotion) {
    // Tarayıcılar yalnızca sessiz videoların kendiliğinden oynamasına izin verir
    video.muted = true
    video.play().catch(() => undefined)
  } else {
    video.pause()
  }
}

function onTime(): void {
  const video = el.value
  if (video?.duration) emit('progress', video.currentTime / video.duration)
}

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (props.lazy && el.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        visible.value = entries.some((entry) => entry.isIntersecting)
        sync()
      },
      { rootMargin: '200px' }
    )
    observer.observe(el.value)
  } else {
    visible.value = true
  }
  sync()
})
onBeforeUnmount(() => observer?.disconnect())
watch(
  () => [props.playing, props.src],
  () => {
    failed.value = false
    nextTick(sync)
  }
)
</script>

<template>
  <div class="video" :aria-label="label || undefined" :role="label ? 'img' : undefined">
    <img v-if="poster" class="video__poster" :src="poster" alt="" :fetchpriority="priority ? 'high' : undefined" aria-hidden="true" />
    <video
      v-show="!failed"
      ref="el"
      class="video__el"
      :src="armed ? src : undefined"
      :poster="poster || undefined"
      muted
      :loop="loop"
      playsinline
      preload="metadata"
      aria-hidden="true"
      @canplay="sync"
      @play="emit('state', true)"
      @pause="emit('state', false)"
      @timeupdate="onTime"
      @ended="emit('ended')"
      @error="failed = true"
    ></video>
  </div>
</template>

<style scoped>
.video {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #1b1b1b;
}

.video__poster,
.video__el {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
