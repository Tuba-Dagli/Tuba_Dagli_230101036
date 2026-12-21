<script setup lang="ts">
// Molecule: mağaza kartı (mağaza bulucu listesi)
import type { Shop } from '~/types'

const props = withDefaults(defineProps<{ shop: Shop; selected?: boolean; now?: Date }>(), { selected: false, now: undefined })
defineEmits<{ focus: [] }>()

const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const today = computed(() => {
  const date = props.now ?? new Date()
  return props.shop.hours.find((item) => item.day === DAYS[date.getDay()]) ?? props.shop.hours[0]
})
const openNow = computed(() => {
  if (!props.now || !today.value) return true
  const minutes = props.now.getHours() * 60 + props.now.getMinutes()
  const toMinutes = (text: string): number => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5))
  return minutes >= toMinutes(today.value.open) && minutes < toMinutes(today.value.close)
})
</script>

<template>
  <article class="shop-card" :class="{ 'is-selected': selected }">
    <button type="button" class="shop-card__name" @click="$emit('focus')">{{ shop.name }}</button>
    <AppBadge v-if="shop.type === 'outlet'" text="Outlet" tone="sale" />
    <p class="shop-card__address">{{ shop.address }}</p>
    <a class="shop-card__mail" :href="`mailto:${shop.email}`">{{ shop.email }}</a>
    <p class="shop-card__status">
      <span class="shop-card__dot" :class="{ 'is-closed': !openNow }" aria-hidden="true"></span>
      <template v-if="openNow">Şu saate kadar açık <strong>{{ today?.close }}</strong></template>
      <template v-else>Şu an kapalı · Açılış {{ today?.open }}</template>
    </p>
    <div class="shop-card__actions">
      <button type="button" class="shop-card__route" @click="$emit('focus')">Haritada göster</button>
      <AppButton :to="`/magazalar/${shop.slug}`" size="sm">Mağaza Sayfası</AppButton>
    </div>
  </article>
</template>

<style scoped>
.shop-card {
  padding: 18px 16px;
  background: var(--c-surface-2);
}

.shop-card.is-selected {
  box-shadow: inset 0 0 0 2px var(--c-ink);
}

.shop-card__name {
  display: block;
  padding: 0;
  background: none;
  border: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 23px;
  text-align: left;
}

.shop-card__address {
  margin: 5px 0 8px;
  font-size: 13px;
  line-height: 18.85px;
}

.shop-card__mail {
  display: inline-block;
  margin-bottom: 12px;
  color: var(--c-link);
  font-size: 13px;
}

.shop-card__status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 13px;
}

.shop-card__dot {
  width: 8px;
  height: 8px;
  background: var(--c-success);
  border-radius: 50%;
}

.shop-card__dot.is-closed {
  background: var(--c-sale);
}

.shop-card__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.shop-card__route {
  padding: 0;
  background: none;
  border: 0;
  font-size: 13px;
  font-weight: 600;
  text-decoration: underline;
}
</style>
