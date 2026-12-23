<script setup lang="ts">
// Organism: hızlı bakış çekmecesi — ürün kartından açılır, beden seçip sepete ekleme yapılır
import type { ApiResponse, Product } from '~/types'

const ui = useUiStore()
const api = useApi()
const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()

const open = computed(() => ui.activeDrawer === 'quickView')
const product = ref<Product | null>(null)
const loading = ref(false)
const errorMessage = ref('')
const size = ref('')
const sizeError = ref(false)
const imageIndex = ref(0)

async function load(id: string): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  product.value = null
  size.value = ''
  sizeError.value = false
  imageIndex.value = 0
  try {
    product.value = (await api<ApiResponse<Product>>(`/products/${id}`)).data
  } catch (error) {
    errorMessage.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

watch(
  () => [open.value, ui.quickViewId] as const,
  ([isOpen, id]) => {
    if (isOpen && id && id !== product.value?.id) void load(id)
  }
)

function add(): void {
  if (!product.value) return
  if (!size.value) {
    sizeError.value = true
    return
  }
  addToCart(product.value, size.value)
}

watch(size, () => {
  sizeError.value = false
})
</script>

<template>
  <BaseDrawer :open="open" title="Hızlı Bakış" @close="ui.closeDrawer()">
    <div v-if="loading" class="quick__state"><AppSpinner /></div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="ui.quickViewId && load(ui.quickViewId)" />
    <div v-else-if="product" class="quick">
      <div class="quick__gallery">
        <AppImage :src="product.images[imageIndex] ?? ''" :alt="product.name" />
        <div class="quick__thumbs">
          <button
            v-for="(image, index) in product.images"
            :key="image"
            type="button"
            :class="{ 'is-active': index === imageIndex }"
            :aria-label="`Görsel ${index + 1}`"
            @click="imageIndex = index"
          >
            <AppImage :src="image" :alt="''" ratio="1 / 1" />
          </button>
        </div>
      </div>

      <p v-if="product.badge" class="quick__badge"><AppBadge :text="product.badge" /></p>
      <h3 class="quick__name">{{ product.name }}</h3>
      <p class="quick__color">{{ product.color.name }}</p>
      <ProductPrice :price="product.price" :old-price="product.oldPrice" />

      <div class="quick__sizes">
        <label class="quick__label" for="quick-size">Beden</label>
        <SizeSelector id="quick-size" v-model="size" :sizes="product.sizes" :invalid="sizeError" />
        <p v-if="sizeError" class="quick__error" role="alert">Lütfen bir beden seç.</p>
      </div>

      <div class="quick__actions">
        <AppButton block size="lg" @click="add">Sepete Ekle</AppButton>
        <button
          type="button"
          class="quick__fav"
          :aria-pressed="isFavorite(product.id)"
          :aria-label="isFavorite(product.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'"
          @click="toggleFavorite(product.id, product.name)"
        >
          <AppIcon :name="isFavorite(product.id) ? 'heart-filled' : 'heart'" />
        </button>
      </div>
      <NuxtLink :to="`/urun/${product.slug}`" class="quick__more" @click="ui.closeDrawer()">Ürün detaylarını gör</NuxtLink>
    </div>
  </BaseDrawer>
</template>

<style scoped>
.quick {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 24px 24px;
}

.quick__state {
  display: grid;
  place-items: center;
  min-height: 300px;
}

.quick__thumbs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-top: 6px;
}

.quick__thumbs button {
  padding: 0;
  background: none;
  border: 1px solid transparent;
}

.quick__thumbs button.is-active {
  border-color: var(--c-text);
}

.quick__name {
  font-size: 20px;
  font-weight: 500;
  line-height: 26px;
}

.quick__color {
  color: var(--c-muted);
  font-size: 14px;
}

.quick__label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
}

.quick__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}

.quick__actions {
  display: flex;
  gap: 8px;
}

.quick__fav {
  display: grid;
  flex: none;
  place-items: center;
  width: 50px;
  height: 50px;
  padding: 0;
  background: var(--c-bg);
  border: 0.8px solid var(--c-text);
}

.quick__more {
  align-self: flex-start;
  color: var(--c-text);
  font-size: 14px;
  text-decoration: underline;
}
</style>
