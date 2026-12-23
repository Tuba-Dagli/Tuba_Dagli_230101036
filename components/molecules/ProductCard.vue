<script setup lang="ts">
// Molecule: ürün kartı (ölçüler vans.com.tr ürün listesinden).
// Sol üstte favori, sağ üstte hızlı bakış "+"; birden fazla görsel varsa oklar ve alttaki ince ilerleme çizgisi.
// compact: şeritlerde (ör. Kaykay › Best Sellers) kısa düzen — etiket/özellik/renk satırı yok, kalın küçük ad, kısa fiyat.
// Olaylar emit ile bildirilir, store'a erişmez.
import type { Product } from '~/types'

const props = withDefaults(
  defineProps<{ product: Product; favorite?: boolean; showQuickView?: boolean; eager?: boolean; priority?: boolean; compact?: boolean }>(),
  {
    favorite: false,
    showQuickView: true,
    eager: false,
    priority: false,
    compact: false
  }
)
const emit = defineEmits<{ toggleFavorite: []; quickView: [] }>()

const imageIndex = ref(0)
const images = computed(() => props.product.images)
const to = computed(() => `/urun/${props.product.slug}`)
const step = (delta: number): void => {
  imageIndex.value = (imageIndex.value + delta + images.value.length) % images.value.length
}
const progressStyle = computed(() => ({
  width: `${100 / Math.max(images.value.length, 1)}%`,
  transform: `translateX(${imageIndex.value * 100}%)`
}))

// Şeritteki kısa düzende fiyat "5.199 TL", listede "5.199,00 TL" biçiminde yazılır
const shortFormatter = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
const money = (value: number): string => (props.compact ? `${shortFormatter.format(value)} TL` : formatPrice(value))
const price = computed(() => money(props.product.price))
const oldPrice = computed(() => (props.product.oldPrice ? money(props.product.oldPrice) : ''))
const features = computed(() => props.product.features.join(', '))
</script>

<template>
  <article class="card" :class="{ 'card--compact': compact }">
    <div class="card__media">
      <NuxtLink :to="to" class="card__image-link" :aria-label="product.name">
        <AppImage :src="images[imageIndex] ?? ''" :alt="product.name" :eager="eager" :priority="priority" />
      </NuxtLink>

      <button
        type="button"
        class="card__icon card__fav"
        :aria-pressed="favorite"
        :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
        @click="emit('toggleFavorite')"
      >
        <AppIcon :name="favorite ? 'heart-filled' : 'heart'" :size="24" />
      </button>
      <button v-if="showQuickView" type="button" class="card__icon card__quick" aria-label="Hızlı ekle" @click="emit('quickView')">
        <AppIcon name="plus" :size="22" />
      </button>

      <template v-if="images.length > 1">
        <button type="button" class="card__arrow card__arrow--prev" aria-label="Önceki görsel" @click="step(-1)">
          <AppIcon name="chevron-left" :size="24" />
        </button>
        <button type="button" class="card__arrow card__arrow--next" aria-label="Sonraki görsel" @click="step(1)">
          <AppIcon name="chevron-right" :size="24" />
        </button>
        <span class="card__progress" aria-hidden="true"><span class="card__progress-bar" :style="progressStyle"></span></span>
      </template>
    </div>

    <div class="card__body">
      <p v-if="product.badge && !compact" class="card__badge">{{ product.badge }}</p>
      <h3 class="card__name"><NuxtLink :to="to">{{ product.name }}</NuxtLink></h3>
      <p v-if="features && !compact" class="card__features">{{ features }}</p>
      <p v-if="product.variantCount > 1 && !compact" class="card__colors">{{ product.variantCount }} Renk</p>
      <p class="card__price">
        <template v-if="oldPrice">
          <s class="card__old-price">{{ oldPrice }}</s>
          <span class="card__sale-price">{{ price }}<template v-if="product.discountRate"> (-{{ product.discountRate }}%)</template></span>
        </template>
        <template v-else>{{ price }}</template>
      </p>
    </div>
  </article>
</template>

<style scoped>
.card {
  min-width: 0;
  color: var(--c-text);
}

.card__media {
  position: relative;
  overflow: hidden;
  background: #f7f6f3;
}

.card__image-link {
  display: block;
}

.card__icon,
.card__arrow {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 4px;
  color: #262424;
  background: none;
  border: 0;
}

.card__icon:hover {
  opacity: 0.7;
}

.card__fav {
  top: 16px;
  left: 16px;
}

.card__quick {
  top: 12px;
  right: 12px;
}

/* Görsel okları: fareyle üzerine gelince görünür */
.card__arrow {
  top: 50%;
  opacity: 0;
  transform: translateY(-50%);
  transition: opacity 0.2s ease;
}

.card__arrow--prev {
  left: 0;
}

.card__arrow--next {
  right: 0;
}

.card__media:hover .card__arrow,
.card__arrow:focus-visible {
  opacity: 1;
}

.card__progress {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1px;
  background: #b8b8b8;
}

.card__progress-bar {
  display: block;
  height: 100%;
  background: #2a2a2a;
  transition: transform 0.3s ease;
}

.card__body {
  padding: 20px 8px 8px;
}

.card__badge {
  margin: 0 0 4px;
  color: var(--c-badge);
  font-size: 12px;
  font-weight: 500;
  line-height: 15.36px;
}

.card__name {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 400;
  line-height: 25px;
}

.card__name a {
  color: inherit;
  text-decoration: none;
}

.card__name a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.card__features {
  margin: 0 0 4px;
  color: var(--c-muted);
  font-size: 12px;
  line-height: 15.36px;
}

.card__colors {
  margin: 0 0 8px;
  color: var(--c-muted-2);
  font-size: 12px;
  line-height: 15px;
}

.card__price {
  margin: 0;
  font-size: 12px;
  line-height: 15px;
}

.card__old-price {
  margin-right: 8px;
  color: var(--c-muted-2);
}

.card__sale-price {
  color: var(--c-sale);
}

.card__name a:focus-visible,
.card__image-link:focus-visible,
.card__icon:focus-visible,
.card__arrow:focus-visible {
  outline: 2px solid #111;
  outline-offset: -2px;
}

/* Kısa düzen (Best Sellers): küçük, kalın ad ve sade fiyat */
.card--compact .card__body {
  padding: 18px 0 0;
}

.card--compact .card__name {
  margin-bottom: 10px;
  font-size: clamp(0.9rem, 0.85vw, 1rem);
  font-weight: 700;
  letter-spacing: 0.01em;
}

.card--compact .card__price {
  color: var(--c-text);
  font-size: clamp(0.9rem, 0.85vw, 1rem);
}

@media (max-width: 767px) {
  .card__body {
    padding: 12px 4px 4px;
  }

  .card__name {
    font-size: 15px;
    line-height: 19px;
  }
}
</style>
