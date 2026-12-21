<script setup lang="ts">
// Organism: soldan açılan ana menü (sekmeler: Öne Çıkanlar / Kadın / Erkek / Çocuk; alt menüler)
import type { NavGroup } from '~/types'

const ui = useUiStore()
const auth = useAuthStore()
const route = useRoute()

const tabs = MENU_TABS
const activeTab = ref(tabs[0]?.key ?? '')
const submenu = ref<NavGroup | null>(null)
const open = computed(() => ui.activeDrawer === 'menu')
const groups = computed(() => tabs.find((tab) => tab.key === activeTab.value)?.groups ?? [])
const footerLinks = computed(() =>
  MENU_FOOTER_LINKS.map((link) => (link.to === '/hesabim' && !auth.isLoggedIn ? { label: 'Giriş Yap / Üye Ol', to: '/giris' } : link))
)

function selectTab(key: string): void {
  activeTab.value = key
  submenu.value = null
}

function close(): void {
  ui.closeDrawer()
}

watch(open, (value) => {
  if (!value) submenu.value = null
})
// Bir bağlantıya tıklanınca sayfa değişir ve menü kapanır
watch(() => route.fullPath, close)

const onKey = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && open.value) close()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="fade">
    <div v-if="open" class="menu-backdrop" aria-hidden="true" @click="close"></div>
  </Transition>
  <Transition name="drawer-left">
    <aside v-if="open" class="menu" role="dialog" aria-modal="true" aria-label="Ana menü">
      <div v-if="!submenu" class="menu__tabs" role="tablist" aria-label="Menü bölümleri">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="menu__tab"
          :class="{ 'is-active': tab.key === activeTab }"
          :aria-selected="tab.key === activeTab"
          @click="selectTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div v-else class="menu__subhead">
        <button type="button" class="menu__back" @click="submenu = null">
          <AppIcon name="chevron-left" :size="18" />
          <span>{{ submenu.label }}</span>
        </button>
      </div>

      <div class="menu__body" role="tabpanel">
        <ul v-if="!submenu" class="menu__list">
          <li v-for="group in groups" :key="group.label">
            <button v-if="group.children.length" type="button" class="menu__item menu__item--parent" @click="submenu = group">
              <span class="menu__label">{{ group.label }}</span>
              <AppIcon name="chevron-right" :size="20" />
            </button>
            <NuxtLink v-else :to="group.to ?? '/'" class="menu__item">
              <span class="menu__label">{{ group.label }}</span>
            </NuxtLink>
          </li>
        </ul>
        <ul v-else class="menu__list">
          <li v-if="submenu.to">
            <NuxtLink :to="submenu.to" class="menu__item"><span class="menu__label">Tümünü Gör</span></NuxtLink>
          </li>
          <li v-for="child in submenu.children" :key="child.to">
            <NuxtLink :to="child.to" class="menu__item"><span class="menu__label">{{ child.label }}</span></NuxtLink>
          </li>
        </ul>
      </div>

      <div class="menu__bottom">
        <ul v-if="!submenu" class="menu__footer">
          <li v-for="link in footerLinks" :key="link.to">
            <NuxtLink :to="link.to" class="menu__footer-link">{{ link.label }}</NuxtLink>
          </li>
        </ul>
        <button type="button" class="menu__close" aria-label="Menüyü kapat" @click="close">
          <AppIcon name="close" />
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-drawer);
  background: rgba(0, 0, 0, 0.3);
}

.menu {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: calc(var(--z-drawer) + 1);
  display: flex;
  flex-direction: column;
  width: min(400px, 90vw);
  color: #fff;
  background: rgba(18, 18, 18, 0.86);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
}

.menu__tabs {
  display: flex;
  flex: none;
  gap: 6px;
  padding: clamp(12px, 4vh, 40px) 24px 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.menu__tab {
  flex: none;
  padding: 2px 5px;
  color: #fff;
  background: transparent;
  border: 0;
  border-radius: 2px;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
}

.menu__tab.is-active {
  color: #000;
  background: #fff;
}

.menu__tab:not(.is-active):hover {
  box-shadow: inset 0 0 0 1px #fff;
}

.menu__subhead {
  flex: none;
  padding: clamp(12px, 4vh, 40px) 24px 0;
}

.menu__back {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 2px 0;
  color: #fff;
  background: none;
  border: 0;
  font-size: 16px;
  font-weight: 600;
}

.menu__body {
  flex: 1 1 auto;
  min-height: 0;
  padding: clamp(8px, 2.4vh, 24px) 24px 0;
  overflow-y: auto;
  scrollbar-width: none;
}

.menu__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 40px;
  padding: 8px 0;
  color: #fff;
  background: none;
  border: 0;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
  text-align: left;
  text-decoration: none;
}

.menu__item:hover {
  opacity: 0.75;
}

.menu__item--parent:hover {
  opacity: 1;
}

.menu__item--parent .menu__label {
  position: relative;
}

.menu__item--parent .menu__label::after {
  content: '';
  position: absolute;
  right: -2px;
  bottom: -6px;
  left: 0;
  height: 1.5px;
  background: #fff;
  transform: rotate(-2.8deg) scaleX(0);
  transform-origin: left center;
  transition: transform 0.25s ease;
}

.menu__item--parent:hover .menu__label::after {
  transform: rotate(-2.8deg) scaleX(1);
}

.menu__bottom {
  display: flex;
  flex: none;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px clamp(14px, 3.8vh, 40px);
}

.menu__footer {
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu__footer-link {
  display: inline-block;
  padding: 6px 0;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}

.menu__footer-link:hover {
  opacity: 0.75;
}

.menu__close {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: #fff;
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 50%;
}
</style>
