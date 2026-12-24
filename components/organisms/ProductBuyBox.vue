<script setup lang="ts">
// Organism: ürün detay sağ paneli — ad, fiyat, renk varyantları, beden, sepete ekle, favori.
// Orijinaldeki gibi adet burada değil, sepette değiştirilir.
// Mobilde ana buton görünmezken altta yapışkan "Sepete Ekle" çubuğu çıkar.
import type { BreadcrumbItem, Product } from '~/types'

const props = defineProps<{ product: Product; variants: Product[]; breadcrumb: BreadcrumbItem[] }>()

const ui = useUiStore()
const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()

const size = ref('')
const sizeError = ref(false)
const addButton = ref<HTMLElement | null>(null)
const showStickyBar = ref(false)

const soldOut = computed(() => props.product.sizes.every((item) => item.stock === 0))
const selectedStock = computed(() => props.product.sizes.find((item) => item.label === size.value)?.stock ?? 0)
const favorite = computed(() => isFavorite(props.product.id))
const summary = computed(() => props.product.features.join(', '))
const allVariants = computed(() => (props.variants.length ? props.variants : [props.product]))

watch(size, () => {
  sizeError.value = false
})
watch(
  () => props.product.id,
  () => {
    size.value = ''
  }
)

function add(): void {
  if (!size.value) {
    sizeError.value = true
    document.getElementById('pdp-sizes')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  addToCart(props.product, size.value)
}

let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!addButton.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    showStickyBar.value = entry ? !entry.isIntersecting && entry.boundingClientRect.top < 0 : false
  })
  observer.observe(addButton.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="buybox">
    <Breadcrumb :items="breadcrumb" link-last />
    <div class="buybox__title-row">
      <AppHeading :level="1" variant="small" class="buybox__name">{{ product.name }}</AppHeading>
      <button
        type="button"
        class="buybox__fav"
        :aria-pressed="favorite"
        :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
        @click="toggleFavorite(product.id, product.name)"
      >
        <AppIcon :name="favorite ? 'heart-filled' : 'heart'" />
      </button>
    </div>
    <p v-if="summary" class="buybox__summary">{{ summary }}</p>
    <ProductPrice :price="product.price" :old-price="product.oldPrice" />

    <div class="buybox__block">
      <ColorSelector :variants="allVariants" :current-id="product.id" />
      <p class="buybox__color">Renk: {{ product.color.name }}</p>
    </div>

    <div id="pdp-sizes" class="buybox__block">
      <div class="buybox__label-row">
        <span class="buybox__label">Beden</span>
        <button type="button" class="buybox__link" @click="ui.openModal('sizeGuide')">Beden Tablosu</button>
      </div>
      <SizeSelector id="pdp-size" :selected="size" :invalid="sizeError" @open="ui.openDrawer('sizes')" />
      <p v-if="sizeError" class="buybox__error" role="alert">Lütfen bir beden seç.</p>
      <p v-else-if="size && selectedStock > 0 && selectedStock <= 3" class="buybox__stock">Bu bedende son {{ selectedStock }} ürün!</p>
    </div>

    <div ref="addButton" class="buybox__add">
      <AppButton block size="lg" :disabled="soldOut" @click="add">{{ soldOut ? 'Tükendi' : 'Sepete Ekle' }}</AppButton>
    </div>

    <ul class="buybox__info">
      <li><AppIcon name="truck" :size="20" /> 2500 TL ve üzeri ücretsiz kargo</li>
      <li><AppIcon name="return" :size="20" /> Ücretsiz ve kolay iade seçeneği</li>
      <li><AppIcon name="check" :size="20" /> 7.500 TL ve üzeri vade farksız 6 taksit fırsatı</li>
    </ul>

    <BaseDrawer :open="ui.activeDrawer === 'sizes'" title="Hızlı Görünüm" @close="ui.closeDrawer()">
      <SizeList v-model="size" :sizes="product.sizes" :price="product.price" name="pdp-size-list" :invalid="sizeError" />
      <template #footer>
        <AppButton block class="buybox__drawer-add" :disabled="soldOut" @click="add">Sepete Ekle</AppButton>
      </template>
    </BaseDrawer>

    <Transition name="fade">
      <div v-if="showStickyBar && !soldOut" class="buybox__sticky">
        <div class="buybox__sticky-info">
          <p class="buybox__sticky-name">{{ product.name }}</p>
          <ProductPrice :price="product.price" :old-price="product.oldPrice" size="sm" />
        </div>
        <AppButton @click="add">Sepete Ekle</AppButton>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.buybox {
  padding: 24px 16px 40px;
}

.buybox__title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}

.buybox__title-row .buybox__name {
  font-size: 20px;
  font-weight: 400;
  line-height: 25.6px;
  text-transform: uppercase;
}

.buybox__fav {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: none;
  border: 0;
}

.buybox__summary {
  margin: 4px 0 8px;
  color: var(--c-muted);
  font-size: 12px;
  line-height: 16px;
}

.buybox__color {
  margin-top: 12px;
  font-size: 12px;
}

.buybox__block {
  margin-top: 12px;
}

.buybox__label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.buybox__label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
}

.buybox__link {
  margin-bottom: 8px;
  padding: 0;
  background: none;
  border: 0;
  font-size: 12px;
  text-decoration: underline;
}

.buybox__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}

.buybox__stock {
  margin-top: 6px;
  color: var(--c-badge);
  font-size: 12px;
  font-weight: 600;
}

.buybox__add {
  margin-top: 24px;
}

.buybox__info {
  display: grid;
  gap: 20px;
  margin: 40px 0 0;
  padding: 0 0 36px;
  border-bottom: 1px solid var(--c-line);
  font-size: 14px;
  list-style: none;
}

.buybox__info li {
  display: flex;
  align-items: center;
  gap: 10px;
}

.buybox__drawer-add {
  text-transform: uppercase;
}

.buybox__sticky {
  display: none;
}

@media (max-width: 1023px) {
  .buybox__sticky {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: calc(var(--z-header) - 1);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 16px;
    background: var(--c-bg);
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.1);
  }

  .buybox__sticky-name {
    max-width: 50vw;
    overflow: hidden;
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
