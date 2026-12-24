<script setup lang="ts">
// Atom: çizgi tabanlı SVG simge seti (başka bileşene bağımlı değildir)
import type { IconName } from '~/types'

const props = withDefaults(defineProps<{ name: IconName; size?: number; label?: string }>(), { size: 24, label: '' })

const PATHS: Record<IconName, string> = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M16.5 16.5L21 21',
  user: 'M12 3a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4z M5.5 21v-6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6',
  heart: 'M12 20s-7-4.5-9-9c-1.3-3 .8-6.5 4.3-6.5 2 0 3.6 1.2 4.7 2.8 1.1-1.6 2.7-2.8 4.7-2.8 3.5 0 5.6 3.5 4.3 6.5-2 4.5-9 9-9 9z',
  'heart-filled': 'M12 20s-7-4.5-9-9c-1.3-3 .8-6.5 4.3-6.5 2 0 3.6 1.2 4.7 2.8 1.1-1.6 2.7-2.8 4.7-2.8 3.5 0 5.6 3.5 4.3 6.5-2 4.5-9 9-9 9z',
  bag: 'M5 8h14l-1 12H6L5 8z M9 8V7a3 3 0 0 1 6 0v1',
  close: 'M6 6l12 12M18 6L6 18',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M6 15l6-6 6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  filter: 'M3 6h10 M17 6h4 M13 3.5v5 M3 12h4 M11 12h10 M11 9.5v5 M3 18h10 M17 18h4 M13 15.5v5',
  check: 'M5 12l5 5 9-10',
  truck: 'M2 6h12v10H2z M14 10h4l3 3v3h-7 M6 19a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3z M17 19a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3z',
  return: 'M9 14L4 9l5-5 M4 9h11a5 5 0 0 1 0 10h-3',
  store: 'M4 10h16v10H4z M3 10l2-6h14l2 6 M9 20v-5h6v5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  trash: 'M5 7h14 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3',
  edit: 'M4 20h4L19 9l-4-4L4 16v4z',
  pin: 'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z M12 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 11v5 M12 7.5v.5',
  'clipboard-plus': 'M9 4H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3h-2 M9 2h6v4H9z M12 11v6 M9 14h6',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v2.5 M12 19.5V22 M2 12h2.5 M19.5 12H22 M4.9 4.9l1.8 1.8 M17.3 17.3l1.8 1.8 M4.9 19.1l1.8-1.8 M17.3 6.7l1.8-1.8',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  'arrow-right': 'M5 12h14 M13 6l6 6-6 6',
  lock: 'M5 11h14v9H5z M8 11V8a4 4 0 0 1 8 0v3',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
  'eye-off': 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M4 4l16 16',
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7v5l3 2',
  camera: 'M4 7h16v12H4z M9 7l1.5-2h3L15 7 M12 10a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
  play: 'M3 6h18v12H3z M10 9l5 3-5 3z',
  chat: 'M4 5h16v11H9l-5 4z',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1 M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  gift: 'M4 10h16v10H4z M3 7h18v3H3z M12 7v13 M12 7c-2-4-6-3-5 0 M12 7c2-4 6-3 5 0',
  logout: 'M14 4h5v16h-5 M10 8l-4 4 4 4 M6 12h10',
  package: 'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10',
  cart: 'M2.5 4h2.2l2.4 10.6a1.2 1.2 0 0 0 1.2.9h9.1a1.2 1.2 0 0 0 1.2-.9l1.9-7.1H5.5 M9 18.5a1 1 0 1 0 0 2a1 1 0 1 0 0-2z M17 18.5a1 1 0 1 0 0 2a1 1 0 1 0 0-2z',
  phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
  facebook: 'M14 21v-8h3l.5-3.5H14V7.5c0-1 .4-1.7 1.8-1.7H18V2.6c-.4 0-1.6-.2-2.9-.2-2.9 0-4.6 1.7-4.6 4.8v2.3H7.5V13h3v8z',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z M17.2 6.6v.1',
  x: 'M4 4l6.6 8.8L4.3 20 M19.7 4l-6.3 7.2L20 20h-4.2L4 4h4.2l11.5 16',
  youtube: 'M3 8.2c0-1.8 1.3-3.2 3-3.3C8 4.8 10 4.7 12 4.7s4 .1 6 .2c1.7.1 3 1.5 3 3.3v7.6c0 1.8-1.3 3.2-3 3.3-2 .1-4 .2-6 .2s-4-.1-6-.2c-1.7-.1-3-1.5-3-3.3z M10 9l5 3-5 3z'
}

// Marka simgeleri (Facebook, YouTube) dolu çizilir
const filled = computed(() => ['heart-filled', 'star', 'facebook', 'youtube'].includes(props.name))
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label || undefined"
    :role="label ? 'img' : undefined"
  >
    <path
      :d="PATHS[name]"
      :fill="filled ? 'currentColor' : 'none'"
      fill-rule="evenodd"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.icon {
  flex: none;
}
</style>
