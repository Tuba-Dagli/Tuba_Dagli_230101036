<script setup lang="ts">
// Organism: yardım merkezi ("Bilgi tabanı") ve sözleşme sayfalarının ortak iskeleti.
// Hedef sitedeki gibi: üstte konum yolu, solda bölüm menüsü, sağda başlık ve içerik.
import type { NavGroup } from '~/types'

const props = withDefaults(defineProps<{ group: 'yardim' | 'sozlesme'; title: string; lead?: string }>(), { lead: '' })

const route = useRoute()
const nav = computed<NavGroup[]>(() => (props.group === 'yardim' ? HELP_NAV : LEGAL_NAV))
const root = computed(() =>
  props.group === 'yardim' ? { label: 'Bilgi tabanı', to: '/sss' } : { label: 'Kullanıcı Sözleşmeleri', to: '/kvkk-aydinlatma' }
)
const crumbs = computed(() => [root.value, { label: props.title }])
const isActive = (to?: string): boolean => Boolean(to) && route.path === to
// Alt bağlantıları olan başlık, kendisi ya da alt sayfalarından biri açıkken genişler
const isExpanded = (group: NavGroup): boolean =>
  isActive(group.to) || group.children.some((child) => child.to.split('#')[0] === route.path)
</script>

<template>
  <div class="info">
    <Breadcrumb :items="crumbs" class="info__crumbs" />
    <div class="info__grid">
      <nav class="info__nav" :aria-label="root.label">
        <p class="info__nav-title">{{ root.label }}</p>
        <ul>
          <li v-for="item in nav" :key="item.label">
            <NuxtLink :to="item.to ?? '#'" class="info__link" :class="{ 'is-active': isActive(item.to) }">
              {{ item.label }}
              <AppIcon v-if="item.children.length" :name="isExpanded(item) ? 'chevron-up' : 'chevron-down'" :size="14" />
            </NuxtLink>
            <ul v-if="item.children.length && isExpanded(item)" class="info__sub">
              <li v-for="child in item.children" :key="child.to">
                <NuxtLink :to="child.to" class="info__link" :class="{ 'is-active': isActive(child.to) }">{{ child.label }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
      <article class="info__main">
        <AppHeading :level="1" variant="page" class="info__title">{{ title }}</AppHeading>
        <p v-if="lead" class="info__lead">{{ lead }}</p>
        <slot />
      </article>
    </div>
  </div>
</template>

<style scoped>
.info {
  padding: 16px var(--page-pad) 64px;
}

.info__crumbs {
  margin-bottom: 24px;
}

.info__grid {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 48px;
  align-items: start;
}

.info__nav {
  position: sticky;
  top: calc(var(--header-offset, var(--header-h)) + 16px);
  font-size: 14px;
}

.info__nav ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.info__nav-title {
  margin-bottom: 12px;
  font-weight: 600;
}

.info__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 0;
  color: var(--c-text);
  text-decoration: none;
}

.info__link:hover,
.info__link.is-active {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.info__link.is-active {
  font-weight: 600;
}

.info__sub {
  padding-left: 10px !important;
  font-size: 13px;
}

.info__main {
  max-width: 900px;
}

.info__title {
  margin-bottom: 12px;
}

.info__lead {
  margin-bottom: 24px;
  color: var(--c-muted-2);
  font-size: 15px;
  line-height: 22px;
}

@media (max-width: 1023px) {
  .info__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .info__nav {
    position: static;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--c-line);
  }

  .info__nav > ul {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }

  .info__sub {
    display: none;
  }
}
</style>
