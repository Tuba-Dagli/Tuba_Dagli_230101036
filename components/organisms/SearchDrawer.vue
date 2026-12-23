<script setup lang="ts">
// Organism: arama paneli (orijinal düzen). Kutu boşken Trend Olanlar etiketleri, üç model kartı ve yardım
// bağlantıları; yazdıkça öneriler (gecikmeli istek); Enter arama sayfasını açar.
import type { ApiResponse, SearchSuggestion } from '~/types'

const ui = useUiStore()
const api = useApi()
const route = useRoute()

const open = computed(() => ui.activeDrawer === 'search')
const query = ref('')
const debounced = useDebounce(query, 250)
const suggestions = ref<SearchSuggestion[]>([])
const loading = ref(false)
const failed = ref(false)
const searchBar = ref<{ focus: () => void } | null>(null)

const isEmpty = computed(() => query.value.trim().length < 2)

let requestId = 0
watch(debounced, async (value) => {
  const text = value.trim()
  failed.value = false
  if (text.length < 2) {
    suggestions.value = []
    return
  }
  const current = ++requestId
  loading.value = true
  try {
    const response = await api<ApiResponse<SearchSuggestion[]>>('/search/suggestions', { q: text })
    if (current === requestId) suggestions.value = response.data
  } catch {
    if (current === requestId) failed.value = true
  } finally {
    if (current === requestId) loading.value = false
  }
})

watch(open, async (value) => {
  if (!value) {
    query.value = ''
    return
  }
  await nextTick()
  searchBar.value?.focus()
})
watch(() => route.fullPath, () => ui.closeDrawer())

function submit(text: string): void {
  const q = text.trim()
  if (!q) return
  ui.closeDrawer()
  navigateTo({ path: '/arama', query: { q } })
}

const products = computed(() => suggestions.value.filter((item) => item.type === 'product'))
const links = computed(() => suggestions.value.filter((item) => item.type !== 'product'))
</script>

<template>
  <BaseDrawer :open="open" label="Arama" width="760px" @close="ui.closeDrawer()">
    <div class="search-panel">
      <div class="search__top">
        <SearchBar ref="searchBar" v-model="query" class="search__bar" variant="box" placeholder="Ara" :loading="loading" @submit="submit" />
        <button type="button" class="search__close" aria-label="Aramayı kapat" @click="ui.closeDrawer()"><AppIcon name="close" :size="24" /></button>
      </div>

      <div v-if="isEmpty">
        <h3 class="search__title">Trend Olanlar</h3>
        <ul class="search__chips">
          <li v-for="trend in SEARCH_TRENDS" :key="trend.to">
            <NuxtLink :to="trend.to" class="search__chip" @click="ui.closeDrawer()">{{ trend.label }}</NuxtLink>
          </li>
        </ul>

        <ul class="search__cards">
          <li v-for="card in SEARCH_CARDS" :key="card.to">
            <NuxtLink :to="card.to" class="search__card" @click="ui.closeDrawer()">
              <AppImage :src="card.image" alt="" ratio="2 / 3" />
              <span class="search__card-label">{{ card.label }}</span>
            </NuxtLink>
          </li>
        </ul>

        <h3 class="search__title search__title--help">Sorularınız mı var? Biz Hallederiz.</h3>
        <ul class="search__help">
          <li v-for="link in SEARCH_HELP_LINKS" :key="link.to">
            <NuxtLink :to="link.to" @click="ui.closeDrawer()">{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </div>

      <p v-else-if="failed" class="search__info">Öneriler yüklenemedi. Aramak için Enter'a basabilirsin.</p>
      <div v-else-if="loading && !suggestions.length" class="search__info"><AppSpinner :size="22" /></div>
      <p v-else-if="!suggestions.length" class="search__info">"{{ query }}" için öneri bulunamadı. Enter ile tüm sonuçları ara.</p>

      <template v-else>
        <section v-if="links.length">
          <h3 class="search__title">Kategoriler ve seriler</h3>
          <ul class="search__links">
            <li v-for="item in links" :key="item.to">
              <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
            </li>
          </ul>
        </section>
        <section v-if="products.length">
          <h3 class="search__title">Ürünler</h3>
          <ul class="search__products">
            <li v-for="item in products" :key="item.to">
              <NuxtLink :to="item.to" class="search__product">
                <AppImage :src="item.image ?? ''" :alt="item.label" ratio="1 / 1" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </section>
        <AppButton variant="outline" block @click="submit(query)">"{{ query }}" için tüm sonuçlar</AppButton>
      </template>
    </div>
  </BaseDrawer>
</template>

<style scoped>
.search-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 16px 24px;
}

/* Kutu ve kapatma düğmesi kaydırırken üstte kalır */
.search__top {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 24px;
  background: var(--c-bg);
}

.search__bar {
  flex: 1;
  min-width: 0;
}

.search__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--c-text);
  background: none;
  border: 0;
}

.search__title {
  margin-bottom: 16px;
  color: var(--c-muted);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}

.search__title--help {
  margin-top: 24px;
}

.search__chips,
.search__cards,
.search__help {
  margin: 0;
  padding: 0;
  list-style: none;
}

.search__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.search__chip {
  display: block;
  padding: 0 16px;
  color: var(--c-text);
  background: var(--c-surface-2);
  font-size: 12px;
  line-height: 31px;
  text-decoration: none;
}

.search__chip:hover {
  background: var(--c-line);
}

/* Üç model kartı: altta koyu geçiş üzerinde altı çizili beyaz ad */
.search__cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  margin-top: 24px;
}

.search__card {
  position: relative;
  display: block;
  color: #fff;
}

.search__card::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(33, 33, 33, 0.95), rgba(33, 33, 33, 0.6) 15%, transparent 38%);
  content: '';
}

.search__card-label {
  position: absolute;
  bottom: 32px;
  left: 16px;
  z-index: 1;
  font-size: 16px;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

.search__help a {
  color: var(--c-text);
  font-size: 16px;
  line-height: 20.5px;
  text-decoration: none;
}

.search__help a:hover {
  text-decoration: underline;
}

.search__info {
  display: flex;
  justify-content: center;
  color: var(--c-muted);
  font-size: 14px;
}

.search__links {
  margin: 0;
  padding: 0;
  list-style: none;
}

.search__links a {
  display: block;
  padding: 8px 0;
  color: var(--c-text);
  font-size: 16px;
  text-decoration: none;
}

.search__links a:hover {
  text-decoration: underline;
}

.search__products {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.search__product {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--c-text);
  font-size: 14px;
  text-decoration: none;
}

@media (max-width: 575px) {
  .search__products {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .search__card-label {
    bottom: 16px;
    left: 8px;
    font-size: 13px;
  }
}
</style>
