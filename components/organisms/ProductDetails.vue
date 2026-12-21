<script setup lang="ts">
// Organism: ürün bilgisi akordeonları — orijinal ürün sayfasındaki dört başlık:
// Açıklama, Özellikler, Teslimat ve İadeler, İthalatçı Bilgileri
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()
const open = reactive({ description: true, features: false, shipping: false, importer: false })
const code = computed(() => props.product.id.toUpperCase())
</script>

<template>
  <section class="details" aria-label="Ürün bilgileri">
    <AccordionItem v-model:open="open.description" title="Açıklama">
      <p>{{ product.description }}</p>
      <p v-if="product.material"><strong>Ürün İçeriği:</strong> {{ product.material }}</p>
    </AccordionItem>
    <AccordionItem v-model:open="open.features" title="Özellikler">
      <ul v-if="product.features.length" class="details__list">
        <li v-for="feature in product.features" :key="feature">{{ feature }}</li>
      </ul>
      <p class="details__code">Ürün kodu: {{ code }}</p>
    </AccordionItem>
    <AccordionItem v-model:open="open.shipping" title="Teslimat ve İadeler">
      <p><strong>🚛 Ücretsiz Standart Teslimat</strong></p>
      <p>2.500 TL üzeri siparişlerde ücretsiz standart teslimatın (1-3 gün) keyfini çıkarın. Altındaki siparişlerde standart kargo ücreti 79,90 TL'dir.</p>
      <p><strong>🌱 Sorumlu Bir Şekilde Alışveriş Yapın</strong></p>
      <p>Gönderim baremlerini karşılamak teslimat seferlerini ve ambalajı azaltarak çevresel etkiyi düşürür.</p>
      <p><strong>🔙 Bilinçli İadeler</strong></p>
      <p>Satın aldığın üründen emin değilsen 14 gün içinde ücretsiz iade edebilirsin. Daha fazla bilgi için <NuxtLink to="/iade-ve-degisim">İade Politikamıza</NuxtLink> bakın.</p>
    </AccordionItem>
    <AccordionItem v-model:open="open.importer" title="İthalatçı Bilgileri">
      <p>İthalatçı: VF Ege Giyim San. ve Tic. Ltd. Şti.</p>
      <p>Adres: Akdeniz Mahallesi, Halit Ziya Bulvarı No:1, The Mercer Kat:6 Daire:35, 35210 Konak / İzmir</p>
      <p>İthalat dışındaki konular için <NuxtLink to="/iletisim">tıklayın</NuxtLink>.</p>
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
  margin: 0 0 8px;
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
