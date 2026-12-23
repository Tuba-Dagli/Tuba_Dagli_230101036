<script setup lang="ts">
// Organism: ürün yorumları (Firestore "reviews" koleksiyonu, yalnızca tarayıcıda yüklenir).
// Yorum yazmak için giriş gerekir; form doğrulanır.
import type { Product, Review } from '~/types'

const props = defineProps<{ product: Product }>()

const ui = useUiStore()
const auth = useAuthStore()
const toast = useToast()

const reviews = ref<Review[]>([])
const loading = ref(true)
const errorMessage = ref('')
const formOpen = ref(false)
const saving = ref(false)

const form = reactive({ rating: 0, title: '', comment: '' })
const { validate, touch, errorOf, reset } = useFormValidation(form, {
  rating: [(value) => (typeof value === 'number' && value >= 1 && value <= 5) || 'Puan vermelisin.'],
  title: [rules.required('Başlık zorunludur.'), rules.minLength(3)],
  comment: [rules.required('Yorum zorunludur.'), rules.minLength(20, 'Yorumun en az 20 karakter olmalı.')]
})

async function load(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    reviews.value = await useServices().data.listProductReviews(props.product.id)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Yorumlar yüklenemedi.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => props.product.id, load)

const userRating = computed(() =>
  reviews.value.length ? reviews.value.reduce((sum, review) => sum + review.rating, 0) / reviews.value.length : 0
)

function openForm(): void {
  if (!auth.isLoggedIn) {
    ui.openModal('login')
    return
  }
  formOpen.value = true
}

async function submit(): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) {
    ui.openModal('login')
    return
  }
  if (!validate()) return
  saving.value = true
  try {
    const review = await useServices().data.addReview(uid, auth.displayName || 'Müşteri', {
      productId: props.product.id,
      productName: props.product.name,
      rating: form.rating,
      title: form.title.trim(),
      comment: form.comment.trim()
    })
    reviews.value = [review, ...reviews.value]
    Object.assign(form, { rating: 0, title: '', comment: '' })
    reset()
    formOpen.value = false
    toast.success('Yorumun yayınlandı. Teşekkürler!')
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Yorum kaydedilemedi.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section id="yorumlar" class="reviews" aria-labelledby="reviews-title">
    <header class="reviews__head">
      <AppHeading :level="2" variant="section"><span id="reviews-title">Değerlendirmeler</span></AppHeading>
      <AppButton variant="outline" size="sm" @click="openForm">Yorum yaz</AppButton>
    </header>

    <div class="reviews__summary">
      <div>
        <p class="reviews__score">{{ product.rating.toFixed(1) }}</p>
        <RatingSummary :rating="product.rating" :count="product.reviewCount" :size="16" />
        <p class="reviews__note">Katalogdaki örnek puan</p>
      </div>
      <div v-if="reviews.length">
        <p class="reviews__score">{{ userRating.toFixed(1) }}</p>
        <RatingSummary :rating="userRating" :count="reviews.length" :size="16" />
        <p class="reviews__note">Bu sitedeki kullanıcı yorumları</p>
      </div>
    </div>

    <form v-if="formOpen" class="reviews__form" novalidate @submit.prevent="submit">
      <fieldset class="reviews__stars">
        <legend>Puanın<span aria-hidden="true">*</span></legend>
        <button
          v-for="star in 5"
          :key="star"
          type="button"
          :aria-label="`${star} yıldız`"
          :aria-pressed="form.rating === star"
          :class="{ 'is-on': star <= form.rating }"
          @click="form.rating = star; touch('rating')"
        >
          <AppIcon name="star" :size="28" />
        </button>
        <p v-if="errorOf('rating')" class="reviews__error" role="alert">{{ errorOf('rating') }}</p>
      </fieldset>
      <FormField label="Başlık" for-id="review-title" :error="errorOf('title')" required>
        <AppInput id="review-title" v-model="form.title" :maxlength="80" :invalid="!!errorOf('title')" @blur="touch('title')" />
      </FormField>
      <FormField label="Yorumun" for-id="review-comment" :error="errorOf('comment')" hint="En az 20 karakter" required>
        <AppTextarea id="review-comment" v-model="form.comment" :rows="4" :maxlength="1000" :invalid="!!errorOf('comment')" @blur="touch('comment')" />
      </FormField>
      <div class="reviews__actions">
        <AppButton variant="outline" @click="formOpen = false">Vazgeç</AppButton>
        <AppButton type="submit" :loading="saving">Yorumu gönder</AppButton>
      </div>
    </form>

    <div v-if="loading" class="reviews__state"><AppSpinner /></div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <EmptyState v-else-if="!reviews.length" icon="chat" title="Bu ürün için henüz kullanıcı yorumu yok." text="İlk yorumu sen yaz, diğer müşterilere yol göster." />
    <div v-else class="reviews__list">
      <ReviewItem v-for="review in reviews" :key="review.id" :review="review" />
    </div>
  </section>
</template>

<style scoped>
.reviews {
  max-width: 900px;
  scroll-margin-top: calc(var(--header-h) + 16px);
}

.reviews__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.reviews__summary {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  padding: 16px 0 20px;
  border-bottom: 1px solid var(--c-line);
}

.reviews__score {
  font-size: 32px;
  font-weight: 600;
}

.reviews__note {
  margin-top: 4px;
  color: var(--c-muted);
  font-size: 12px;
}

.reviews__form {
  display: grid;
  gap: 16px;
  margin-top: 20px;
  padding: 20px;
  background: var(--c-surface);
}

.reviews__stars {
  margin: 0;
  padding: 0;
  border: 0;
}

.reviews__stars legend {
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
}

.reviews__stars button {
  padding: 2px;
  color: var(--c-disabled-text);
  background: none;
  border: 0;
}

.reviews__stars button.is-on {
  color: var(--c-text);
}

.reviews__error {
  margin-top: 4px;
  color: var(--c-sale);
  font-size: 12px;
}

.reviews__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.reviews__state {
  display: grid;
  place-items: center;
  padding: 40px 0;
}
</style>
