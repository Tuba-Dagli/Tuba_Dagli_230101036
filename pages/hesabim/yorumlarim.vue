<script setup lang="ts">
// Hesap › Yorumlarım (CSR): Firestore "reviews" (uid'e göre)
import type { Review } from '~/types'

const auth = useAuthStore()
const toast = useToast()
const reviews = ref<Review[]>([])
const loading = ref(true)
const errorMessage = ref('')

async function load(): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) return
  loading.value = true
  errorMessage.value = ''
  try {
    reviews.value = await useServices().data.listUserReviews(uid)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Yorumlar yüklenemedi.'
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function remove(review: Review): Promise<void> {
  const uid = auth.user?.uid
  if (!uid || !window.confirm('Bu yorumu silmek istediğine emin misin?')) return
  try {
    await useServices().data.deleteReview(uid, review.id)
    reviews.value = reviews.value.filter((item) => item.id !== review.id)
    toast.info('Yorum silindi.')
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Yorum silinemedi.')
  }
}
useSeoMeta({ title: 'Yorumlarım', robots: 'noindex' })
</script>

<template>
  <section>
    <AppHeading :level="1" variant="page">Yorumlarım</AppHeading>
    <div v-if="loading" class="state-center"><AppSpinner /></div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <EmptyState v-else-if="!reviews.length" icon="chat" title="Henüz yorum yazmadın." text="Satın aldığın ürünlerin sayfasından değerlendirme yazabilirsin." />
    <div v-else class="reviews-list">
      <div v-for="review in reviews" :key="review.id">
        <ReviewItem :review="review" show-product removable @remove="remove(review)" />
        <NuxtLink :to="`/urun/${review.productId}`" class="reviews-list__link">Ürüne git</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.reviews-list {
  max-width: 760px;
  margin-top: 12px;
}

.reviews-list__link {
  display: inline-block;
  margin: 8px 0 0;
  color: var(--c-text);
  font-size: 13px;
}
</style>
