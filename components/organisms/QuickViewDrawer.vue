<script setup lang="ts">
// Organism: ürün kartındaki "+" düğmesinin açtığı "Hızlı Görünüm" çekmecesi. Orijinaldeki gibi yalnızca beden listesi
// (her satırda fiyatıyla) ve altta "Sepete Ekle" vardır.
import type { ApiResponse, Product } from '~/types'

const ui = useUiStore()
const api = useApi()
const { addToCart } = useCart()

const open = computed(() => ui.activeDrawer === 'quickView')
const product = ref<Product | null>(null)
const loading = ref(false)
const errorMessage = ref('')
const size = ref('')
const sizeError = ref(false)

async function load(id: string): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  product.value = null
  size.value = ''
  sizeError.value = false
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
  <BaseDrawer :open="open" title="Hızlı Görünüm" @close="ui.closeDrawer()">
    <div v-if="loading" class="quick__state"><AppSpinner /></div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="ui.quickViewId && load(ui.quickViewId)" />
    <template v-else-if="product">
      <h3 class="visually-hidden">{{ product.name }}</h3>
      <SizeList v-model="size" :sizes="product.sizes" :price="product.price" name="quick-size" :invalid="sizeError" />
    </template>
    <template v-if="product" #footer>
      <AppButton block class="quick__add" @click="add">Sepete Ekle</AppButton>
    </template>
  </BaseDrawer>
</template>

<style scoped>
.quick__state {
  display: grid;
  place-items: center;
  min-height: 300px;
}

.quick__add {
  text-transform: uppercase;
}
</style>
