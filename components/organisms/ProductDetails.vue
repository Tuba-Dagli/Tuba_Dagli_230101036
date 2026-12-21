<script setup lang="ts">
// Organism: ürün açıklaması akordeonları
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()
const open = reactive({ description: true, material: false, shipping: false })
const code = computed(() => props.product.id.toUpperCase())
</script>

<template>
  <section class="details" aria-label="Ürün bilgileri">
    <AccordionItem v-model:open="open.description" title="Ürün Açıklaması">
      <p>{{ product.description }}</p>
      <ul v-if="product.features.length" class="details__list">
        <li v-for="feature in product.features" :key="feature">{{ feature }}</li>
      </ul>
      <p class="details__code">Ürün kodu: {{ code }}</p>
    </AccordionItem>
    <AccordionItem v-model:open="open.material" title="Malzeme ve Bakım">
      <p>{{ product.material }}</p>
      <p>Silerek temizleyin, makinede yıkamayın. Doğrudan güneş ışığından ve ısı kaynaklarından uzakta kurutun.</p>
    </AccordionItem>
    <AccordionItem v-model:open="open.shipping" title="Kargo ve İade">
      <p>1.500 TL ve üzeri siparişlerde kargo ücretsizdir; altındaki siparişlerde standart kargo ücreti 89,90 TL'dir.</p>
      <p>Ürünü teslim aldıktan sonra 30 gün içinde ücretsiz iade edebilirsin. Ayrıntılar için <NuxtLink to="/iade-ve-degisim">İade ve Değişim</NuxtLink> sayfasına göz at.</p>
    </AccordionItem>
  </section>
</template>

<style scoped>
.details {
  max-width: 900px;
}

.details p + p {
  margin-top: 8px;
}

.details__list {
  margin: 12px 0 0;
  padding-left: 20px;
}

.details__list li {
  margin: 4px 0;
}

.details__code {
  color: var(--c-muted);
  font-size: 13px;
}

.details a {
  color: var(--c-text);
}
</style>
