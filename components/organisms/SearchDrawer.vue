<script setup lang="ts">
// Organism: arama paneli — yazdıkça öneriler (gecikmeli istek), popüler aramalar, arama sayfasına geçiş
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

const POPULAR = ['Ledge Low', 'kareli', 'Ramp Hi', 'sırt çantası', 'bere', 'platform']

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
  if (!value) return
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
  <BaseDrawer :open="open" title="Ara" width="480px" @close="ui.closeDrawer()">
    <div class="search">
      <SearchBar ref="searchBar" v-model="query" :loading="loading" @submit="submit" />

      <section v-if="query.trim().length < 2" class="search__block">
        <h3 class="search__title">Popüler aramalar</h3>
        <ul class="search__chips">
          <li v-for="term in POPULAR" :key="term">
            <button type="button" class="search__chip" @click="submit(term)">{{ term }}</button>
          </li>
        </ul>
      </section>

      <p v-else-if="failed" class="search__info">Öneriler yüklenemedi. Aramak için Enter'a basabilirsin.</p>
      <div v-else-if="loading && !suggestions.length" class="search__info"><AppSpinner :size="22" /></div>
      <p v-else-if="!suggestions.length" class="search__info">"{{ query }}" için öneri bulunamadı. Enter ile tüm sonuçları ara.</p>

      <template v-else>
        <section v-if="links.length" class="search__block">
          <h3 class="search__title">Kategoriler ve seriler</h3>
          <ul class="search__links">
            <li v-for="item in links" :key="item.to">
              <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
            </li>
          </ul>
        </section>
        <section v-if="products.length" class="search__block">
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
.search {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 0 24px 24px;
}

.search__title {
  margin-bottom: 12px;
  color: var(--c-muted);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.search__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.search__chip {
  padding: 8px 14px;
  background: var(--c-surface-2);
  border: 0;
  border-radius: 20px;
  font-size: 14px;
}

.search__chip:hover {
  background: var(--c-line);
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 12px;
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
</style>
