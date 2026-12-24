<script setup lang="ts">
// Organism: site başlığı. Hedef sitedeki gibi solda menü, ortada logo, sağda hesap/arama/sepet.
// Favorilere hesap menüsünden, ana menüden ve ürün kartlarındaki kalp simgesinden ulaşılır.
// Ana sayfada kahraman görselinin üstünde şeffaf durur; kaydırınca beyaza döner.
// Aşağı kaydırırken gizlenir, yukarı kaydırınca geri gelir.
const props = withDefaults(defineProps<{ overlay?: boolean }>(), { overlay: false })

const ui = useUiStore()
const cart = useCartStore()
const auth = useAuthStore()
const route = useRoute()

const scrolled = ref(false)
const hidden = ref(false)
let lastY = 0

function onScroll(): void {
  const y = window.scrollY
  scrolled.value = y > 4
  if (y < 160 || ui.isOverlayOpen) hidden.value = false
  else if (y > lastY + 4) hidden.value = true
  else if (y < lastY - 4) hidden.value = false
  lastY = y
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
// Yapışkan araç çubukları (ör. ürün listesi) başlık gizlenince en üste çıkabilsin
watch(hidden, (value) => {
  document.documentElement.style.setProperty('--header-offset', value ? '0px' : 'var(--header-h)')
})

watch(
  () => route.path,
  () => {
    hidden.value = false
    lastY = 0
  }
)

const solid = computed(() => !props.overlay || scrolled.value)
const cartBadge = computed(() => (cart.count > 99 ? '99+' : String(cart.count)))
const themeLabel = computed(() => (ui.theme === 'dark' ? 'Açık temaya geç' : 'Karanlık temaya geç'))
const accountTo = computed(() => (auth.isLoggedIn ? '/hesabim' : '/giris'))
const accountLabel = computed(() => (auth.isLoggedIn ? `Hesabım (${auth.firstName})` : 'Giriş yap'))
</script>

<template>
  <header class="header" :class="{ 'header--overlay': overlay, 'header--solid': solid, 'header--hidden': hidden }">
    <div class="header__bar">
      <div class="header__left">
        <button
          type="button"
          class="icon-btn"
          aria-label="Menüyü aç"
          aria-haspopup="dialog"
          :aria-expanded="ui.activeDrawer === 'menu'"
          @click="ui.openDrawer('menu')"
        >
          <AppIcon name="menu" />
        </button>
        <button type="button" class="icon-btn header__theme" :aria-label="themeLabel" :title="themeLabel" @click="ui.toggleTheme()">
          <AppIcon :name="ui.theme === 'dark' ? 'sun' : 'moon'" :size="22" />
        </button>
      </div>

      <AppLogo :light="!solid" class="header__logo" />

      <nav class="header__right" aria-label="Kullanıcı menüsü">
        <NuxtLink :to="accountTo" class="icon-btn" :aria-label="accountLabel" :title="accountLabel">
          <AppIcon name="user" />
        </NuxtLink>
        <button type="button" class="icon-btn" aria-label="Ara" @click="ui.openDrawer('search')">
          <AppIcon name="search" />
        </button>
        <button
          type="button"
          class="icon-btn icon-btn--badge"
          :aria-label="cart.count ? `Sepet, ${cart.count} ürün` : 'Sepet, boş'"
          aria-haspopup="dialog"
          @click="ui.openDrawer('cart')"
        >
          <AppIcon name="cart" />
          <span v-if="cart.count" class="header__badge" aria-hidden="true">{{ cartBadge }}</span>
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  color: var(--c-ink);
  background: var(--c-bg);
  transition: background-color 0.3s ease, color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
}

.header--overlay {
  position: fixed;
  right: 0;
  left: 0;
  color: #fff;
  background: transparent;
}

.header--overlay.header--solid {
  color: var(--c-ink);
  background: var(--c-bg);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.08);
}

.header--hidden {
  transform: translateY(-100%);
}

.header__bar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  height: var(--header-h);
  padding: 0 20px;
}

.header__left {
  display: flex;
  justify-self: start;
  gap: 8px;
}

.header__right {
  display: flex;
  justify-self: end;
  align-items: center;
  gap: 12px;
}

.icon-btn {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: inherit;
  background: none;
  border: 0;
  transition: background-color 0.2s ease;
}

.icon-btn :deep(path) {
  stroke-width: 2;
}

.icon-btn:hover {
  background: var(--c-surface-2);
}

.header--overlay:not(.header--solid) .icon-btn :deep(path) {
  stroke-width: 2;
}

.icon-btn:hover {
  background: #2b2b2b;
}

.header__badge {
  position: absolute;
  top: -2px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  color: #fff;
  background: var(--c-black);
  border-radius: 9px;
  font-size: 11px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}

.header--overlay:not(.header--solid) .header__badge {
  color: #000;
  background: #fff;
}

/* Hedef sitede 1280 px altında logo sola geçer; sağda sepet, hesap, arama ve en sonda menü düğmesi bulunur */
@media (max-width: 1279px) {
  .header__bar {
    display: flex;
    gap: 4px;
  }

  .header__logo {
    order: 0;
    margin-right: auto;
  }

  .header__right {
    order: 1;
  }

  .header__left {
    order: 2;
  }

  .header__theme {
    order: -1;
  }

  .header__right .icon-btn--badge {
    order: -1;
  }
}

@media (max-width: 480px) {
  .header__bar {
    padding: 0 10px;
  }

  .header__right {
    gap: 0;
  }
}
</style>
