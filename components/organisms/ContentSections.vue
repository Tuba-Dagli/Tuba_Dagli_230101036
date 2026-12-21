<script setup lang="ts">
// Organism: bölüm bölüm kurulan içerik sayfasını çizer (ilk ödevdeki SportPage.vue).
// Bölümler verideki sırayla gelir; her tür kendi bileşeniyle gösterilir.
import type { ContentSection } from '~/types'

defineProps<{ sections: ContentSection[] }>()
</script>

<template>
  <div class="content-sections">
    <template v-for="section in sections" :key="section.id">
      <ContentHero v-if="section.type === 'hero'" :section="section" />
      <LinkCards v-else-if="section.type === 'link-cards'" :section="section" />
      <VideoBanner v-else-if="section.type === 'video-banner'" :section="section" />
      <AthleteCarousel v-else-if="section.type === 'athlete-carousel'" :section="section" />
      <ProductShelf v-else-if="section.type === 'product-shelf'" :section="section" />
      <MediaTrio v-else-if="section.type === 'media-trio'" :section="section" />
      <ProductShowcase v-else-if="section.type === 'product-rail'" :section="section" />
      <AppSectionTitle v-else-if="section.type === 'section-heading'" :title="section.title" />
      <ModelCards v-else-if="section.type === 'model-cards'" :section="section" />
      <NewsletterSignup v-else-if="section.type === 'newsletter'" :section="section" />
    </template>
  </div>
</template>

<style scoped>
.content-sections {
  background: #fff;
}
</style>
